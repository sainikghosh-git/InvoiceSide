import mongoose, { ClientSession, QueryFilter } from 'mongoose';
import { getCurrency } from '@invoiceside/shared/constants';
import { DraftRequest, Invoice, InvoiceCounter, InvoiceRecord, PublishedSnapshot, UsageEvent } from './invoice.model.js';
import { draftTotals, editableDraft, Draft, InvoiceListQuery } from './invoice.schema.js';
import { Asset } from '../assets/asset.model.js';
import { lockOwner, validateAsset } from '../assets/asset.service.js';
import { Business, Client } from '../profiles/profile.model.js';
import { User } from '../users/user.model.js';
import { env } from '../../config/env.js';
import { getPlanLimits, hasReachedLimit } from '../../config/plans.js';
import { ConflictError, ForbiddenError, GoneError, UnauthorizedError, ValidationError } from '../../middleware/errorHandler.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';
import { hashToken } from '../../utils/jwt.js';

const dayMs = 86_400_000;

function draftFields(draft: Draft) {
  let totals;
  try {
    totals = draftTotals(draft);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    throw new ValidationError(error.message, { invoice: [error.message] });
  }
  return {
    document: draft,
    totals,
    issueDate: draft.issueDate,
    currency: draft.currency,
    currencyMinorUnits: getCurrency(draft.currency).minorUnits,
    clientName: draft.clientSnapshot.name,
    totalSort: totals.totalMinor.padStart(40, '0'),
  };
}

export function invoiceData(invoice: InvoiceRecord) {
  const { _id, userId: _userId, totalSort: _totalSort, clientName: _clientName, ...data } = invoice;
  return { id: _id.toString(), ...data };
}

export async function getInvoice(userId: string, id: string) {
  const invoice = await Invoice.findOne({ _id: id, userId, isDeleted: false }).lean();
  if (!invoice) throw new NotFoundError('Invoice not found');
  return invoice;
}

async function validateReferences(userId: string, draft: Draft, session: ClientSession, previous?: Draft) {
  if (draft.clientId && draft.clientId !== previous?.clientId &&
      !await Client.exists({ _id: draft.clientId, userId, archivedAt: null }).session(session)) {
    throw new NotFoundError('Client not found');
  }
  const logo = draft.businessSnapshot.logoAssetId;
  if (logo) await validateAsset(userId, logo, 'logo', session, logo === previous?.businessSnapshot.logoAssetId);
  const signature = draft.signature;
  if (signature && signature.type !== 'typed') {
    const old = previous?.signature;
    await validateAsset(userId, signature.assetId, 'signature', session, !!old && old.type !== 'typed' && old.assetId === signature.assetId);
  }
}

async function fillDraftDefaults(userId: string, draft: Draft, provided: ReadonlySet<string>, session: ClientSession) {
  const savedBusiness = await Business.findOne({ userId }).session(session).lean();
  const defaults: Partial<Draft> = {};
  if (savedBusiness) {
    const { defaultCurrency, defaultTemplateId, defaultTax, defaultNotes, paymentInstructions, logoAssetId, ...party } = savedBusiness.profile;
    if (!provided.has('businessSnapshot')) {
      const logo = logoAssetId && await Asset.exists({ _id: logoAssetId, userId, purpose: 'logo', deletedAt: null }).session(session);
      defaults.businessSnapshot = { ...party, ...(logo && { logoAssetId }) };
    }
    if (!provided.has('currency') && defaultCurrency) defaults.currency = defaultCurrency;
    if (!provided.has('templateId') && defaultTemplateId) defaults.templateId = defaultTemplateId;
    if (!provided.has('tax') && defaultTax) defaults.tax = defaultTax;
    if (!provided.has('notes') && defaultNotes) defaults.notes = defaultNotes;
    if (!provided.has('paymentInstructions') && paymentInstructions) defaults.paymentInstructions = paymentInstructions;
  }
  if (draft.clientId && !provided.has('clientSnapshot')) {
    const client = await Client.findOne({ _id: draft.clientId, userId, archivedAt: null }).session(session).lean();
    if (!client) throw new NotFoundError('Client not found');
    defaults.clientSnapshot = client.profile;
  }
  return editableDraft.parse({ ...draft, ...defaults });
}

export async function createDraft(
  userId: string, draft: Draft, key?: string, fingerprintInput = JSON.stringify(draft),
  options?: { provided?: ReadonlySet<string>; duplicateOf?: Draft },
) {


  const fingerprint = hashToken(fingerprintInput);
  const previous = async () => {
    if (!key) return null;
    const request = await DraftRequest.findOne({ userId, key }).lean();
    if (!request) return null;
    if (request.fingerprint !== fingerprint) throw new ConflictError('Idempotency key already used for another request');
    const invoice = await getInvoice(userId, request.invoiceId.toString());
    return { invoice, replay: true };
  };
  const existing = await previous();
  if (existing) return existing;
  try {
    const created = await mongoose.connection.transaction(async session => {
      await lockOwner(userId, session);
      if (key && await DraftRequest.exists({ userId, key }).session(session)) return null;
      const document = options?.provided ? await fillDraftDefaults(userId, draft, options.provided, session) : draft;
      await validateReferences(userId, document, session, options?.duplicateOf);
      const [invoice] = await Invoice.create([{ userId, ...draftFields(document) }], { session });
      if (key) await DraftRequest.create([{ userId, key, fingerprint, invoiceId: invoice._id }], { session });
      return { invoice: invoice.toObject(), replay: false };
    });
    const result = created ?? await previous();
    if (!result) throw new Error('Draft request did not complete');
    return result;
  } catch (error) {
    if (!(error instanceof mongoose.mongo.MongoServerError) || error.code !== 11000) throw error;
    const winner = await previous();
    if (!winner) throw error;
    return winner;
  }
}

export async function updateDraft(userId: string, id: string, version: number, patch: Partial<Draft>) {
  return mongoose.connection.transaction(async session => {
    await lockOwner(userId, session);
    const current = await Invoice.findOne({ _id: id, userId, isDeleted: false }).session(session).lean();
    if (!current) throw new NotFoundError('Invoice not found');
    if (current.status !== 'draft' || current.version !== version) {
      throw new ConflictError('Draft version is no longer current', 'VERSION_CONFLICT');
    }
    const draft = editableDraft.parse({ ...current.document, ...patch });
    await validateReferences(userId, draft, session, current.document);
    const updated = await Invoice.findOneAndUpdate(
      { _id: id, userId, isDeleted: false, status: 'draft', version },
      { $set: draftFields(draft), $inc: { version: 1 } }, { returnDocument: 'after', session },
    ).lean();
    if (!updated) throw new ConflictError('Draft version is no longer current', 'VERSION_CONFLICT');
    return updated;
  });
}

export async function publish(userId: string, id: string, version?: number, key?: string) {
  return mongoose.connection.transaction(async session => {
    const current = await Invoice.findOne({ _id: id, userId, isDeleted: false }).session(session);
    if (!current) throw new NotFoundError('Invoice not found');

    const user = await User.findOneAndUpdate(
      { _id: userId, accountStatus: 'active' },
      { $inc: { sessionMutation: 1 } }, { session, timestamps: false },
    );
    if (!user) throw new UnauthorizedError('Account is no longer active');

    if (key) {
      const used = await UsageEvent.findOne({ userId, idempotencyKey: key }).session(session);
      if (used && used.invoiceId.toString() !== id.toLowerCase()) {
        throw new ConflictError('Idempotency key already used for another invoice');
      }
    }
    if (current.status !== 'draft') {
      if (key) {
        await UsageEvent.updateOne({ invoiceId: current._id, userId, idempotencyKey: null }, { idempotencyKey: key }, { session });
        const receipt = await UsageEvent.findOne({ invoiceId: current._id, userId, idempotencyKey: key }).session(session);
        if (!receipt) throw new ConflictError('Invoice was published with a different key', 'INVOICE_ALREADY_PUBLISHED');
      }
      return current.toObject();
    }
    if (version !== undefined && current.version !== version) throw new ConflictError('Draft version is no longer current', 'VERSION_CONFLICT');

    const { document } = current;
    if (!document.businessSnapshot.name || !document.businessSnapshot.address?.country || !document.clientSnapshot.name ||
        !document.title || !document.items.length || document.items.some(item => !item.name)) {
      throw new ValidationError('Invoice is incomplete', {
        invoice: ['A title, business name and country, client name, and named line items are required'],
      });
    }
    const limits = getPlanLimits(user.plan);
    if (!limits.templates.includes(document.templateId) || (document.removeBranding && !limits.brandingRemovable)) {
      throw new ForbiddenError('Plan does not allow the selected options', 'FEATURE_NOT_AVAILABLE');
    }
    const now = new Date();
    const period = now.toISOString().slice(0, 7);
    const usage = await UsageEvent.countDocuments({ userId, billingPeriod: period }).session(session);
    if (hasReachedLimit(usage, limits.monthlyPublishedInvoices)) {
      throw new ForbiddenError('Monthly invoice limit reached', 'PLAN_LIMIT_REACHED');
    }

    await validateReferences(userId, document, session, document);
    const fields = draftFields(document);
    const counter = await InvoiceCounter.findOneAndUpdate(
      { userId }, { $inc: { sequence: 1 } }, { session, upsert: true, returnDocument: 'after', setDefaultsOnInsert: false },
    );
    if (!Number.isSafeInteger(counter.sequence)) throw new Error('Invoice counter exhausted');
    const invoiceNumber = `INV-${String(counter.sequence).padStart(4, '0')}`;
    const snapshot: PublishedSnapshot = {
      document, totals: fields.totals, invoiceNumber,
      currencyMinorUnits: fields.currencyMinorUnits, publishedAt: now, templateVersion: 1,
    };
    current.set({
      ...fields, invoiceNumber, sequenceNumber: counter.sequence, snapshot,
      publishedAt: now, status: 'published', version: current.version + 1,
    });
    await current.save({ session });
    await User.updateOne({ _id: userId }, {
      monthlyPublishedCount: usage + 1, billingPeriodStart: new Date(`${period}-01T00:00:00Z`),
    }, { session });
    await UsageEvent.create([{ userId, invoiceId: id, billingPeriod: period, idempotencyKey: key }], { session });
    return current.toObject();
  });
}

export async function listInvoices(userId: string, query: InvoiceListQuery, isDeleted: boolean) {
  const filter: QueryFilter<InvoiceRecord> = { userId, isDeleted };
  if (query.status) filter.status = query.status;
  if (query.currency) filter.currency = query.currency;
  if (query.from || query.to) {
    filter.issueDate = { ...(query.from && { $gte: query.from }), ...(query.to && { $lte: query.to }) };
  }
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'i');
    filter.$or = [{ invoiceNumber: pattern }, { clientName: pattern }];
  }
  const direction = query.sort === 'oldest' ? 1 : -1;
  const sort: Record<string, 1 | -1> = query.sort === 'amount' ? { totalSort: -1 as const, _id: -1 as const } : { createdAt: direction, _id: direction } as const;
  const [invoices, total] = await Promise.all([
    Invoice.find(filter).sort(sort).skip((query.page - 1) * query.limit).limit(query.limit)
      .select('-snapshot -userId -totalSort').lean(),
    Invoice.countDocuments(filter),
  ]);
  return {
    data: invoices.map(invoiceData),
    pagination: { total, page: query.page, limit: query.limit, totalPages: Math.ceil(total / query.limit) },
  };
}

export async function transition(userId: string, id: string, action: 'archive' | 'unarchive' | 'trash' | 'restore') {
  const now = new Date();
  const owned = { _id: id, userId };
  const current = await Invoice.findOne({ ...owned, isDeleted: action === 'restore' }).lean();
  if (!current) throw new NotFoundError('Invoice not found');
  const changes: Partial<InvoiceRecord> = {};
  if (action === 'restore') {
    if (!current.purgeAt || current.purgeAt <= now) throw new GoneError();
    Object.assign(changes, {
      status: current.previousStatus ?? current.status,
      isDeleted: false, deletedAt: null, purgeAt: null, previousStatus: null,
    });
  } else if (action === 'trash') {
    Object.assign(changes, {
      isDeleted: true, deletedAt: now, purgeAt: new Date(now.getTime() + env.TRASH_RETENTION_DAYS * dayMs),
      previousStatus: current.status,
    });
  } else {
    const expected = action === 'archive' ? 'published' : 'archived';
    if (current.status !== expected) throw new ConflictError('Invoice cannot transition from its current state');
    changes.status = action === 'archive' ? 'archived' : 'published';
  }
  const updated = await Invoice.findOneAndUpdate(
    { ...owned, version: current.version, isDeleted: current.isDeleted,
      ...(action === 'restore' && { purgeAt: { $gt: new Date() } }) },
    { $set: changes, $inc: { version: 1 } }, { returnDocument: 'after' },
  ).lean();
  if (!updated) throw new ConflictError('Invoice changed during the request', 'VERSION_CONFLICT');
  return updated;
}

export async function permanentlyDelete(userId: string, id: string) {
  const filter = { _id: id, userId, isDeleted: true };
  const result = await Invoice.deleteOne({ ...filter, status: 'draft' });
  if (result.deletedCount === 1) return;
  if (await Invoice.exists(filter)) throw new ForbiddenError('Finalized invoices remain subject to retention policy', 'RETENTION_HOLD');
  throw new NotFoundError('Invoice not found');
}

export async function cleanupExpiredDrafts() {
  const filter = { isDeleted: true, status: 'draft' as const, purgeAt: { $lte: new Date() } };
  const expired = await Invoice.find(filter).sort({ purgeAt: 1, _id: 1 }).limit(100).select('_id').lean();
  if (expired.length === 0) return 0;
  const deleted = await Invoice.deleteMany({ ...filter, _id: { $in: expired.map(invoice => invoice._id) } });
  return deleted.deletedCount;
}
