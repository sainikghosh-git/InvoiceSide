import mongoose, { Schema } from 'mongoose';

const attemptSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, required: true },
  expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
}, { versionKey: false });

export const AuthAttempt = mongoose.model('AuthAttempt', attemptSchema);
