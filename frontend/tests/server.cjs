// Loopback only. The mail sink never delivers to an external mailbox.
const { createServer } = require('node:net');
const { randomBytes } = require('node:crypto');
const mongo = process.env.INVOICESIDE_TEST_MONGO;
if (!/^mongodb:\/\/127\.0\.0\.1:\d+\/\?replicaSet=[a-zA-Z0-9_-]+$/.test(mongo))
  throw Error('Provide a disposable local replica set');
const db = 'invoiceside_ui_' + randomBytes(6).toString('hex');
const sockets = new Set();
function mailServer() {
  return createServer((socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    socket.setEncoding('utf8');
    socket.write('220 test ESMTP\r\n');
    let pending = '',
      message = null;
    socket.on('data', (data) => {
      pending += data;
      let end;
      while ((end = pending.indexOf('\r\n')) >= 0) {
        const line = pending.slice(0, end);
        pending = pending.slice(end + 2);
        if (message !== null) {
          if (line === '.') {
            const token = message
              .join('\n')
              .replace(/=\n/g, '')
              .replace(/=3D/g, '=')
              .match(/token=([a-f0-9]{64})/)?.[1];
            if (token) process.send?.({ token });
            message = null;
            socket.write('250 received\r\n');
          } else message.push(line);
        } else if (line.startsWith('EHLO')) socket.write('250-test\r\n250 AUTH PLAIN\r\n');
        else if (line.startsWith('AUTH PLAIN')) socket.write('235 authenticated\r\n');
        else if (line === 'DATA') {
          message = [];
          socket.write('354 go ahead\r\n');
        } else if (line === 'QUIT') socket.end('221 bye\r\n');
        else socket.write('250 ok\r\n');
      }
    });
  });
}

const smtp = mailServer();
smtp.listen(0, '127.0.0.1', async () => {
  const origin = 'http://127.0.0.1:3102';
  Object.assign(process.env, {
    NODE_ENV: 'test',
    APP_URL: origin,
    CORS_ORIGINS: origin,
    API_BASE_URL: 'http://127.0.0.1:5102',
    MONGODB_URI: mongo.replace('/?', '/' + db + '?'),
    JWT_ACCESS_SECRET: randomBytes(48).toString('hex'),
    ENCRYPTION_KEY: randomBytes(32).toString('hex'),
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(smtp.address().port),
    SMTP_USER: 'test',
    SMTP_PASS: 'test',
    EMAIL_FROM: 'service@example.test',
    SUPPORT_EMAIL: 'support@example.test',
    SENTRY_DSN: '',
    COOKIE_SECURE: 'false',
    FREE_MONTHLY_INVOICE_LIMIT: '5',
  });
  const { app } = require('../../backend/dist/app.js');
  const database = require('../../backend/dist/config/db.js');
  await database.connectDB();
  const server = app.listen(5102, '127.0.0.1');
  async function stop() {
    server.close();

    smtp.close();
    for (const socket of sockets) socket.destroy();
    const connection = require('mongoose').connection;
    if (connection.name === db) await connection.dropDatabase();
    await database.disconnectDB();
    process.exit(0);
  }
  process.once('disconnect', stop);
  await Promise.all(
    [server].map((listener) =>
      listener.listening ? Promise.resolve() : require('node:events').once(listener, 'listening'),
    ),
  );
  process.send?.('ready');
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
});
