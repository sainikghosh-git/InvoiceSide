const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { createServer } = require('node:net');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const sharp = require('sharp');

const mongo = process.env.INVOICESIDE_TEST_MONGO;
const origin = 'http://localhost:3000';
const localMongo = /^mongodb:\/\/127\.0\.0\.1:\d+\/?(?:\?replicaSet=[a-zA-Z0-9_-]+)?$/;
if (mongo && !localMongo.test(mongo)) throw new Error('Use an isolated loopback test replica set');
const testDB = `invoiceside_test_${randomBytes(6).toString('hex')}`;
const mail = [];
let smtpAcceptsAuth = true;
let deferNextDelivery = false;
let smtp, app, database, models;
const sockets = new Set();
const headers = token => ({ Authorization: `Bearer ${token}` });
const path = route => `/api/v1${route}`;
const password = 'test-passphrase-123';

function mailServer() {
  return createServer(socket => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    socket.setEncoding('utf8');
    socket.write('220 test ESMTP\r\n');
    let pending = '', message = null;
    socket.on('data', data => {
      pending += data;
      let end;
      while ((end = pending.indexOf('\r\n')) >= 0) {
        const line = pending.slice(0, end);
        pending = pending.slice(end + 2);
        if (message !== null) {
          if (line === '.') {
            if (deferNextDelivery) {
              deferNextDelivery = false;
              message = null;
              socket.write('451 Temporary delivery failure\r\n');
              continue;
            }
            mail.push(message.join('\n').replace(/=\n/g, '').replace(/=3D/g, '='));
            message = null;
            socket.write('250 received\r\n');
          } else message.push(line);
        } else if (line.startsWith('EHLO')) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
        else if (line.startsWith('AUTH PLAIN')) socket.write(smtpAcceptsAuth ? '235 authenticated\r\n' : '535 authentication rejected\r\n');
        else if (line === 'DATA') { message = []; socket.write('354 go ahead\r\n'); }
        else if (line === 'QUIT') socket.end('221 bye\r\n');
        else socket.write('250 ok\r\n');
      }
    });
  });
}

before(async () => {
  if (mongo) {
    smtp = mailServer();
    await new Promise((resolve, reject) => smtp.once('error', reject).listen(0, '127.0.0.1', resolve));
    Object.assign(process.env, {
      SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.address().port),
      SMTP_USER: 'test', SMTP_PASS: 'synthetic-local', EMAIL_FROM: 'service@example.test',
      SUPPORT_EMAIL: 'support@example.test',
    });
  }
  const uri = mongo ?? 'mongodb://127.0.0.1:27017';
  const [base, query] = uri.split('?');
  Object.assign(process.env, {
    NODE_ENV: 'test', APP_URL: origin, CORS_ORIGINS: origin, API_BASE_URL: 'http://localhost:5000',
    MONGODB_URI: `${base.replace(/\/$/, '')}/${testDB}${query ? `?${query}` : ''}`,
    JWT_ACCESS_SECRET: randomBytes(48).toString('hex'), ENCRYPTION_KEY: randomBytes(32).toString('hex'),
    FREE_MONTHLY_INVOICE_LIMIT: '5', SENTRY_DSN: '',
  });
  ({ app } = require('../dist/app.js'));
  database = require('../dist/config/db.js');
  models = {
    ...require('../dist/modules/users/user.model.js'),
    ...require('../dist/modules/invoices/invoice.model.js'),
    ...require('../dist/modules/assets/asset.model.js'),
    ...require('../dist/modules/sessions/session.model.js'),
  };
  if (mongo) await database.connectDB();
});

after(async () => {
  if (mongo) {
    const connection = require('mongoose').connection;
    if (connection.readyState === 1 && connection.name === testDB) await connection.dropDatabase();
    await database.disconnectDB();
    for (const socket of sockets) socket.destroy();
    await new Promise(resolve => smtp.close(resolve));
  }
});

async function waitForEmail(pattern, start = 0) {
  for (let i = 0; i < 100; i++) {
    const match = mail.slice(start).map(text => text.match(pattern)).find(Boolean);
    if (match) return match[1];
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error('Expected local SMTP message was not captured');
}

test('HTTP health, readiness, request parsing and auth boundary', async () => {
  const health = await request(app).get('/health').expect(200);
  assert.match(health.headers['x-request-id'], /^[a-f0-9-]{36}$/);
  assert.equal(health.headers['x-content-type-options'], 'nosniff');
  await request(app).get('/ready').expect(mongo ? 200 : 503);
  await request(app).get(path('/users/me')).expect(401);
  const invalid = await request(app).post(path('/auth/register')).type('json').send('{').expect(400);
  assert.equal(invalid.body.error.code, 'INVALID_REQUEST');
  await request(app).post(path('/auth/register')).send({ name: 'x'.repeat(11_000) }).expect(413);
  const denied = await request(app).post(path('/auth/refresh')).set('Origin', 'http://untrusted.example.test').expect(403);
  assert.equal(denied.body.error.code, 'ORIGIN_FORBIDDEN');
  const list = await request(app).get(path('/currencies?search=JPY')).set('Origin', origin).expect(200);
  assert.equal(list.headers['access-control-allow-origin'], origin);
  assert.equal(list.body.data[0].minorUnits, 0);
});

test('SMTP startup check detects rejected credentials without sending mail', { skip: !mongo }, async () => {
  const { verifyEmailTransport, EmailTransportVerificationError } = require('../dist/services/email.service.js');
  await verifyEmailTransport();
  smtpAcceptsAuth = false;
  try {
    await assert.rejects(verifyEmailTransport(), EmailTransportVerificationError);
    assert.equal(mail.length, 0);
  } finally {
    smtpAcceptsAuth = true;
  }
});

test('pending signup emails each attempt and activates only the confirmed credentials', { skip: !mongo }, async () => {
  const email = 'pending@example.test';
  const newer = 'another-test-passphrase';
  const auth = require('../dist/modules/auth/auth.service.js');
  const { ValidationError } = require('../dist/middleware/errorHandler.js');
  const register = value => auth.register({ email, fullName: 'Sample', password: value });
  const pattern = /verify-email\?token=([a-f0-9]{64})/;
  const start = mail.length;
  deferNextDelivery = true;
  await register(password);
  const original = await waitForEmail(pattern, start);
  const retry = mail.length;
  await register(newer);
  const next = await waitForEmail(pattern, retry);
  assert.notEqual(next, original);
  assert.ok(await bcrypt.compare(password, (await models.User.findOne({ email }).select('+passwordHash')).passwordHash));
  const resend = mail.length;
  await auth.resendVerificationEmail(email);
  const latest = await waitForEmail(pattern, resend);
  await assert.rejects(auth.verifyEmail(latest, password), ValidationError);
  await auth.verifyEmail(latest, newer);
  await assert.rejects(auth.verifyEmail(original, password), ValidationError);
  await assert.rejects(auth.verifyEmail(next, newer), ValidationError);
  await register(password);
  assert.ok(await bcrypt.compare(newer, (await models.User.findOne({ email }).select('+passwordHash')).passwordHash));
});

test('registration, verified login, refresh, reset, and revocation against MongoDB and SMTP', { skip: !mongo }, async () => {
  const start = mail.length;
  const email = 'owner@example.test';
  const signup = { fullName: 'Zoë Sample', email, password, confirmPassword: password, acceptTerms: true };
  const { env } = require('../dist/config/env.js');
  let accepted;
  env.NODE_ENV = 'development';
  try {
    accepted = await request(app).post(path('/auth/register')).send(signup).expect(202);
  } finally {
    env.NODE_ENV = 'test';
  }
  const pending = await models.User.findOne({ email });
  assert.equal(pending.emailVerifiedAt, null);
  const duplicate = await request(app).post(path('/auth/register')).send(signup).expect(202);
  assert.deepEqual(accepted.body, duplicate.body);
  const verification = await waitForEmail(/verify-email\?token=([a-f0-9]{64})/, start);
  await request(app).post(path('/auth/verify-email')).send({ token: verification, password: 'different-test-password' }).expect(400);
  await request(app).post(path('/auth/verify-email')).send({ token: verification, password }).expect(200);
  await request(app).post(path('/auth/verify-email')).send({ token: verification, password }).expect(400);
  const login = await request(app).post(path('/auth/login')).set('Origin', origin).send({ email, password }).expect(200);
  const token = login.body.data.accessToken;
  const cookie = login.headers['set-cookie'].find(value => value.includes('Path=/api/v1/auth')).split(';')[0];
  assert.match(login.headers['set-cookie'].join(' '), /HttpOnly.*SameSite=Strict/);
  const me = await request(app).get(path('/users/me')).set(headers(token)).expect(200);
  assert.equal(me.body.data.email, email);
  assert.equal(me.body.data.passwordHash, undefined);
  const sessions = await request(app).get(path('/users/me/sessions')).set(headers(token)).expect(200);
  assert.equal(sessions.body.data[0].isCurrent, true);
  assert.equal(sessions.body.data[0].tokenDigest, undefined);
  const next = await request(app).post(path('/auth/refresh')).set({ Origin: origin, Cookie: cookie }).expect(200);
  await request(app).get(path('/users/me')).set(headers(token)).expect(401);
  await request(app).get(path('/users/me')).set(headers(next.body.data.accessToken)).expect(200);
  await request(app).post(path('/auth/refresh')).set({ Origin: origin, Cookie: cookie }).expect(401);
  await request(app).get(path('/users/me')).set(headers(next.body.data.accessToken)).expect(401);

  await request(app).post(path('/auth/forgot-password')).send({ email }).expect(200);
  const reset = await waitForEmail(/reset-password\?token=([a-f0-9]{64})/);
  const replacement = 'replacement-passphrase';
  const resets = await Promise.all([1, 2].map(() => request(app).post(path('/auth/reset-password'))
    .send({ token: reset, password: replacement, confirmPassword: replacement })));
  assert.deepEqual(resets.map(result => result.status).sort(), [200, 400]);
  await request(app).post(path('/contact')).send({
    name: 'Local test', email: 'local@example.test', subject: 'Synthetic contact', message: 'Testing delivery through the loopback mail service.',
  }).expect(200);
  assert.ok(await waitForEmail(/(Synthetic contact)/));
  const account = await models.User.findOne({ email }).select('+passwordHash');
  assert.equal(await bcrypt.compare(replacement, account.passwordHash), true);
  const newLogin = await request(app).post(path('/auth/login')).set('Origin', origin).send({ email, password: replacement }).expect(200);
  const newCookie = newLogin.headers['set-cookie'].find(value => value.includes('Path=/api/v1/auth')).split(';')[0];
  await request(app).post(path('/auth/logout')).set({ Origin: origin, Cookie: newCookie }).expect(200);
  await request(app).get(path('/users/me')).set(headers(newLogin.body.data.accessToken)).expect(401);
});

async function fixture(email, plan = 'free') {
  const user = await models.User.create({
    email, fullName: 'Fixture', plan, emailVerifiedAt: new Date(), passwordHash: await bcrypt.hash(password, 4),
  });
  const token = require('../dist/utils/jwt.js').signAccessToken;
  const session = await models.Session.create({ userId: user.id, tokenDigest: randomBytes(32).toString('hex'), expiresAt: new Date(Date.now() + 60_000) });
  return { id: user.id, auth: headers(token(user.id, session.id)), session: session.id };
}

const payload = {
  title: 'Design invoice', issueDate: '2026-12-12', currency: 'USD',
  businessSnapshot: { name: 'Example Studio', address: { country: 'IN' } },
  clientSnapshot: { name: 'Studio Client' },
  items: [{ name: 'Design services', quantity: '2', unitPriceMinor: '50000' }],
  tax: { name: 'GST', percentage: '10' },
};

test('optional profile contact fields can be cleared without changing existing snapshots', { skip: !mongo }, async () => {
  const a = await fixture('profile-clear@example.test');
  const email = 'billing@example.test';
  await request(app).patch(path('/business')).set(a.auth).send({
    name: 'Example Studio', address: { country: 'IN' }, email, website: 'https://example.test',
  }).expect(200);
  const client = await request(app).post(path('/clients')).set(a.auth).send({ name: 'Example', email }).expect(201);
  const clientId = client.body.data.id;
  const first = await request(app).post(path('/invoices')).set(a.auth).send({ clientId }).expect(201);
  await request(app).patch(path('/business')).set(a.auth).send({ email: null, website: null }).expect(200);
  await request(app).patch(path(`/clients/${clientId}`)).set(a.auth).send({ email: null }).expect(200);
  const second = await request(app).post(path('/invoices')).set(a.auth).send({ clientId }).expect(201);
  assert.equal(second.body.data.document.businessSnapshot.email, undefined);
  assert.equal(second.body.data.document.businessSnapshot.website, undefined);
  assert.equal(second.body.data.document.clientSnapshot.email, undefined);
  const original = await request(app).get(path(`/invoices/${first.body.data.id}`)).set(a.auth).expect(200);
  assert.equal(original.body.data.document.clientSnapshot.email, email);
  assert.equal(original.body.data.document.businessSnapshot.email, email);
});

test('draft autosave, profiles, isolation, snapshot and PDF, archive, trash, restore', { skip: !mongo }, async () => {
  const a = await fixture('a@example.test');
  const b = await fixture('b@example.test');
  const expired = require('jsonwebtoken').sign(
    { sub: b.id, sessionId: b.session, type: 'access' }, process.env.JWT_ACCESS_SECRET, { expiresIn: -1 },
  );
  const expiry = await request(app).get(path('/users/me')).set(headers(expired)).expect(401);
  assert.equal(expiry.body.error.code, 'TOKEN_EXPIRED');
  await request(app).patch(path('/business')).set(a.auth).send({ name: 'Example Studio', address: { country: 'IN' } }).expect(200);
  const client = await request(app).post(path('/clients')).set(a.auth).send({ name: 'Studio Client' }).expect(201);
  const clientId = client.body.data.id;
  await request(app).get(path(`/clients/${clientId}`)).set(b.auth).expect(404);
  const populated = await request(app).post(path('/invoices')).set(a.auth).send({ clientId }).expect(201);
  assert.equal(populated.body.data.document.businessSnapshot.name, 'Example Studio');
  assert.equal(populated.body.data.document.clientSnapshot.name, 'Studio Client');
  const body = { ...payload, clientId };
  const created = await request(app).post(path('/invoices')).set({ ...a.auth, 'Idempotency-Key': 'draft-1' }).send(body).expect(201);
  const id = created.body.data.id;
  const route = path(`/invoices/${id}`);
  await request(app).post(path('/invoices')).set({ ...a.auth, 'Idempotency-Key': 'draft-1' }).send(body).expect(200);
  await request(app).get(route).set(b.auth).expect(404);
  const edited = await request(app).patch(route).set(a.auth).send({ version: 1, notes: 'Draft autosave' }).expect(200);
  assert.equal(edited.body.data.document.title, payload.title);
  assert.equal(edited.body.data.totals.totalMinor, '110000');
  await request(app).patch(route).set(a.auth).send({ version: 1, notes: 'Stale edit' }).expect(409);
  const published = await request(app).post(`${route}/publish`).set({ ...a.auth, 'Idempotency-Key': 'publish-1' }).send({ version: 2 }).expect(200);
  assert.equal(published.body.data.invoiceNumber, 'INV-0001');
  await request(app).patch(path(`/clients/${clientId}`)).set(a.auth).send({ name: 'New name' }).expect(200);
  const saved = await request(app).get(route).set(a.auth).expect(200);
  assert.equal(saved.body.data.snapshot.document.clientSnapshot.name, 'Studio Client');
  await request(app).patch(route).set(a.auth).send({ version: 3, title: 'Changed' }).expect(409);
  await request(app).get(`${route}/pdf`).set(b.auth).expect(404);
  const pdf = await request(app).get(`${route}/pdf`).set(a.auth).expect(200);
  assert.match(pdf.headers['content-disposition'], /InvoiceSide-INV-0001\.pdf/);
  assert.equal(pdf.body.subarray(0, 4).toString(), '%PDF');
  await request(app).post(`${route}/archive`).set(a.auth).expect(200);
  await request(app).delete(route).set(a.auth).expect(200);
  await request(app).get(route).set(a.auth).expect(404);
  await request(app).delete(path(`/trash/invoices/${id}`)).set(a.auth).send({ confirm: true }).expect(403);
  const restored = await request(app).post(path(`/trash/invoices/${id}/restore`)).set(a.auth).expect(200);
  assert.equal(restored.body.data.status, 'archived');
  assert.equal(restored.body.data.invoiceNumber, 'INV-0001');
  await request(app).post(`${route}/unarchive`).set(a.auth).expect(200);
  const copy = await request(app).post(`${route}/duplicate`).set(a.auth).expect(201);
  assert.equal(copy.body.data.invoiceNumber, null);
  await request(app).delete(path(`/users/me/sessions/${b.session}`)).set(a.auth).expect(404);
  const exported = await request(app).get(path('/users/me/export?section=invoices')).set(a.auth).expect(200);
  assert.equal(exported.body.pagination.total, 3);
  const otherExport = await request(app).get(path('/users/me/export?section=invoices')).set(b.auth).expect(200);
  assert.equal(otherExport.body.pagination.total, 0);
});

test('concurrent first publications serialize quota and numbering and same-key retry', { skip: !mongo }, async () => {
  const owner = await fixture('race@example.test');
  const drafts = await Promise.all(Array.from({ length: 6 }, () => request(app).post(path('/invoices')).set(owner.auth).send(payload).expect(201)));
  const id = draft => draft.body.data.id;
  const first = drafts[0];
  const same = await Promise.all([1, 2].map(() => request(app).post(path(`/invoices/${id(first)}/publish`))
    .set({ ...owner.auth, 'Idempotency-Key': 'retry-same' }).expect(200)));
  assert.equal(same[0].body.data.invoiceNumber, same[1].body.data.invoiceNumber);
  const results = await Promise.all(drafts.slice(1).map(draft => request(app).post(path(`/invoices/${id(draft)}/publish`)).set(owner.auth)));
  assert.deepEqual(results.map(result => result.status).sort(), [200, 200, 200, 200, 403]);
  const numbers = [...same.slice(0, 1), ...results.filter(result => result.status === 200)]
    .map(result => result.body.data.invoiceNumber).sort();
  assert.deepEqual(numbers, ['INV-0001', 'INV-0002', 'INV-0003', 'INV-0004', 'INV-0005']);
  assert.equal(await models.UsageEvent.countDocuments({ userId: owner.id }), 5);
});

test('private PNG uploads, embedded assets, recovery expiry, scheduled cleanup', { skip: !mongo }, async () => {
  const owner = await fixture('asset-owner@example.test');
  const other = await fixture('asset-other@example.test');
  const png = await sharp({ create: { width: 20, height: 10, channels: 3, background: '#1255ff' } }).png().toBuffer();
  await request(app).post(path('/uploads?purpose=logo')).set(owner.auth).type('png').send(Buffer.from('plain text')).expect(415);
  const uploaded = await request(app).post(path('/uploads?purpose=logo')).set(owner.auth).type('png').send(png).expect(201);
  const asset = uploaded.body.data.id;
  await request(app).get(path(`/uploads/${asset}`)).set(other.auth).expect(404);
  await request(app).get(path(`/uploads/${asset}`)).set(owner.auth).expect(200);
  const jpeg = await sharp(png).jpeg().toBuffer();
  const photo = await request(app).post(path('/uploads?purpose=signature')).set(owner.auth).type('jpeg').send(jpeg).expect(201);
  const savedSignature = await request(app).post(path('/signatures')).set(owner.auth)
    .send({ label: 'Image signature', signature: { type: 'uploaded', assetId: photo.body.data.id } }).expect(201);
  await request(app).get(path(`/signatures/${savedSignature.body.data.id}`)).set(other.auth).expect(404);
  const wide = await sharp({ create: { width: 2049, height: 1, channels: 3, background: '#555555' } }).png().toBuffer();
  await request(app).post(path('/uploads?purpose=logo')).set(owner.auth).type('png').send(wide).expect(400);
  const body = { ...payload, businessSnapshot: { ...payload.businessSnapshot, logoAssetId: asset } };
  await request(app).post(path('/invoices')).set(other.auth).send(body).expect(404);
  const draft = await request(app).post(path('/invoices')).set(owner.auth).send(body).expect(201);
  const invoice = draft.body.data.id;
  await request(app).delete(path(`/uploads/${asset}`)).set(owner.auth).expect(200);
  await request(app).delete(path(`/invoices/${invoice}`)).set(owner.auth).expect(200);
  await models.Invoice.updateOne({ _id: invoice }, { purgeAt: new Date(Date.now() - 1000) });
  await request(app).post(path(`/trash/invoices/${invoice}/restore`)).set(owner.auth).expect(410);
  assert.equal(await require('../dist/modules/invoices/invoice.service.js').cleanupExpiredDrafts(), 1);
  await require('../dist/modules/assets/asset.service.js').cleanupDeletedAssets();
  assert.equal(await models.Asset.exists({ _id: asset }), null);
  assert.equal(await require('../dist/modules/invoices/invoice.service.js').cleanupExpiredDrafts(), 0);
});

test('multi-page A4 and Letter PDFs embed selectable text and typed signatures', { skip: !mongo }, async () => {
  const owner = await fixture('pdf@example.test');
  for (const pageSize of ['A4', 'LETTER']) {
    const draft = await request(app).post(path('/invoices')).set(owner.auth).send({
      ...payload, currency: 'KWD', customization: { pageSize },
      items: Array.from({ length: 32 }, (_, i) => ({ name: `Équipement – ${i + 1}`, quantity: '1.2', unitPriceMinor: '1001' })),
      signature: { type: 'typed', text: 'Zoë Sample', color: '#123456', fontFamily: pageSize === 'LETTER' ? 'script' : 'italic' },
    }).expect(201);
    const route = path(`/invoices/${draft.body.data.id}`);
    const publish = await request(app).post(`${route}/publish`).set(owner.auth).expect(200);
    assert.equal(publish.body.data.snapshot.currencyMinorUnits, 3);
    const pdf = await request(app).get(`${route}/pdf`).set(owner.auth).expect(200);
    const raw = pdf.body.toString('latin1');
    assert.ok((raw.match(/\/Type \/Page\b/g) ?? []).length > 1);
    assert.match(raw, /\/ToUnicode/);
    assert.match(raw, pageSize === 'LETTER' ? /\/MediaBox \[0 0 612 792\]/ : /\/MediaBox \[0 0 595\.28 841\.89\]/);
  }
});

test('publication checks entitlements and views usage without enabling checkout', { skip: !mongo }, async () => {
  const free = await fixture('free@example.test');
  const pro = await fixture('manual-pro@example.test', 'pro');
  const draft = await request(app).post(path('/invoices')).set(free.auth).send({ ...payload, templateId: 'executive' }).expect(201);
  const denied = await request(app).post(path(`/invoices/${draft.body.data.id}/publish`)).set(free.auth).expect(403);
  assert.equal(denied.body.error.code, 'FEATURE_NOT_AVAILABLE');
  await request(app).post(path('/billing/checkout')).set(pro.auth).send({}).expect(404);
  const freeUsage = await request(app).get(path('/billing/usage')).set(free.auth).expect(200);
  assert.equal(freeUsage.body.data.published, 0);
  const proDraft = await request(app).post(path('/invoices')).set(pro.auth).send({
    ...payload, templateId: 'executive', removeBranding: true,
  }).expect(201);
  await request(app).post(path(`/invoices/${proDraft.body.data.id}/publish`)).set(pro.auth).expect(200);
});

test('strict login IP rate limit rejects repeated attempts', { skip: !mongo }, async () => {
  const badRequest = () => request(app).post(path('/auth/login')).set('Origin', origin).send({ email: 'unknown@example.test', password });
  let result;
  for (let i = 0; i < 6; i++) {
    result = await badRequest();
    assert.ok([401, 429].includes(result.status));
  }
  assert.equal(result.status, 429);
  assert.equal(result.body.error.code, 'RATE_LIMIT_EXCEEDED');
  assert.ok(result.headers['retry-after']);
});
