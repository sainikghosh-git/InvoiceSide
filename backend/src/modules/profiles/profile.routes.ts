import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Business, Client } from './profile.model.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';
import { lockOwner, validateAsset } from '../assets/asset.service.js';
import { address, currencyCode, editableDraft, invoiceId, party, tax, templateId } from '../invoices/invoice.schema.js';
import { sessionListQuerySchema } from '../users/user.schema.js';

const clientProfile = party.extend({ name: z.string().trim().min(1).max(150) });
const businessProfile = editableDraft.shape.businessSnapshot.unwrap().extend({
  name: z.string().trim().min(1).max(150),
  address: address.extend({ country: address.shape.country.unwrap() }),
  logoAssetId: editableDraft.shape.businessSnapshot.unwrap().shape.logoAssetId.nullable(),
  defaultCurrency: currencyCode.optional(),
  defaultTax: tax.nullable().optional(),
  defaultTemplateId: templateId.optional(),
  defaultNotes: z.string().max(2000).optional(),
  paymentInstructions: z.string().max(2000).optional(),
});
const clearableEmail = party.shape.email.nullable();
const clientPatch = clientProfile.partial().extend({ email: clearableEmail, archived: z.boolean().optional() });
const businessPatch = businessProfile.partial().extend({
  email: clearableEmail, website: businessProfile.shape.website.nullable(),
});

export const business = Router();
business.use(requireAuth);
business.get('/', async (req, res) => {
  const record = await Business.findOne({ userId: req.user!.sub }).lean();
  res.json({ success: true, data: record?.profile ?? null });
});
business.patch('/', validateBody(businessPatch), async (req, res) => {
  const userId = req.user!.sub;
  const profile = await mongoose.connection.transaction(async session => {
    await lockOwner(userId, session);
    const existing = await Business.findOne({ userId }).session(session);
    const next = { ...existing?.profile, ...req.body };
    if (next.email === null) delete next.email;
    if (next.website === null) delete next.website;
    const profile = businessProfile.parse(next);
    if (profile.logoAssetId) {
      await validateAsset(userId, profile.logoAssetId, 'logo', session, profile.logoAssetId === existing?.profile.logoAssetId);
    }
    await Business.updateOne({ userId }, { profile }, { upsert: true, session });
    return profile;
  });
  res.json({ success: true, data: profile });
});

export const clients = Router();
clients.use(requireAuth);
clients.get('/', validateQuery(sessionListQuerySchema.extend({
  search: z.string().trim().max(80).optional(),
  archived: z.enum(['true', 'false']).default('false'),
})), async (req, res) => {
  const { page, limit, search, archived } = res.locals.query;
  const filter = {
    userId: req.user!.sub,
    archivedAt: archived === 'true' ? { $type: 'date' as const } : null,
    ...(search && { name: new RegExp(String(search).replace(/[.*+?^$${}()|[\]\\]/g, '\\$&'), 'i') }),
  };
  const [records, total] = await Promise.all([
    Client.find(filter).sort({ name: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Client.countDocuments(filter),
  ]);
  const data = records.map(record => ({ id: record._id.toString(), ...record.profile, archivedAt: record.archivedAt }));
  res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});
clients.post('/', validateBody(clientProfile), async (req, res) => {
  const record = await Client.create({ userId: req.user!.sub, name: req.body.name, profile: req.body });
  res.status(201).json({ success: true, data: { id: record.id, ...record.profile, archivedAt: null } });
});
clients.get('/:id', validateParams(invoiceId), async (req, res) => {
  const record = await Client.findOne({ _id: req.params.id, userId: req.user!.sub });
  if (!record) throw new NotFoundError('Client not found');
  res.json({ success: true, data: { id: record.id, ...record.profile, archivedAt: record.archivedAt } });
});
clients.patch('/:id', validateParams(invoiceId), validateBody(clientPatch), async (req, res) => {
  const { archived, ...patch } = req.body;
  const clearEmail = patch.email === null;
  if (clearEmail) delete patch.email;
  const set: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) set[`profile.${key}`] = value;
  if (patch.name !== undefined) set.name = patch.name;
  if (archived !== undefined) set.archivedAt = archived ? new Date() : null;
  const record = await Client.findOneAndUpdate({ _id: req.params.id, userId: req.user!.sub }, { $set: set, ...(clearEmail && { $unset: { 'profile.email': 1 } }) }, { returnDocument: 'after' });
  if (!record) throw new NotFoundError('Client not found');
  res.json({ success: true, data: { id: record.id, ...record.profile, archivedAt: record.archivedAt } });
});
clients.delete('/:id', validateParams(invoiceId), async (req, res) => {
  const deleted = await Client.deleteOne({ _id: req.params.id, userId: req.user!.sub });
  if (!deleted.deletedCount) throw new NotFoundError('Client not found');
  res.json({ success: true, data: { deleted: true } });
});
