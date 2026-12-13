import { Asset, SavedSignature } from '../assets/asset.model.js';
import { Invoice, UsageEvent } from '../invoices/invoice.model.js';
import { Business, Client } from '../profiles/profile.model.js';
import { listUserSessions } from '../sessions/session.service.js';
import { exportUserData } from './user.service.js';

export const exportSections = ['profile', 'business', 'clients', 'invoices', 'signatures', 'assets', 'sessions', 'usage'] as const;
export type ExportSection = typeof exportSections[number];

export async function exportSection(userId: string, section: ExportSection, page: number, limit: number) {
  if (section === 'profile') return { data: await exportUserData(userId) };
  if (section === 'business') {
    const record = await Business.findOne({ userId }).select('profile').lean();
    return { data: record?.profile ?? null };
  }
  if (section === 'sessions') return listUserSessions(userId, page, limit);
  const skip = (page - 1) * limit;
  const paged = (data: unknown[], total: number) => ({
    data, pagination: { total, limit, page, totalPages: Math.ceil(total / limit) },
  });
  const sort = { createdAt: -1, _id: -1 } as const;
  switch (section) {
    case 'clients': {
      const [data, total] = await Promise.all([
        Client.find({ userId }).select('-userId -name').sort(sort).skip(skip).limit(limit).lean(),
        Client.countDocuments({ userId }),
      ]);
      return paged(data, total);
    }
    case 'invoices': {
      const [data, total] = await Promise.all([
        Invoice.find({ userId }).select('-userId -totalSort').sort(sort).skip(skip).limit(limit).lean(),
        Invoice.countDocuments({ userId }),
      ]);
      return paged(data, total);
    }
    case 'signatures': {
      const [data, total] = await Promise.all([
        SavedSignature.find({ userId }).select('-userId').sort(sort).skip(skip).limit(limit).lean(),
        SavedSignature.countDocuments({ userId }),
      ]);
      return paged(data, total);
    }
    case 'assets': {
      const filter = { userId, deletedAt: null };
      const [data, total] = await Promise.all([
        Asset.find(filter).select('-userId -bytes').sort(sort).skip(skip).limit(limit).lean(),
        Asset.countDocuments(filter),
      ]);
      return paged(data, total);
    }
    case 'usage': {
      const [data, total] = await Promise.all([
        UsageEvent.find({ userId }).select('invoiceId billingPeriod createdAt -_id').sort(sort).skip(skip).limit(limit).lean(),
        UsageEvent.countDocuments({ userId }),
      ]);
      return paged(data, total);
    }
  }
}
