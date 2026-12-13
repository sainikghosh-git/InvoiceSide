import mongoose, { Schema, Types } from 'mongoose';
import { Draft } from './invoice.schema.js';
import { calculateInvoiceTotals } from '../../utils/money.js';

export type InvoiceStatus = 'draft' | 'published' | 'archived';
type Totals = ReturnType<typeof calculateInvoiceTotals>;
export interface PublishedSnapshot {
  document: Draft;
  totals: Totals;
  invoiceNumber: string;
  currencyMinorUnits: number;
  publishedAt: Date;
  templateVersion: number;
}
export interface InvoiceRecord {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  document: Draft;
  issueDate: string;
  currency: string;
  currencyMinorUnits: number;
  clientName: string;
  totals: Totals;
  totalSort: string;
  invoiceNumber: string | null;
  sequenceNumber: number | null;
  status: InvoiceStatus;
  version: number;
  snapshot?: PublishedSnapshot;
  publishedAt: Date | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  purgeAt: Date | null;
  previousStatus: InvoiceStatus | null;
  createdAt: Date;
  updatedAt: Date;
}

const invoice = new Schema<InvoiceRecord>({
  userId: { type: Schema.Types.ObjectId, required: true },
  document: { type: Schema.Types.Mixed, required: true },
  issueDate: { type: String, required: true },
  currency: { type: String, required: true },
  currencyMinorUnits: { type: Number, required: true },
  clientName: { type: String, default: '' },
  totals: { type: Schema.Types.Mixed, required: true },
  totalSort: { type: String, required: true },
  invoiceNumber: { type: String, default: null },
  sequenceNumber: { type: Number, default: null },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  version: { type: Number, default: 1 },
  snapshot: { type: Schema.Types.Mixed },
  publishedAt: { type: Date, default: null },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  purgeAt: { type: Date, default: null },
  previousStatus: { type: String, enum: ['draft', 'published', 'archived'], default: null },
}, { timestamps: true, versionKey: false, minimize: false });
invoice.index({ userId: 1, invoiceNumber: 1 }, {
  unique: true, partialFilterExpression: { invoiceNumber: { $type: 'string' } },
});
invoice.index({ userId: 1, isDeleted: 1, createdAt: -1, _id: -1 });
invoice.index({ userId: 1, isDeleted: 1, status: 1, createdAt: -1, _id: -1 });
invoice.index({ userId: 1, isDeleted: 1, currency: 1, totalSort: -1, _id: -1 });
invoice.index({ isDeleted: 1, status: 1, purgeAt: 1, _id: 1 });

invoice.index({ userId: 1, 'document.signature.assetId': 1 });
invoice.index({ userId: 1, 'document.businessSnapshot.logoAssetId': 1 });

const counter = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, unique: true },
  sequence: { type: Number, required: true },
}, { versionKey: false });

const usageEvent = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  invoiceId: { type: Schema.Types.ObjectId, required: true, unique: true },
  billingPeriod: { type: String, required: true },
  idempotencyKey: String,
}, { timestamps: true, versionKey: false });
usageEvent.index({ userId: 1, idempotencyKey: 1 }, {
  unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } },
});
usageEvent.index({ userId: 1, billingPeriod: 1 });

const request = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true },
  key: { type: String, required: true },
  fingerprint: { type: String, required: true },
  invoiceId: { type: Schema.Types.ObjectId, required: true },
}, { timestamps: true, versionKey: false });
request.index({ userId: 1, key: 1 }, { unique: true });

export const Invoice = mongoose.model('Invoice', invoice);
export const InvoiceCounter = mongoose.model('InvoiceCounter', counter);
export const UsageEvent = mongoose.model('UsageEvent', usageEvent);
export const DraftRequest = mongoose.model('DraftRequest', request);
