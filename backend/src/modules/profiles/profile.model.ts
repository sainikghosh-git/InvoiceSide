import mongoose, { Schema } from 'mongoose';

const business = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, unique: true },
  profile: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true, versionKey: false });

const client = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  profile: { type: Schema.Types.Mixed, required: true },
  archivedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });
client.index({ userId: 1, archivedAt: 1, name: 1, _id: 1 });

export const Business = mongoose.model('Business', business);
export const Client = mongoose.model('Client', client);
