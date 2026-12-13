import PDFDocument from 'pdfkit';
import { resolve } from 'node:path';
import { PublishedSnapshot } from '../modules/invoices/invoice.model.js';
import { loadAsset } from '../modules/assets/asset.service.js';
import { formatMinorUnits } from '../utils/money.js';
import { ServiceUnavailableError } from '../middleware/errorHandler.js';

const fonts = resolve(__dirname, '..', '..', 'fonts');
const defaultColors = {
  classic: '#0734DB', modern: '#1260F8', minimal: '#27272A',
  executive: '#060D3D', creative: '#7E22CE', editorial: '#0F766E',
};

let active = 0;
export async function renderInvoicePdf(userId: string, snapshot: PublishedSnapshot): Promise<Buffer> {
  if (active >= 3) throw new ServiceUnavailableError('PDF generation is busy');
  active++;
  try {
    const { document: invoice, totals, currencyMinorUnits, invoiceNumber } = snapshot;
    const signature = invoice.signature;
    const [logo, graphic] = await Promise.all([
      invoice.businessSnapshot.logoAssetId
        ? loadAsset(userId, invoice.businessSnapshot.logoAssetId, 'logo') : null,
      signature && signature.type !== 'typed' ? loadAsset(userId, signature.assetId, 'signature') : null,
    ]);
    const style = invoice.customization ?? {};
    const doc = new PDFDocument({
      size: style.pageSize ?? 'A4',
      margin: 45,
      info: { Title: invoiceNumber, Creator: 'InvoiceSide' },
    });
    const chunks: Buffer[] = [];
    const result = new Promise<Buffer>((resolvePdf, reject) => {
      let bytes = 0;
      doc.on('data', (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > 8_000_000) {
          doc.destroy(new Error('PDF output exceeds limit'));
          return;
        }
        chunks.push(chunk);
      });
      doc.once('error', reject);
      doc.once('end', () => resolvePdf(Buffer.concat(chunks)));
    });
    try {
      const primary = style.primaryColor ?? defaultColors[invoice.templateId];
      const secondary = style.secondaryColor ?? '#414755';
      const ink = style.headingColor ?? '#08090D';
      const headingFont = style.fontFamily === 'serif' || invoice.templateId === 'editorial'
        ? resolve(fonts, 'NotoSerif.ttf') : resolve(fonts, 'NotoSans.ttf');
      const bodyFont = resolve(fonts, 'NotoSans.ttf');
      const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const money = (minor: string) => `${invoice.currency} ${formatMinorUnits(minor, currencyMinorUnits)}`;
      const date = (value: string) => style.dateFormat === 'long'
        ? new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`))
        : value;
      const heading = (value: string) => doc.font(headingFont).fillColor(ink).fontSize(13).text(value).moveDown(0.3);
      const line = (value: string) => doc.font(bodyFont).fillColor('#08090D').fontSize(10).text(value, { width, lineGap: 2 });
      const spaceFor = (height: number) => {
        if (doc.y + height > doc.page.height - doc.page.margins.bottom) doc.addPage();
      };
      if (logo) {
        doc.image(logo.bytes, doc.x, doc.y, { fit: [115, 54] });
        doc.y += 62;
      }
      doc.font(headingFont).fillColor(primary).fontSize(26).text(invoice.title);
      line(invoiceNumber);
      line(`Issued ${date(invoice.issueDate)}`);
      if (invoice.dueDate) line(`Due ${date(invoice.dueDate)}`);
      if (invoice.purchaseOrder) line(`Reference ${invoice.purchaseOrder}`);
      doc.moveDown();
      const printParty = (label: string, party: typeof invoice.clientSnapshot) => {
        heading(label);
        for (const value of [party.name, party.company, party.address?.line1, party.address?.line2,
          [party.address?.city, party.address?.region, party.address?.postalCode].filter(Boolean).join(' '),
          party.address?.country, party.email, party.phone, party.taxRegistrationNumber]) {
          if (value) line(value);
        }
      };
      printParty('From', invoice.businessSnapshot);
      if (invoice.businessSnapshot.website) line(invoice.businessSnapshot.website);
      doc.moveDown(0.6);
      printParty('Bill to', invoice.clientSnapshot);
      doc.moveDown();
      const tableHeader = () => {
        spaceFor(40);
        const x = doc.page.margins.left;
        doc.rect(x, doc.y, width, 24).fill(style.tableHeaderColor ?? primary);
        doc.font(bodyFont).fontSize(10).fillColor('#FFFFFF').text('Line items', x + 8, doc.y + 5, { width: width - 16 });
        doc.x = x;
        doc.moveDown(0.8);
      };
      tableHeader();
      for (const [index, item] of invoice.items.entries()) {
        doc.font(bodyFont).fontSize(10);
        const row = `${item.name}${item.description ? `\n${item.description}` : ''}\n${item.quantity} × ${money(item.unitPriceMinor)}    ${money(totals.amounts[index])}`;
        const before = doc.page;
        spaceFor(doc.heightOfString(row, { width, lineGap: 2 }) + 15);
        if (doc.page !== before) tableHeader();
        line(row);
        doc.moveDown(0.55);
      }
      spaceFor(120);
      heading('Totals');
      line(`Subtotal  ${money(totals.subtotalMinor)}`);
      if (invoice.discount) line(`Discount  ${money(totals.discountAmountMinor)}`);
      if (invoice.tax) line(`${invoice.tax.name || 'Tax'} (${invoice.tax.percentage}%)  ${money(totals.taxAmountMinor)}`);
      doc.font(headingFont).fillColor(primary).fontSize(15).text(`Total  ${money(totals.totalMinor)}`);
      for (const [label, value] of [
        ['Notes', invoice.notes], ['Terms', invoice.terms], ['Payment instructions', invoice.paymentInstructions],
      ]) {
        if (!value) continue;
        doc.moveDown();
        spaceFor(40);
        heading(label);
        line(value);
      }
      if (signature) {
        doc.moveDown();
        spaceFor(95);
        if (signature.type === 'typed') {
          const font = signature.fontFamily === 'script' ? 'Caveat.ttf' : 'NotoSans-Italic.ttf';
          doc.font(resolve(fonts, font)).fontSize(signature.fontSize).fillColor(signature.color)
            .text(signature.text, { align: style.signaturePosition ?? 'left' });
        } else if (graphic) {
          const x = style.signaturePosition === 'right' ? doc.x + width - 155 : doc.x;
          doc.image(graphic.bytes, x, doc.y, { fit: [155, 65] });
          doc.y += 69;
        }
      }
      doc.moveDown();
      if (style.footer) line(style.footer);
      if (!invoice.removeBranding) doc.font(bodyFont).fillColor(secondary).fontSize(9).text('InvoiceSide');
      doc.end();
    } catch (error) {
      doc.destroy(error as Error);
    }
    return await result;
  } finally {
    active--;
  }
}
