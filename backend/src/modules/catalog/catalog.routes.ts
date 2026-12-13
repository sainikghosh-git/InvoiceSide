import { Router } from 'express';
import { z } from 'zod';
import { CURRENCIES } from '@invoiceside/shared/constants';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validateBody, validateQuery, validateParams } from '../../middleware/validate.js';
import { contactRateLimit } from '../../middleware/rateLimit.js';
import { getPlanConfig, PLANS } from '../../config/plans.js';
import { Invoice, UsageEvent } from '../invoices/invoice.model.js';
import { templateId, templateIds } from '../invoices/invoice.schema.js';
import { sendContactEmail } from '../../services/email.service.js';
import { emailAddress } from '../users/user.model.js';

export const catalog = Router();
const templates = templateIds.map(id => ({
  id, name: id[0].toUpperCase() + id.slice(1), version: 1, pageSizes: ['A4', 'LETTER'],
}));

catalog.get('/currencies', validateQuery(z.strictObject({ search: z.string().trim().max(80).default('') })), (_req, res) => {
  const needle = String(res.locals.query.search).toLowerCase();
  const data = CURRENCIES.filter(currency => [currency.code, currency.name, currency.symbol]
    .some(value => value.toLowerCase().includes(needle)));
  res.json({ success: true, data });
});
catalog.get('/plans', (_req, res) => {
  res.json({ success: true, data: { plans: Object.values(PLANS), billingEnabled: false } });
});
catalog.get('/templates', requireAuth, (req, res) => {
  const limits = getPlanConfig(req.user!.plan).limits;
  res.json({ success: true, data: templates.map(template => ({ ...template, available: limits.templates.includes(template.id) })) });
});
catalog.get('/templates/:id', requireAuth, validateParams(z.strictObject({ id: templateId })), (req, res) => {
  const template = templates.find(template => template.id === req.params.id)!;
  const limits = getPlanConfig(req.user!.plan).limits;
  res.json({ success: true, data: { ...template, available: limits.templates.includes(template.id) } });
});
catalog.get('/billing/subscription', requireAuth, (req, res) => {
  res.json({ success: true, data: { plan: req.user!.plan, billingEnabled: false } });
});

async function usage(userId: string, plan: 'free' | 'pro') {
  const period = new Date().toISOString().slice(0, 7);
  const published = await UsageEvent.countDocuments({ userId, billingPeriod: period });
  const limit = getPlanConfig(plan).limits.monthlyPublishedInvoices;
  return { period, published, limit: limit < 0 ? null : limit };
}
catalog.get('/billing/usage', requireAuth, async (req, res) => {
  res.json({ success: true, data: await usage(req.user!.sub, req.user!.plan) });
});
catalog.get('/dashboard/summary', requireAuth, async (req, res) => {
  const userId = req.user!.sub;
  const filter = { userId, isDeleted: false };
  const [drafts, published, archived, recent, monthlyUsage] = await Promise.all([
    Invoice.countDocuments({ ...filter, status: 'draft' }),
    Invoice.countDocuments({ ...filter, status: 'published' }),
    Invoice.countDocuments({ ...filter, status: 'archived' }),
    Invoice.find(filter).sort({ createdAt: -1, _id: -1 }).limit(5)
      .select('invoiceNumber clientName status currency issueDate createdAt document.dueDate totals.totalMinor').lean(),
    usage(userId, req.user!.plan),
  ]);
  res.json({ success: true, data: { active: drafts + published, drafts, published, archived, recent, monthlyUsage } });
});
catalog.post('/contact', contactRateLimit, validateBody(z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: emailAddress,
  subject: z.string().trim().min(1).max(150).regex(/^[^\r\n]+$/),
  message: z.string().trim().min(10).max(2500),
})), async (req, res) => {
  await sendContactEmail(req.body);
  res.json({ success: true, data: { message: 'Message received' } });
});
