import mongoose, { ClientSession } from 'mongoose';
import sharp from 'sharp';
import { Asset, SavedSignature } from './asset.model.js';
import { User } from '../users/user.model.js';
import { Invoice } from '../invoices/invoice.model.js';
import { Business } from '../profiles/profile.model.js';
import { ForbiddenError, ServiceUnavailableError, UnsupportedMediaError, ValidationError } from '../../middleware/errorHandler.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';

const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const jpegMagic = Buffer.from([0xff, 0xd8, 0xff]);
export const imageLimit = 2 * 1024 * 1024;
const dimensions = 2048;
let activeDecodes = 0;

export async function encodeImage(contentType: string, bytes: Buffer) {
  const format = contentType === 'image/jpeg' ? 'jpeg' : 'png';
  const magic = format === 'jpeg' ? jpegMagic : pngMagic;
  if (!['image/png', 'image/jpeg'].includes(contentType) || !bytes.subarray(0, magic.length).equals(magic)) {
    throw new UnsupportedMediaError('Image must be genuine PNG or JPEG');
  }
  if (activeDecodes >= 4) throw new ServiceUnavailableError('Image processing is busy');
  activeDecodes++;
  try {
    const image = sharp(bytes, { limitInputPixels: dimensions * dimensions, failOn: 'warning' });
    const metadata = await image.metadata();
    if (metadata.format !== format || !metadata.width || !metadata.height ||
        metadata.width > dimensions || metadata.height > dimensions || (metadata.pages ?? 1) > 1) {
      throw new Error('Invalid raster dimensions or format');
    }
    const { data, info } = await image.rotate().toFormat(format).timeout({ seconds: 5 }).toBuffer({ resolveWithObject: true });
    if (data.length > imageLimit) throw new Error('Re-encoded image exceeds size limit');
    return { bytes: data, width: info.width, height: info.height };
  } catch {
    throw new ValidationError('Invalid image', { image: ['Use a valid single-frame image up to 2048 × 2048 and 2 MiB'] });
  } finally {
    activeDecodes--;
  }
}

export async function lockOwner(userId: string, session: ClientSession): Promise<void> {
  const owner = await User.updateOne({ _id: userId, accountStatus: 'active' }, { $inc: { sessionMutation: 1 } }, {
    session, timestamps: false,
  });
  if (owner.matchedCount !== 1) throw new ForbiddenError('Account is unavailable');
}

export async function validateAsset(userId: string, id: string, purpose: 'logo' | 'signature', session: ClientSession, existing = false) {
  const asset = await Asset.exists({ _id: id, userId, purpose, ...(existing ? {} : { deletedAt: null }) }).session(session);
  if (!asset) throw new NotFoundError('Asset not found');
}

export async function loadAsset(userId: string, id: string, purpose?: 'logo' | 'signature') {
  const asset = await Asset.findOne({
    _id: id, userId, ...(purpose ? { purpose } : { deletedAt: null }),
  }).select('+bytes');
  if (!asset) throw new NotFoundError('Asset not found');
  return asset;
}

export async function cleanupDeletedAssets() {
  const candidates = await Asset.find({ deletedAt: { $type: 'date' } }).sort({ deletedAt: 1, _id: 1 }).limit(50).select('userId').lean();
  for (const { _id, userId } of candidates) {
    const id = _id.toString();
    await mongoose.connection.transaction(async session => {
      // Use the same owner write as reference creation. Inactive owners can still receive cleanup.
      await User.updateOne({ _id: userId }, { $inc: { sessionMutation: 1 } }, { session, timestamps: false });
      const filter = { userId, $or: [
        { 'document.signature.assetId': id }, { 'document.businessSnapshot.logoAssetId': id },
        { 'snapshot.document.signature.assetId': id }, { 'snapshot.document.businessSnapshot.logoAssetId': id },
      ] };
      if (await Invoice.exists(filter).session(session) ||
          await Business.exists({ userId, 'profile.logoAssetId': id }).session(session) ||
          await SavedSignature.exists({ userId, 'signature.assetId': id }).session(session)) {
        await Asset.updateOne({ _id }, { deletedAt: new Date() }, { session });
      } else {
        await Asset.deleteOne({ _id, userId, deletedAt: { $type: 'date' } }, { session });
      }
    });
  }
}
