import express, { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Asset, SavedSignature } from './asset.model.js';
import { encodeImage, imageLimit, loadAsset, lockOwner, validateAsset } from './asset.service.js';
import { signature, invoiceId } from '../invoices/invoice.schema.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { uploadRateLimit } from '../../middleware/rateLimit.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { sessionListQuerySchema } from '../users/user.schema.js';
import { UnsupportedMediaError } from '../../middleware/errorHandler.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';

export const uploads = Router();
uploads.use(requireAuth);
uploads.post('/', uploadRateLimit, validateQuery(z.strictObject({ purpose: z.enum(['signature', 'logo']) })),
  express.raw({ type: ['image/png', 'image/jpeg'], limit: imageLimit, inflate: false }),
  async (req, res) => {
    if (!Buffer.isBuffer(req.body) || !req.is(['image/png', 'image/jpeg'])) {
      throw new UnsupportedMediaError('Send raw PNG or JPEG bytes');
    }
    const contentType = req.is('image/jpeg') ? 'image/jpeg' : 'image/png';
    const encoded = await encodeImage(contentType, req.body);
    const asset = await Asset.create({ userId: req.user!.sub, contentType, purpose: res.locals.query.purpose, ...encoded });
    res.status(201).json({
      success: true,
      data: { id: asset.id, purpose: asset.purpose, contentType, width: asset.width, height: asset.height },
    });
  });
uploads.get('/:id', validateParams(invoiceId), async (req, res) => {
  const image = await loadAsset(req.user!.sub, String(req.params.id));
  res.type(image.contentType).send(image.bytes);
});
uploads.delete('/:id', validateParams(invoiceId), async (req, res) => {
  const userId = req.user!.sub;
  await mongoose.connection.transaction(async session => {
    await lockOwner(userId, session);
    const result = await Asset.updateOne({ _id: req.params.id, userId, deletedAt: null }, { deletedAt: new Date() }, { session });
    if (!result.matchedCount) throw new NotFoundError('Asset not found');
  });
  res.json({ success: true, data: { deleted: true } });
});

export const signatures = Router();
signatures.use(requireAuth);
signatures.get('/', validateQuery(sessionListQuerySchema), async (req, res) => {
  const userId = req.user!.sub;
  const { page, limit } = res.locals.query;
  const [data, total] = await Promise.all([
    SavedSignature.find({ userId }).select('-userId').sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    SavedSignature.countDocuments({ userId }),
  ]);
  res.json({ success: true, data, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
});
signatures.post('/', validateBody(z.strictObject({ label: z.string().trim().min(1).max(100), signature })), async (req, res) => {
  const userId = req.user!.sub;
  const created = await mongoose.connection.transaction(async session => {
    await lockOwner(userId, session);
    if (req.body.signature.type !== 'typed') {
      await validateAsset(userId, req.body.signature.assetId, 'signature', session);
    }
    const [created] = await SavedSignature.create([{ userId, ...req.body }], { session });
    return { id: created.id, label: created.label, signature: created.signature };
  });
  res.status(201).json({ success: true, data: created });
});
signatures.get('/:id', validateParams(invoiceId), async (req, res) => {
  const data = await SavedSignature.findOne({ _id: req.params.id, userId: req.user!.sub }).select('-userId').lean();
  if (!data) throw new NotFoundError('Signature not found');
  res.json({ success: true, data });
});
signatures.delete('/:id', validateParams(invoiceId), async (req, res) => {
  const deleted = await SavedSignature.deleteOne({ _id: req.params.id, userId: req.user!.sub });
  if (!deleted.deletedCount) throw new NotFoundError('Signature not found');
  res.json({ success: true, data: { deleted: true } });
});
