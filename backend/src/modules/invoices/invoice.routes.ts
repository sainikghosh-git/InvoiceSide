import { Router, Request } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { pdfRateLimit } from '../../middleware/rateLimit.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { ConflictError, UnsupportedMediaError } from '../../middleware/errorHandler.js';
import { renderInvoicePdf } from '../../services/pdf.service.js';
import { editableDraft, draftUpdate, idempotencyKey, invoiceId, listing, permanentDelete, publishRequest } from './invoice.schema.js';
import { createDraft, getInvoice, invoiceData, listInvoices, permanentlyDelete, publish, transition, updateDraft } from './invoice.service.js';

function owner(req: Request) {
  return req.user!.sub;
}

function id(req: Request) {
  return String(req.params.id);
}

function requestKey(req: Request) {
  const header = req.get('Idempotency-Key');
  return header === undefined ? undefined : idempotencyKey.parse(header);
}

export const invoices = Router();
invoices.use(requireAuth);
invoices.get('/', validateQuery(listing), async (req, res) => {
  res.json({ success: true, ...await listInvoices(owner(req), res.locals.query, false) });
});
invoices.post('/', async (req, res) => {
  if (!req.is('application/json')) throw new UnsupportedMediaError('Send a JSON draft');
  const json = req.body;
  const fingerprint = JSON.stringify(json, (_key, value: unknown) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)));
  });
  const draft = editableDraft.parse(json);
  const { invoice, replay } = await createDraft(owner(req), draft, requestKey(req), fingerprint, { provided: new Set(Object.keys(json)) });
  res.status(replay ? 200 : 201).json({ success: true, data: invoiceData(invoice) });
});
invoices.get('/:id', validateParams(invoiceId), async (req, res) => {
  res.json({ success: true, data: invoiceData(await getInvoice(owner(req), id(req))) });
});
invoices.patch('/:id', validateParams(invoiceId), validateBody(draftUpdate), async (req, res) => {
  const { version, ...patch } = req.body;
  const invoice = await updateDraft(owner(req), id(req), version, patch);
  res.json({ success: true, data: invoiceData(invoice) });
});
invoices.post('/:id/publish', validateParams(invoiceId), validateBody(publishRequest), async (req, res) => {
  const invoice = await publish(owner(req), id(req), req.body?.version, requestKey(req));
  res.json({ success: true, data: invoiceData(invoice) });
});
invoices.post('/:id/duplicate', validateParams(invoiceId), async (req, res) => {
  const current = await getInvoice(owner(req), id(req));
  const document = current.snapshot?.document ?? current.document;
  const { invoice, replay } = await createDraft(owner(req), { ...document, clientId: null }, requestKey(req), `duplicate:${id(req).toLowerCase()}`, { duplicateOf: document });
  res.status(replay ? 200 : 201).json({ success: true, data: invoiceData(invoice) });
});
for (const action of ['archive', 'unarchive'] as const) {
  invoices.post(`/:id/${action}`, validateParams(invoiceId), async (req, res) => {
    res.json({ success: true, data: invoiceData(await transition(owner(req), id(req), action)) });
  });
}
invoices.delete('/:id', validateParams(invoiceId), async (req, res) => {
  res.json({ success: true, data: invoiceData(await transition(owner(req), id(req), 'trash')) });
});
invoices.get('/:id/pdf', pdfRateLimit, validateParams(invoiceId), async (req, res) => {
  const invoice = await getInvoice(owner(req), id(req));
  if (!invoice.snapshot) throw new ConflictError('Publish the invoice before downloading its PDF');
  const output = await renderInvoicePdf(owner(req), invoice.snapshot);
  res.attachment(`InvoiceSide-${invoice.snapshot.invoiceNumber}.pdf`).type('pdf').send(output);
});

export const trash = Router();
trash.use(requireAuth);
trash.get('/invoices', validateQuery(listing), async (req, res) => {
  res.json({ success: true, ...await listInvoices(owner(req), res.locals.query, true) });
});
trash.post('/invoices/:id/restore', validateParams(invoiceId), async (req, res) => {
  res.json({ success: true, data: invoiceData(await transition(owner(req), id(req), 'restore')) });
});
trash.delete('/invoices/:id', validateParams(invoiceId), validateBody(permanentDelete), async (req, res) => {
  await permanentlyDelete(owner(req), id(req));
  res.json({ success: true, data: { deleted: true } });
});
