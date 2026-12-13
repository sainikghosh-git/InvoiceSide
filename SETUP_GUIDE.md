# InvoiceSide Backend Setup — MongoDB Atlas + Brevo SMTP + Postman

This guide covers local development with MongoDB Atlas (free tier) and Brevo SMTP (free tier: 300 emails/day).

---

## 1. Prerequisites

- Node.js 22.12+ (LTS) with npm
- MongoDB Atlas account (free M0 cluster)
- Brevo account (free: 300 emails/day)
- Code editor (VS Code recommended)

---

## 2. Install Dependencies

```bash
# From repository root
npm ci
```

---

## 3. MongoDB Atlas Setup (Free M0)

### 3.1 Create Cluster

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/) → **Build a Database**
2. Choose **FREE** (M0 Sandbox)
3. Cloud provider: **AWS** → Region closest to you
4. Cluster name: `invoiceside-dev`
5. Click **Create Deployment** (1-3 min)

### 3.2 Create Database User

1. **Database Access** → **Add New Database User**
2. Authentication: **Password**
3. Username: `invoiceside-dev`
4. **Autogenerate Secure Password** → **Save it!**
5. Privileges: a `readWrite` grant scoped to the InvoiceSide database
6. **Add User**

### 3.3 Network Access

1. **Network Access** → **Add IP Address**
2. **Add Current IP Address** for development. On a deployed backend, allow only its stable egress IPs or use a private endpoint.
3. **Confirm**

### 3.4 Get Connection String

1. **Database** → **Connect** → **Drivers** (Node.js 6.7+)
2. Copy URI, replace `<password>` with your DB user password
3. Append database name:
   ```
   mongodb+srv://invoiceside-dev:YOUR_PASSWORD@invoiceside-dev.xxxxx.mongodb.net/invoiceside?retryWrites=true&w=majority
   ```

> **M0 is a replica set** — transactions work out of the box.

---

## 4. Brevo SMTP Setup (Free: 300 emails/day)

### 4.1 Create Brevo Account

1. Sign up at [brevo.com](https://brevo.com)
2. Verify your email
3. Complete sender identity verification (required for sending)

### 4.2 Get SMTP Credentials

1. **Settings** (gear icon) → **SMTP & API** → **SMTP**
2. **SMTP Key** → **Generate a new SMTP key** (or use existing)
3. Copy **SMTP Login** and **SMTP Key**
4. **Port**: 587 (STARTTLS) — *not 465*

### 4.3 Verify Sender Email

1. **Settings** → **Senders** → **Domains & Emails**
2. Add/verify your sending domain OR verify a single sender email
3. **Required** — Brevo blocks sending from unverified senders

---

## 5. Configure Local Environment

### 5.1 Update `backend/.env`

```env
# ── Database ─────────────────────────────────────────────────────────────
MONGODB_URI=mongodb+srv://invoiceside-dev:YOUR_PASSWORD@invoiceside-dev.xxxxx.mongodb.net/invoiceside?retryWrites=true&w=majority

# ── Email (Brevo) ────────────────────────────────────────────────────────
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_brevo_smtp_login
SMTP_PASS=your_brevo_smtp_key
EMAIL_FROM=verified@yourdomain.com
SUPPORT_EMAIL=verified@yourdomain.com
```

> **STARTTLS on 587**: `secure=false`, `requireTLS=true` (handled automatically)

---

## 6. Verify Setup

```bash
# Start backend
npm run dev:backend

# Health checks
curl -fsS http://localhost:5001/health   # → 200 OK
curl -fsS http://localhost:5001/ready    # → 200 OK, "database": "connected"
```

---

## 7. Test Email Delivery

### 7.1 Register a disposable account

```bash
curl -X POST http://localhost:5001/api/v1/auth/register \
  -H "Content-Type: application/json" -H "Origin: http://localhost:3000" \
  -d '{"fullName":"Test User","email":"your@testmail.com","password":"passphrase123","confirmPassword":"passphrase123","acceptTerms":true}'
```

### 7.2 Verify the account

Open the verification message in the test inbox. Send its token and the original signup password to `POST /api/v1/auth/verify-email`. Verification is required in development and production. Use a staging mailbox to confirm delivery.

### 7.3 Test Password Reset

```bash
curl -X POST http://localhost:5001/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "your@testmail.com"}'
```

Check inbox for reset link.

### 7.4 Test Contact Form

```bash
curl -X POST http://localhost:5001/api/v1/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"your@testmail.com","subject":"Test","message":"Test message"}'
```

Check `SUPPORT_EMAIL` inbox.

---

## 8. Run Automated Tests

```bash
# Unit + integration (needs local MongoDB replica set for DB tests)
INVOICESIDE_TEST_MONGO='mongodb://127.0.0.1:27017/?replicaSet=invoicesideLocal' npm run test:backend
```

---

## 9. Postman Collection

1. Open the [Postman collection](<backend/postman/InvoiceSide API>) and import [environment.json](backend/postman/environment.json)
2. Set `baseUrl` = `http://localhost:5001`
3. Run **Public smoke** folder
4. For **Invoice workflow**: set `accessToken` after login

---

## 10. Common Issues

| Issue | Fix |
|-------|-----|
| `SMTP verification failed` | Check credentials, sender verified, port 587 |
| `Authentication unsuccessful` | Verify SMTP_LOGIN (not email) + SMTP_KEY |
| `Sender not verified` | Complete sender verification in Brevo dashboard |
| `Rate limited` | Brevo free: 300/day — wait or upgrade |
| `MongoDB: IP not whitelisted` | Atlas → Network Access → Add Current IP |
| `MongoDB: not a replica set` | M0 is replica set — check URI has `retryWrites=true&w=majority` |

---

## 11. Security Notes

- **Never commit `.env`** — in `.gitignore`
- **Different secrets per env** (dev/staging/prod)
- **Rotate Brevo SMTP key** periodically
- **Restrict Atlas IP** in production
- **Enable HTTPS** + `COOKIE_SECURE=true` in production

---

## 12. Next Steps

After successful local verification:

```bash
npm run lint && npm run typecheck && npm run build:backend
```

Review:
- [API Documentation](docs/API_DOCUMENTATION.md)
- [OpenAPI Spec](docs/openapi.json)
- [Security Audit](docs/SECURITY_AUDIT.md)
- [Backend Audit](docs/BACKEND_AUDIT.md)
```