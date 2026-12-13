# InvoiceSide

**Create. Send. Sign.** — Professional invoicing SaaS for freelancers, agencies, and small businesses.

InvoiceSide is in local verification. Production launch and paid checkout remain on hold. The Next.js App Router frontend uses the existing backend built with **Node.js 26 LTS**, **Express 5**, **TypeScript 7**, and **MongoDB 8**. It provides a complete invoicing API with authentication, invoice lifecycle management, PDF generation, and secure file handling.

---

## ✨ Features

- **Authentication**: Email/password with verification, JWT access tokens (15 min), HttpOnly refresh tokens (7 days), rotation + replay detection
- **Invoice Lifecycle**: Draft → Publish (atomic numbering + quota) → Archive → Trash (30-day recovery) → Restore/Permanent delete
- **Financial Engine**: BigInt rational arithmetic, tax-exclusive calculations, multi-currency (165 ISO 4217), half-up rounding
- **Templates**: 6 professional templates (Classic, Modern, Minimal, Executive, Creative, Editorial)
- **PDF Generation**: PDFKit renderer, A4/US Letter, multi-page, selectable text, Unicode/currency glyphs, typed + drawn + uploaded signatures
- **Assets**: Private PNG/JPEG uploads (2 MiB, 2048px), Sharp re-encoding strips metadata
- **Profiles**: Business profile with address, tax, branding, defaults; client catalog
- **Plans**: Free (5 invoices/mo) / Pro (unlimited), centralized config, quota enforced in transactions
- **Security**: Helmet, CORS, rate limiting, strict Zod validation, ownership checks (404 not 403), audit logging

---

## 🏗 Architecture

```
InvoiceSide/
├── frontend/                  # Next.js application and browser tests
├── backend/                    # Express API (Node 26, Express 5, TypeScript 7)
│   ├── src/
│   │   ├── config/            # env, db, plans
│   │   ├── middleware/        # auth, validation, rate-limit, errors
│   │   ├── modules/           # auth, users, sessions, invoices, profiles, assets, catalog, contact
│   │   ├── services/          # email, pdf, trash cleanup
│   │   ├── utils/             # jwt, encryption, money, ownership
│   │   └── types/             # Express augmentation
│   ├── tests/                 # Unit + integration (Node native test runner)
│   └── postman/               # Collection + environment
├── packages/shared/            # Shared types, constants, schemas (currency, money)
├── docs/                       # PRD, audits, API docs, OpenAPI spec
├── SETUP_GUIDE.md              # MongoDB Atlas + Brevo SMTP + Postman
└── .github/workflows/          # CI/CD
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 22.12+ (LTS)
- npm 10+
- MongoDB Atlas account (free M0) or local replica set
- Brevo account (free: 300 emails/day) for SMTP

### Install

```bash
# From repository root
npm ci
```

### Configure Environment

```bash
# For a new setup only. Preserve an existing backend/.env.
test -f backend/.env || cp backend/.env.example backend/.env
# Edit backend/.env with your credentials
```

Required variables:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | Atlas connection string (replica set required) |
| `JWT_ACCESS_SECRET` | `openssl rand -hex 64` |
| `ENCRYPTION_KEY` | `openssl rand -hex 32` |
| `SMTP_HOST` | `smtp-relay.brevo.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Brevo SMTP login |
| `SMTP_PASS` | Brevo SMTP key |
| `EMAIL_FROM` | Verified sender email |
| `SUPPORT_EMAIL` | Contact form recipient |

### Run Development

```bash
# Terminal 1: Backend
npm run dev:backend
# → http://localhost:5001/health

# Terminal 2: Frontend
npm run dev:frontend
# → http://localhost:3000
```

### Verify

```bash
curl http://localhost:5001/health   # Liveness
curl http://localhost:5001/ready    # Readiness (DB + SMTP)
```

---

## 🧪 Testing

```bash
# Lint + typecheck + build
npm run lint && npm run typecheck && npm run build:backend

# Unit tests (no DB)
npm run test:backend

# Integration tests (requires local MongoDB replica set)
INVOICESIDE_TEST_MONGO='mongodb://127.0.0.1:27017/?replicaSet=invoicesideLocal' npm run test:backend

# Security audit
npm audit --audit-level=high
```

---

## 📮 Postman Collection

1. Import the `backend/postman/InvoiceSide API` folder and `backend/postman/environment.json`
2. Set `baseUrl` = `http://localhost:5001` (or staging URL)
3. Run **Public smoke** folder
4. For **Invoice workflow**: authenticate → copy `accessToken` → set as variable

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [PRD](docs/InvoiceSide_Final_PRD.md) | Full product requirements |
| [Implementation Plan](docs/IMPLEMENTATION_PLAN.md) | 10-phase build plan |
| [Frontend verification](docs/FRONTEND_VERIFICATION.md) | Screenshots, reference and API coverage, browser tests |
| [Progress](docs/PROGRESS.md) | Verified status + blockers |
| [Backend Audit](docs/BACKEND_AUDIT.md) | Architecture, gaps, launch gates |
| [Security Audit](docs/SECURITY_AUDIT.md) | 10 findings remediated |
| [API Documentation](docs/API_DOCUMENTATION.md) | 58 operations reference |
| [OpenAPI Spec](docs/openapi.json) | Machine-readable API contract |
| [Setup Guide](SETUP_GUIDE.md) | Atlas + Brevo + Postman |

---

## 🔐 Security

- **Zero high/critical CVEs** (verified via `npm audit`)
- **All 10 security findings remediated** (see `SECURITY_AUDIT.md`)
- **Secrets never committed** (`.gitignore` covers `.env`, keys, certs, build output)
- **Production-ready headers**: Helmet CSP, CORS, rate limits, strict schemas
- **Audit logging**: Winston + Sentry (configure `SENTRY_DSN`)

---

## 🚢 Deployment

### Staging Checklist

- [ ] Dedicated Atlas cluster (M10+) with private networking
- [ ] Restricted database user (`readWrite` on single DB)
- [ ] Atlas IP allowlist (staging egress IPs only)
- [ ] HTTPS domain + TLS cert
- [ ] `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=strict`
- [ ] `SENTRY_DSN` configured
- [ ] Backup/restore tested
- [ ] Brevo sender verified + domain authenticated

### Deploy Targets

| Platform | Status |
|----------|--------|
| Render / Railway | Ready (Dockerfile not needed) |
| Docker | `Dockerfile` can be added |
| Kubernetes | Helm chart pending |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 26 LTS |
| Framework | Express 5 |
| Language | TypeScript 7 (strict) |
| Database | MongoDB 8 (Mongoose 9) |
| Validation | Zod 4 |
| Auth | jsonwebtoken (HS256), bcryptjs (cost 12) |
| PDF | PDFKit 0.21 |
| Images | Sharp 0.35 |
| Email | Nodemailer 10 + Brevo |
| Logging | Winston 3 + Sentry |
| Testing | Node native test runner |
| Linting | Oxlint |
| CI/CD | GitHub Actions |

---

## 📋 Project Status

| Phase | Status |
|-------|--------|
| Foundation & Config | ✅ Complete |
| Auth & User Management | ✅ Complete |
| Profiles & Catalog | ✅ Complete |
| Invoice Core | ✅ Complete |
| Signatures & Assets | ✅ Complete |
| PDF Generation | ✅ Complete |
| Subscriptions & Billing | ✅ Core logic (gated) |
| Scheduled Jobs | ✅ Complete |
| Contact & Health | ✅ Complete |
| Testing & Docs | ✅ Complete |
| **Integration Verified** | ✅ **Atlas + Brevo + Email delivery** |
| **Production Launch** | ⏳ Gates open (retention, ops, billing, storage) |

See [PROGRESS.md](docs/PROGRESS.md) for detailed checklists.

---

## 🤝 Contributing

1. Fork → feature branch → PR
2. `npm run lint && npm run typecheck && npm run build` must pass
3. Follow existing code patterns (strict TS, Zod validation, ownership checks)
4. Add tests for new features
5. Never commit secrets

---

## 📄 License

Proprietary — All rights reserved.

---

## 🔗 Links

- **Repository**: https://github.com/sainikghosh-git/InvoiceSide
- **Issues**: GitHub Issues
- **Security**: See `SECURITY_AUDIT.md` for responsible disclosure