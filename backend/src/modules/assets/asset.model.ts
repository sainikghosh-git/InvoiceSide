import mongoose, { Schema } from 'mongoose';

const assetSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  purpose: { type: String, enum: ['logo', 'signature'], required: true },
  contentType: { type: String, enum: ['image/png', 'image/jpeg'], required: true },
  bytes: { type: Buffer, required: true, select: false },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  deletedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });
assetSchema.index({ userId: 1, deletedAt: 1 });
assetSchema.index({ deletedAt: 1, _id: 1 }, { partialFilterExpression: { deletedAt: { $type: 'date' } } });

const savedSignature = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  label: { type: String, required: true },
  signature: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true, versionKey: false });
savedSignature.index({ userId: 1, createdAt: -1, _id: -1 });
savedSignature.index({ userId: 1, 'signature.assetId': 1 });

export const Asset = mongoose.model('Asset', assetSchema);
export const SavedSignature = mongoose.model('SavedSignature', savedSignature);
