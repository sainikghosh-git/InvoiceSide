<p align="center">
  <img src="assets/logo.png" alt="InvoiceSide" width="280"/>
</p>

<h1 align="center">InvoiceSide</h1>

<p align="center"><strong>Create. Send. Sign.</strong> — Professional invoicing SaaS for freelancers, agencies, and small businesses.</p>

<p align="center">
  <a href="https://github.com/sainikghosh-git/InvoiceSide"><img src="https://img.shields.io/badge/Repository-GitHub-181717?logo=github" alt="GitHub Repository"/></a>
  <img src="https://img.shields.io/badge/Node.js-26_LTS-339933?logo=node.js" alt="Node.js 26 LTS"/>
  <img src="https://img.shields.io/badge/Express-5.3.0-000000?logo=express" alt="Express 5"/>
  <img src="https://img.shields.io/badge/Next.js-16.5.1-000000?logo=next.js" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react" alt="React 19"/>
  <img src="https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript" alt="TypeScript 7"/>
  <img src="https://img.shields.io/badge/MongoDB-8.0-47A248?logo=mongodb" alt="MongoDB 8"/>
  <img src="https://img.shields.io/badge/Mongoose-9.13-880000?logo=mongoose" alt="Mongoose 9"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?logo=tailwindcss" alt="Tailwind CSS 4"/>
  <img src="https://img.shields.io/badge/Zod-4.6.7-3E67B1?logo=zod" alt="Zod 4"/>
  <img src="https://img.shields.io/badge/PDFKit-0.21-FF6B35?logo=pdf" alt="PDFKit"/>
  <img src="https://img.shields.io/badge/Sharp-0.35-999999?logo=sharp" alt="Sharp"/>
  <img src="https://img.shields.io/badge/JWT-HS256-000000?logo=jsonwebtokens" alt="JWT"/>
  <img src="https://img.shields.io/badge/bcryptjs-3.0-FF6B35?logo=npm" alt="bcryptjs"/>
  <img src="https://img.shields.io/badge/Tests-Node_Native-6E5494?logo=jest" alt="Node Native Test Runner"/>
  <img src="https://img.shields.io/badge/Linting-Oxlint-2D2D2D?logo=eslint" alt="Oxlint"/>
  <img src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions" alt="GitHub Actions"/>
  <img src="https://img.shields.io/badge/License-Proprietary-FF6B35" alt="Proprietary License"/>
</p>

---

## Overview

### Problem
Freelancers, agencies, and small businesses waste hours on spreadsheets, Word documents, and manually edited PDFs. Existing invoicing tools are either too expensive, overly complex, or lack professional design, international currency support, and secure document management.

### Solution
InvoiceSide is a production-oriented, modular monolith that delivers professional invoicing without the complexity of full accounting software. It provides:

- **6 professional templates** (Classic, Modern, Minimal, Executive, Creative, Editorial) with live customization
- **Exact financial calculations** using BigInt rational arithmetic — no floating-point errors
- **165 ISO 4217 currencies** with correct minor-unit precision and formatting
- **Complete invoice lifecycle**: Draft → Publish (atomic numbering + quota) → Archive → Trash (30-day recovery) → Restore/Permanent delete
- **Three signature methods**: typed (licensed handwriting fonts), drawn (HTML Canvas), uploaded/pasted (PNG/JPEG)
- **Server-side PDF generation** via PDFKit — selectable text, Unicode/currency glyphs, multi-page, A4/US Letter
- **Private asset storage** with Sharp re-encoding (2 MB, 2048 px max, metadata stripped)
- **Freemium model**: Free Forever (5 published invoices/month) / Pro ($6/month, unlimited under fair use)

> **Current status**: Backend fully implemented and integration-verified (MongoDB Atlas + Brevo SMTP + email delivery). Frontend complete with all public, auth, and dashboard routes. Commercial launch and paid checkout remain on hold pending retention policy, billing provider selection, and staging operations verification.

---

## Features

### ✅ Implemented (Backend Verified)

| Category | Features |
|----------|----------|
| **Authentication** | Email/password registration, email verification (24h expiry), JWT access tokens (15 min), HttpOnly Secure SameSite=Strict refresh tokens (7 days), rotation + replay detection, single-use expiring reset tokens, generic anti-enumeration responses, account/IP rate limits |
| **Session Management** | Server-side session digest store, rotation on refresh, reuse revokes all account sessions, explicit logout clears cookie + server record, session listing/revocation |
| **Invoice Lifecycle** | Draft CRUD with optimistic versioning, atomic publication (counter + quota + snapshot in MongoDB transaction), archive/unarchive, soft-delete to trash (30-day recovery), restore to previous state, duplicate draft, immutable published snapshots |
| **Financial Engine** | BigInt rational arithmetic, tax-exclusive calculations (line amount = qty × unit price; subtotal = Σ line amounts; taxable = subtotal − discount; tax = taxable × rate/100; total = taxable + tax), half-up rounding to minor units, fixed/percentage discounts, zero/2/3/4-decimal currency support, server-authoritative recalculation on publish |
| **Currencies** | 165 active ISO 4217 currencies (SIX List One 2026-09-17), searchable by code/name/symbol, correct minor units (0–4), symbol position, locale formatting; one currency per invoice; no live conversion |
| **Templates** | 6 versioned display themes sharing structured customization properties: font family, primary/secondary/heading colors, page size (A4/Letter), logo position, footer text, field visibility; plan-gated (3 Free / 6 Pro) |
| **PDF Generation** | PDFKit renderer (no Chromium dependency), bundled licensed fonts (Inter, Caveat, Noto Sans/Serif, Red Hat Mono), multi-page, selectable sharp text, Unicode/currency glyphs, proper margins, owner-only download, rate-limited (20/min) |
| **Signatures** | Typed (text + handwriting font + color), Drawn (Canvas, responsive, undo, high-res transparent export), Uploaded/Pasted (PNG/JPEG, validated client/server), private owner-scoped asset storage, published snapshots preserve signature |
| **Assets** | PNG/JPEG upload (2 MiB, 2048 px), Sharp re-encoding strips EXIF/metadata, rejects SVG/executable content, private retrieval, TTL-indexed cleanup |
| **Profiles & Catalog** | Business profile (name, logo, address, country, tax ID, contact, defaults, payment instructions, notes, template), client CRUD with archive, draft auto-population from saved defaults, frozen snapshots on publish |
| **Plans & Quota** | Centralized config (`src/config/plans.ts`), Free: 5 published/month UTC, Pro: unlimited (fair use), quota enforced atomically in publication transaction, `Idempotency-Key` header for safe retries, usage tracked via `monthlyPublishedCount` on User |
| **Security** | Helmet CSP, strict CORS, rate limiting (global/auth/API/upload/PDF/contact), Zod validation on all inputs, ownership checks in Mongo filters (404 not 403), NoSQL injection prevention, mass assignment prevention, AES-256-GCM encryption utility, Winston + Sentry logging (redacted), request IDs |
| **Scheduled Jobs** | Daily trash cleanup (node-cron), idempotent coordinated deletion of expired trash invoices + unreferenced assets, retention hold for finalized invoices |
| **Contact & Health** | POST `/contact` (honeypot, 5/min rate limit, secure delivery to `SUPPORT_EMAIL`), GET `/health` (liveness), GET `/ready` (readiness — pings MongoDB), both bypass API throttles |
| **API Docs & Testing** | 58-operation OpenAPI 3.1 spec (`docs/openapi.json`), complete endpoint reference (`docs/API_DOCUMENTATION.md`), Postman collection with 32 assertions, 14 backend tests (unit + integration), 7 frontend unit tests, 6 Playwright E2E journeys |

### ⚠️ Partially Implemented (Core Logic Ready, External Integration Gated)

| Feature | Status | Blocking Decision |
|---------|--------|-------------------|
| **Subscription Billing** | Plan config, quota enforcement, usage tracking, idempotent publication, `BILLING_ENABLED=false` gating, webhook handler skeleton | Billing provider (Stripe/Razorpay/other), billing interval (monthly/annual), exact Pro entitlement matrix |
| **File Storage** | Asset model, validation, Sharp re-encoding, private retrieval, local MongoDB storage equivalent | S3-compatible provider (AWS S3, Cloudflare R2, MinIO) |
| **Invoice Email Delivery** | Backend contact email works; invoice send endpoint structure exists | Template approval, provider selection, delivery tracking |
| **Google OAuth** | Config flags exist (`GOOGLE_AUTH_ENABLED=false`), frontend controls hidden | Owner approval, backend contract, secure implementation |
| **Recipient E-Signing** | Visual signatures only; no certified digital signatures, consent flow, audit trail | Legal review, signer verification, integrity guarantees |

### 📋 Planned (Post-Launch Roadmap)

- Proposals module (templates, client acceptance, conversion to invoice)
- Recurring invoices & payment status/links/reminders
- Credit notes, saved product/service catalog, expenses
- Team workspaces, custom branding, accounting integrations
- Advanced analytics, multi-business profiles

---

## Invoice Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft : Create invoice
    Draft --> Draft : Autosave / Edit
    Draft --> Trash : Delete (soft)
    Draft --> Published : Publish (atomic: counter + quota + snapshot)
    Published --> Archived : Archive
    Published --> Trash : Delete (soft)
    Archived --> Published : Unarchive
    Archived --> Trash : Delete (soft)
    Trash --> Draft : Restore (within 30 days)
    Trash --> Published : Restore (within 30 days)
    Trash --> Archived : Restore (within 30 days)
    Trash --> [*] : Permanent delete (drafts only, after 30 days or explicit confirm)
    Trash --> RetentionHold : Expired finalized invoices
    RetentionHold --> [*] : Policy-approved erasure
    
    note right of Draft : Editable, no official number\nUnlimited drafts, no quota
    note right of Published : Immutable snapshot\nOfficial number assigned\nConsumes 1 Free quota
    note right of Archived : Hidden from active list\nRetains number & snapshot\nDownloadable
    note right of Trash : 30-day recovery window\nPrevious state preserved\nNo quota on restore
    note right of RetentionHold : Finalized invoices held\nPending legal retention policy\nNo restore after expiry
```

---

## System Architecture

```mermaid
flowchart TB
    subgraph Browser["🌐 Browser (Next.js App Router)"]
        direction TB
        Marketing["Marketing Pages\nHome, About, Pricing,\nPrivacy, Terms, Contact"]
        Auth["Auth Routes\nLogin, Signup, Verify,\nForgot/Reset Password"]
        Dashboard["Dashboard App\nInvoices, Templates,\nClients, Settings, Trash"]
        Editor["Invoice Editor\nSplit view: Form + Live Preview\nCanvas signature, Color picker"]
        PDFViewer["PDF Viewer\nBlob download, Print"]
    end

    subgraph API["🔧 Backend API (Express 5 + TypeScript)"]
        direction TB
        Gateway["Middleware Stack\nRequest ID → Helmet/CORS → Rate Limit\n→ Body Parse → Auth → Validate\n→ Ownership/Plan → Controller"]
        AuthMod["Auth Module\nRegister, Login, Refresh, Logout\nVerify, Reset, Sessions"]
        InvoiceMod["Invoice Module\nCRUD, Publish, Lifecycle\nCounter, Quota, Snapshot"]
        ProfileMod["Profile Module\nBusiness, Clients"]
        AssetMod["Asset Module\nUpload, Validate, Re-encode\nPrivate Retrieval"]
        PDFMod["PDF Service\nPDFKit Renderer\n6 Templates, Fonts"]
        CatalogMod["Catalog Module\nTemplates, Currencies, Plans"]
        JobMod["Scheduled Jobs\nTrash Cleanup (daily)\nAsset TTL Cleanup"]
        ContactMod["Contact Module\nHoneypot, Rate Limit"]
        HealthMod["Health/Readiness\n/health, /ready"]
    end

    subgraph Data["🗄️ Data Layer"]
        MongoDB[("MongoDB 8\nReplica Set\n12 Collections, 31 Indexes")]
        Storage["Private Storage\n(Local / S3-compatible)"]
        Email["Brevo SMTP\n300 emails/day free"]
    end

    Browser -->|HTTPS REST /api/v1| Gateway
    Gateway --> AuthMod
    Gateway --> InvoiceMod
    Gateway --> ProfileMod
    Gateway --> AssetMod
    Gateway --> PDFMod
    Gateway --> CatalogMod
    Gateway --> ContactMod
    Gateway --> HealthMod
    JobMod --> MongoDB
    InvoiceMod --> MongoDB
    AuthMod --> MongoDB
    ProfileMod --> MongoDB
    AssetMod --> MongoDB
    AssetMod --> Storage
    PDFMod --> MongoDB
    AuthMod --> Email
    ContactMod --> Email
    
    classDef frontend fill:#f0f4f8,stroke:#0734db,stroke-width:2px;
    classDef backend fill:#fff5e6,stroke:#1260f8,stroke-width:2px;
    classDef data fill:#f0fdf4,stroke:#16a34a,stroke-width:2px;
    class Browser,Marketing,Auth,Dashboard,Editor,PDFViewer frontend;
    class API,Gateway,AuthMod,InvoiceMod,ProfileMod,AssetMod,PDFMod,CatalogMod,JobMod,ContactMod,HealthMod backend;
    class Data,MongoDB,Storage,Email data;
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| **Runtime** | Node.js | 26 LTS | Active LTS, native test runner |
| **Backend Framework** | Express | 5.3.0 | Versioned REST API, middleware pipeline |
| **Frontend Framework** | Next.js | 16.5.1 | App Router, Server Components, Webpack |
| **UI Library** | React | 19.3.1 | Client Components for interactive features |
| **Styling** | Tailwind CSS | 4.3.5 | Design tokens, responsive, dark mode |
| **Language** | TypeScript | 7.0.2 | Strict mode, project references |
| **Database** | MongoDB | 8.0 | Replica set, ACID transactions |
| **ODM** | Mongoose | 9.13.4 | Models, indexes, middleware |
| **Validation** | Zod | 4.6.7 | Request/response schemas, env validation |
| **Auth** | jsonwebtoken + bcryptjs | 9.0.3 / 3.0.3 | HS256 JWT (15m), bcrypt cost 12, opaque refresh tokens |
| **PDF** | PDFKit | 0.21.0 | Server-side rendering, licensed fonts |
| **Images** | Sharp | 0.35.6 | Bounded re-encode, metadata strip, dimension limit |
| **Email** | Nodemailer | 10.6.6 | Brevo SMTP (STARTTLS 587) |
| **Logging** | Winston + Sentry | 3.19.0 / 11.27.0 | Redacted logs, error tracking |
| **Rate Limiting** | express-rate-limit | 8.7.6 | Tiered: global, auth, API, upload, PDF, contact |
| **Security** | Helmet | 9.0.0 | CSP, HSTS, X-Frame-Options, etc. |
| **Scheduling** | node-cron | (via jobs) | Daily trash cleanup |
| **Testing** | Node Native Test Runner | — | Unit + integration (14 backend, 7 frontend) |
| **E2E** | Playwright | 1.66.0 | 6 Chrome journeys, synthetic SMTP/DB |
| **Linting** | Oxlint | 1.97.0 | Fast TS/JS linting |
| **CI/CD** | GitHub Actions | — | lint → typecheck → test → audit → build |
| **Package Manager** | npm | 11.20.0 | Workspaces, lockfile, `npm ci` |
| **Shared Package** | @invoiceside/shared | 1.0.0 | Types, constants, currencies, calculations |

---

## Repository Structure

```
InvoiceSide/
├── assets/
│   ├── logo.png                    # Approved brand logo (folded invoice + INVOICE SIDE wordmark)
│   └── design-reference.png        # DORIO editorial reference (cobalt/navy/black/lime)
├── backend/                        # Express API (Node 26, Express 5, TypeScript 7)
│   ├── src/
│   │   ├── config/                 # env (Zod), db (Mongoose), plans (centralized)
│   │   ├── middleware/             # auth, validate, rateLimit, errorHandler, requirePlan
│   │   ├── modules/                # Domain modules (auth, users, sessions, invoices, profiles, assets, catalog, contact, dashboard)
│   │   ├── services/               # email, pdf, upload/storage
│   │   ├── utils/                  # jwt, encryption (AES-256-GCM), money (BigInt), ownershipCheck
│   │   ├── jobs/                   # trashCleanup (node-cron daily)
│   │   ├── types/                  # Express augmentation
│   │   ├── app.ts                  # Express app + middleware stack
│   │   └── server.ts               # Entry point
│   ├── tests/                      # Unit + integration (Node native test runner)
│   ├── postman/                    # Collection + environment (58 ops, 32 assertions)
│   ├── fonts/                      # Bundled licensed fonts for PDFKit
│   ├── .env.example                # Template with placeholders only
│   └── package.json
├── frontend/                       # Next.js App Router (React 19, Tailwind 4)
│   ├── public/
│   │   ├── brand/logo.png          # Logo (copied from assets/)
│   │   ├── fonts/                  # Noto Sans/Serif, Caveat, Red Hat Mono (WOFF subsets)
│   │   └── images/studio.webp      # Hero product preview
│   ├── src/
│   │   ├── app/
│   │   │   ├── (marketing)/        # Home, About, Pricing, Privacy, Terms, Contact
│   │   │   ├── (auth)/             # Login, Signup, Verify, Forgot/Reset Password
│   │   │   └── dashboard/          # Protected app shell (sidebar, header, routes)
│   │   ├── components/
│   │   │   ├── ui/                 # Button, Fields, etc.
│   │   │   ├── dashboard/          # Shell, Rows, Data, Usage
│   │   │   ├── marketing/          # Legal, Contact, Extras, Samples
│   │   │   └── motion/             # Reveal animations
│   │   ├── features/
│   │   │   ├── auth/               # Form, validation
│   │   │   ├── invoices/           # Editor, Preview, Items, Party, Templates, Actions, Style, Document
│   │   │   └── signatures/         # Signature pad, Asset upload
│   │   ├── lib/                    # api.ts (fetch wrapper, token rotation), utils, meta
│   │   ├── globals.css             # Design tokens, CSS variables
│   │   └── layout.tsx              # Root layout, CSP, security headers
│   ├── tests/                      # Unit (money) + Playwright E2E (6 journeys)
│   ├── next.config.ts              # Rewrites to backend, CSP, security headers
│   └── package.json
├── packages/shared/                # Shared code (published to workspace)
│   ├── src/
│   │   ├── constants/currencies.ts # 165 ISO 4217 currencies (SIX List One)
│   │   └── types/index.ts          # Shared TS interfaces (API, invoices, signatures, etc.)
│   └── package.json
├── docs/
│   ├── InvoiceSide_Final_PRD.md    # Complete product requirements
│   ├── IMPLEMENTATION_PLAN.md      # 10-phase backend build plan
│   ├── PROGRESS.md                 # Verified status + daily logs + integration evidence
│   ├── API_DOCUMENTATION.md        # 58-operation reference
│   ├── openapi.json                # OpenAPI 3.1 specification
│   ├── BACKEND_AUDIT.md            # Architecture traceability, gaps, release gates
│   ├── SECURITY_AUDIT.md           # 10 findings remediated, current controls
│   ├── FRONTEND_VERIFICATION.md    # 12 reference sections, route matrix, test evidence
│   ├── FRONTEND_PLAN.md            # Frontend development roadmap
│   └── frontend-preview/           # Screenshots (see below)
├── SETUP_GUIDE.md                  # MongoDB Atlas + Brevo SMTP + Postman
├── package.json                    # Root workspace (npm workspaces)
├── tsconfig.json                   # Project references
└── .github/workflows/ci.yml        # CI: lint → typecheck → test → audit → build
```

---

## Screenshots

All screenshots are actual local renders from the implemented frontend. No stock imagery or fabricated dashboards.

| View | Preview |
|------|---------|
| **Home — Hero** | ![Home Hero](docs/frontend-preview/after-concepts.webp) |
| **Home — Template Showcase** | ![Template Gallery](docs/frontend-preview/stitch-gallery.webp) |
| **Login (Stitch refined)** | ![Login](docs/frontend-preview/stitch-login.webp) |
| **Signup Mobile** | ![Signup Mobile](docs/frontend-preview/stitch-signup.webp) |
| **Dashboard — Invoices (Desktop)** | ![Invoices 1440](docs/frontend-preview/invoice-1440.webp) |
| **Dashboard — Invoices (Tablet)** | ![Invoices 768](docs/frontend-preview/invoice-768.webp) |
| **Dashboard — Invoices (Mobile)** | ![Invoices 390](docs/frontend-preview/invoice-390.webp) |
| **Invoice Editor — Split View** | ![Editor](docs/frontend-preview/editor.webp) |
| **Mobile Editor — Dark** | ![Mobile Editor](docs/frontend-preview/mobile-editor.webp) |
| **Template — Classic (Free)** | ![Classic](docs/frontend-preview/after-Classic.webp) |
| **Template — Modern (Free)** | ![Modern](docs/frontend-preview/after-Modern.webp) |
| **Template — Minimal (Free)** | ![Minimal](docs/frontend-preview/after-Minimal.webp) |
| **Template — Executive (Pro)** | ![Executive](docs/frontend-preview/after-Executive.webp) |
| **Template — Creative (Pro)** | ![Creative](docs/frontend-preview/after-Creative.webp) |
| **Template — Editorial (Pro)** | ![Editorial](docs/frontend-preview/after-Editorial.webp) |
| **PDF vs HTML Comparison** | ![PDFs](docs/frontend-preview/pdfs.webp) |
| **Dark Settings** | ![Dark Settings](docs/frontend-preview/stitch-dark.webp) |
| **Before/After — Mobile Invoices** | ![Before](docs/frontend-preview/before-invoices390.webp) → ![After](docs/frontend-preview/after-invoices390.webp) |
| **Before/After — Client Search** | ![Before](docs/frontend-preview/before-clients390.webp) → ![After](docs/frontend-preview/after-clients390.webp) |
| **Before/After — Template Editor** | ![Before](docs/frontend-preview/before-Template.webp) → ![After](docs/frontend-preview/after-Template.webp) |

> **Note**: The six template studies (Classic, Modern, Minimal, Executive, Creative, Editorial) are continuous screen-only design references. Current PDF output uses the existing PDFKit renderer; parity with these studies is a tracked handoff item (`FRONTEND_VERIFICATION.md#pdfkit-implementation-handoff`).

---

## Local Installation & Setup

### Prerequisites

- **Node.js** 22.12+ (LTS) with **npm** 10+
- **MongoDB Atlas** account (free M0 cluster) or local replica set
- **Brevo** account (free: 300 emails/day) for SMTP
- Code editor (VS Code recommended)

### 1. Clone & Install

```bash
git clone https://github.com/sainikghosh-git/InvoiceSide.git
cd InvoiceSide
npm ci
```

### 2. Configure Environment

```bash
# Backend (required)
test -f backend/.env || cp backend/.env.example backend/.env
# Edit backend/.env with your credentials (see Environment Variables below)
```

### 3. Start Development Servers

```bash
# Terminal 1: Backend (runs on http://127.0.0.1:5001)
npm run dev:backend

# Terminal 2: Frontend (runs on http://localhost:3000, proxies /api/v1 to backend)
npm run dev:frontend
```

### 4. Verify

```bash
curl http://127.0.0.1:5001/health   # → 200 OK
curl http://127.0.0.1:5001/ready    # → 200 OK, "database": "connected"
```

Open **http://localhost:3000** in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

```env
# ── Database ─────────────────────────────────────────────────────────────
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/invoiceside?retryWrites=true&w=majority

# ── Auth & Security ──────────────────────────────────────────────────────
JWT_ACCESS_SECRET=           # openssl rand -hex 64
JWT_ACCESS_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
COOKIE_SECURE=false          # true in production (HTTPS)
COOKIE_SAME_SITE=strict
CORS_ORIGINS=http://localhost:3000
ENCRYPTION_KEY=              # openssl rand -hex 32 (AES-256-GCM)

# ── Email (Brevo) ────────────────────────────────────────────────────────
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=                   # Brevo SMTP Login
SMTP_PASS=                   # Brevo SMTP Key
EMAIL_FROM=                  # Verified sender email (required by Brevo)
SUPPORT_EMAIL=               # Contact form recipient

# ── Storage (S3-compatible) ──────────────────────────────────────────────
STORAGE_ENDPOINT=
STORAGE_REGION=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=

# ── Plans & Billing ──────────────────────────────────────────────────────
TRASH_RETENTION_DAYS=30
FREE_MONTHLY_INVOICE_LIMIT=5
PRO_MONTHLY_PRICE_MINOR=600  # $6.00 in minor units (cents)
SUBSCRIPTION_CURRENCY=USD
BILLING_ENABLED=false        # Gated until provider selected
BILLING_PROVIDER=
BILLING_API_KEY=
BILLING_WEBHOOK_SECRET=
BILLING_PRO_PRICE_ID=

# ── Observability ────────────────────────────────────────────────────────
SENTRY_DSN=
LOG_LEVEL=info

# ── Optional: Google OAuth (disabled) ────────────────────────────────────
GOOGLE_AUTH_ENABLED=false
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=
```

### Frontend (`frontend/.env.local` — optional, build-time)

```env
NEXT_PUBLIC_APP_NAME=InvoiceSide
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=/api/v1          # Proxied via Next.js rewrites
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
NEXT_PUBLIC_BILLING_ENABLED=false
```

> **Never commit real `.env` files**. All secrets are in `.gitignore`. Use different credentials per environment (dev/staging/prod).

---

## API Documentation

**Base URL**: `http://127.0.0.1:5001/api/v1` (dev)  
**Auth**: `Authorization: Bearer <accessToken>` (private routes)  
**Refresh**: HttpOnly `refreshToken` cookie (serialized via `navigator.locks`)  
**Idempotency**: `Idempotency-Key` header on draft creation, duplication, publication  
**Response Format**: JSON envelope `{"success":true,"data":...}` or `{"success":false,"error":{"code":"...","message":"...","fields":{...}}}`

### Endpoint Summary (58 Operations)

| Area | Endpoints |
|------|-----------|
| **Health** | `GET /health`, `GET /ready` |
| **Auth** | `POST /auth/{register,login,refresh,logout,verify-email,resend-verification,forgot-password,reset-password}` |
| **Account** | `GET/PATCH/DELETE /users/me`, `PATCH /users/me/preferences`, `POST /users/me/change-password`, `GET /users/me/{export,plan-limits}` |
| **Sessions** | `GET/DELETE /users/me/sessions`, `DELETE /users/me/sessions/:id` |
| **Profiles** | `GET/PATCH /business`, `GET/POST /clients`, `GET/PATCH/DELETE /clients/:id` |
| **Invoices** | `GET/POST /invoices`, `GET/PATCH/DELETE /invoices/:id`, `POST /invoices/:id/{publish,duplicate,archive,unarchive}`, `GET /invoices/:id/pdf` |
| **Trash** | `GET /trash/invoices`, `POST /trash/invoices/:id/restore`, `DELETE /trash/invoices/:id` (requires `{"confirm":true}`) |
| **Assets** | `POST /uploads?purpose=logo\|signature`, `GET/DELETE /uploads/:id`, `GET/POST /signatures`, `GET/DELETE /signatures/:id` |
| **Catalog** | `GET /currencies`, `GET /plans`, `GET /templates`, `GET /templates/:id` |
| **Billing** | `GET /billing/usage`, `GET /billing/subscription` (checkout/portal/webhook disabled) |
| **Dashboard** | `GET /dashboard/summary` |
| **Contact** | `POST /contact` |

### Key Business Rules

- **Cross-account isolation**: All queries filter by authenticated `userId`; foreign resources return `404 NOT_FOUND`
- **Publication**: Recalculates totals, enforces plan quota, assigns account-local number, stores immutable snapshot — all in one MongoDB transaction
- **Quota**: Free = 5 published invoices/UTC month; Pro = unlimited (fair use); drafts unlimited; duplicate/retries idempotent
- **Trash**: 30-day recovery; finalized invoices go to retention hold on expiry; drafts purge immediately
- **Amounts**: Integer strings in currency's minor units; quantities/rates as decimal strings (≤6 fractional digits); half-up rounding per line → discount → tax
- **PDFs**: Binary response (`application/pdf`), `Content-Disposition: attachment`, rate-limited 20/min

### Full References

- [API Documentation](docs/API_DOCUMENTATION.md) — human-readable guide with error codes, pagination, examples
- [OpenAPI Specification](docs/openapi.json) — machine-readable contract (58 operations)
- [Postman Collection](backend/postman/) — `InvoiceSide API` folder + `environment.json` with test assertions

---

## Security Architecture & Financial Integrity

### Authentication & Authorization

| Control | Implementation |
|---------|----------------|
| **Password Hashing** | bcryptjs cost 12, UTF-8 byte-length validation (prevents truncation) |
| **Access Tokens** | HS256 JWT, 15-min expiry, in-memory only (never localStorage) |
| **Refresh Tokens** | 256-bit opaque random, SHA-256 digest stored server-side, 7-day TTL, HttpOnly Secure SameSite=Strict cookie |
| **Rotation & Replay** | Atomic rotation with real session IDs; reuse revokes all account sessions |
| **Verification/Reset** | Single-use expiring tokens (24h/1h), transactional consumption, generic responses |
| **Rate Limiting** | Tiered: global (100/min), auth (10/min), API (60/min), upload (10/min), PDF (20/min), contact (5/min) |
| **Origin Validation** | Exact `Origin` check on login, refresh, logout (CSRF protection for cookie routes) |
| **Ownership Enforcement** | MongoDB filters include `userId: authenticatedUser.id, isDeleted: false`; absent → `404` |

### Data Protection

- **Private Assets**: Owner-scoped, no public URLs, Sharp re-encoding strips metadata, dimension/byte limits enforced
- **PDF Rendering**: PDFKit only (no Chromium), local bundled fonts, no user scripts/HTML, bounded concurrency/output
- **Logging**: Winston + Sentry with redaction (no passwords, tokens, signatures, full client data, private URLs)
- **Encryption Utility**: AES-256-GCM available for future approved integrations
- **Database**: Restricted `readWrite` user, TLS, replica set, TTL indexes for sessions/grants/attempts

### Financial Calculation Integrity

```typescript
// Core algorithm (packages/shared/constants/currencies.ts + backend utils/money.ts)
// All amounts as BigInt minor-unit strings — zero floating-point

// 1. Line amount = quantity × unitPriceMinor (rational, exact)
// 2. Subtotal = Σ line amounts
// 3. Discount: percentage (subtotal × rate/100) or fixed (minor units)
// 4. Taxable = subtotal − discountAmount (half-up rounded to minor unit)
// 5. Tax = taxable × taxRate/100 (half-up rounded)
// 6. Total = taxable + tax (half-up rounded)

// Rounding: Half-up to currency's minor unit at EACH step
// Validation: Server recalculates on publish; client totals never trusted
// Currencies: 165 ISO 4217 codes with correct minor units (0–4), symbols, formatting
// Concurrency: Optimistic versioning on drafts; publication serialized via MongoDB transaction
```

### Security Audit Status

- **10 findings remediated** (5 High, 5 Medium) — see [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md)
- **Zero high/critical CVEs** (`npm audit --audit-level=high` passes)
- **18 moderate dev-only advisories** (glob, minimatch in transitive deps, not in production bundle)

---

## Testing

### Backend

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

**Results (14 Dec 2026)**: 14 backend tests passing (unit + integration), 8 unit + 6 integration; lint clean (1 warning in test-only path), typecheck clean, build clean, npm audit zero high/critical.

### Frontend

```bash
# Unit tests
npm test -w frontend

# E2E (Playwright, headless Chrome, isolated DB + synthetic SMTP per journey)
npm run e2e -w frontend

# Lint + typecheck + build
npm run lint -w frontend && npm run typecheck -w frontend && npm run build -w frontend
```

**Results (14 Dec 2026)**: 7 frontend unit tests passing, 6 Playwright journeys passing (signup/verification/login, business setup, create/customize/sign/publish/download, archive/restore/trash/duplicate, logout, contact, theme switching), accessibility checks (axe) on home, login, contact, pricing, mobile editor.

### Full Suite (CI)

```bash
npm run lint && npm run typecheck && npm test
```

Runs backend + frontend lint, typecheck, unit, integration, and E2E tests with isolated services.

---

## Deployment

### Backend (Express 5)

| Target | Status | Notes |
|--------|--------|-------|
| **Render / Railway** | Ready | No Dockerfile needed; `npm run build && npm run start` |
| **Docker** | Possible | Multi-stage build: `node:26-alpine` base, `npm ci --omit=dev`, copy `dist/`, `node dist/server.js` |
| **Kubernetes** | Pending | Helm chart not created |

**Production Checklist** (from `BACKEND_AUDIT.md`):

- [ ] Dedicated Atlas cluster (M10+) with private networking
- [ ] Database user: `readWrite` scoped to single database
- [ ] Atlas IP allowlist (staging/prod egress IPs only)
- [ ] HTTPS domain + TLS cert
- [ ] `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=strict`
- [ ] `SENTRY_DSN` configured
- [ ] Backup/restore tested (Atlas PITR + manual verification)
- [ ] Brevo sender verified + domain authenticated
- [ ] `BILLING_ENABLED=false` (until provider approved)
- [ ] Production SMTP credentials rotated

### Frontend (Next.js 16)

| Target | Status | Notes |
|--------|--------|-------|
| **Vercel** | Ready | Native Next.js support; set `API_ORIGIN`/`APP_ORIGIN` env vars |
| **Docker** | Possible | `next build --webpack` + `next start` |
| **Static Export** | Not supported | App Router with rewrites/auth requires server |

**Production Checklist**:

- [ ] `NEXT_PUBLIC_API_BASE_URL` points to production API origin
- [ ] `API_ORIGIN` = production API URL (for rewrites)
- [ ] `APP_ORIGIN` = production frontend URL
- [ ] CSP headers verified (no inline scripts in production)
- [ ] Security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`
- [ ] `COOKIE_SECURE=true` on backend enables Secure refresh cookie

---

## Subscription Model

| Feature | **Free Forever** ($0) | **Pro** ($6/month) |
|---------|----------------------|-------------------|
| Published invoices/month | 5 | Unlimited (fair use) |
| Drafts | Unlimited (storage limits apply) | Included |
| Templates | 3 (Classic, Modern, Minimal) | All 6 (includes Executive, Creative, Editorial) |
| PDF downloads | Included | Included |
| Currencies & tax calculations | All 165 supported | All 165 supported |
| Business logo upload | Included | Included |
| Font/color customization | Basic | Advanced |
| Typed/drawn/uploaded signatures | Included | Included |
| InvoiceSide document branding | Included (subtle) | Removable |
| Automatic numbering | Included | Included |
| Archive & 30-day trash recovery | Included | Included |
| Saved customization presets | Limited | Included |
| Client management | Basic | Advanced |
| Support | Standard | Priority |

> **Implementation**: Centralized in `backend/src/config/plans.ts`. Quota enforced atomically in publication transaction. `BILLING_ENABLED=false` gates checkout/portal/webhooks. Exact entitlement matrix and billing interval (monthly/annual) pending owner approval.

---

## Development Status & Roadmap

### Current Milestone (14 Dec 2026)

| Component | Status |
|-----------|--------|
| Backend API | ✅ Fully implemented, integration-verified (Atlas + Brevo) |
| Frontend | ✅ All public, auth, dashboard routes complete |
| Authentication | ✅ Register, verify, login, refresh, logout, reset, sessions |
| Invoice Core | ✅ Draft → Publish (atomic) → Archive → Trash (30-day) → Restore |
| Financial Engine | ✅ BigInt rational, 165 currencies, half-up rounding |
| PDF Generation | ✅ PDFKit, 6 templates, multi-page, fonts, signatures |
| Assets & Signatures | ✅ Private upload, Sharp re-encode, 3 signature methods |
| Plans & Quota | ✅ Core logic ready, billing gated |
| Scheduled Jobs | ✅ Daily trash cleanup, asset TTL |
| Testing | ✅ 14 backend, 7 frontend unit, 6 E2E journeys |
| Security | ✅ 10 findings fixed, zero high/critical CVEs |
| Documentation | ✅ PRD, API docs, OpenAPI, Postman, audits, setup guide |

### Release Gates (Blocking Production Launch)

1. **Retention & Account Erasure** — Jurisdictional rules, finalized-invoice disposition, backup expiry
2. **Production Operations** — Scoped Atlas credentials, private networking, backups/restore drills, monitoring, hosted CI
3. **PDF & Storage** — Renderer/storage approval, template design sign-off, visual PDF verification, quota measurement
4. **Commercial Rules** — Final quota period/limits, template entitlements, tax/rounding rules, billing provider + interval
5. **Staging Verification** — End-to-end journey, workload checks, upload/PDF regressions, operational audit events

### Future Roadmap (Post-Launch)

| Phase | Features |
|-------|----------|
| **Proposals** | Professional templates, client acceptance, PDF, email, conversion to invoice, version history |
| **Recipient E-Signing** | Verified identity, explicit consent, timestamps/audit, immutable versions, integrity, placement, legal review |
| **Recurring Invoices** | Schedules, payment status/links/reminders, credit notes |
| **Catalog & Expenses** | Saved products/services, expense tracking |
| **Team & Integrations** | Workspaces, custom branding, accounting integrations, analytics |

---

## Engineering Challenges & Solutions

| Challenge | Solution |
|-----------|----------|
| **Exact financial arithmetic without floating-point errors** | BigInt rational arithmetic in shared package; all amounts as minor-unit strings; half-up rounding at each step (line → discount → tax); server-authoritative recalculation on publish |
| **Concurrent invoice publication without duplicate numbers or quota overshoot** | MongoDB transaction: increment owner counter + create usage event + publish invoice atomically; partial unique index on `userId + invoiceNumber`; `Idempotency-Key` header for safe retries |
| **30-day trash recovery with retention hold for finalized invoices** | `isDeleted`, `deletedAt`, `previousStatus`, `purgeAt` fields; daily cron job checks `purgeAt`; drafts purge immediately; finalized invoices move to retention hold (manual erasure only) |
| **Private asset storage without public URLs** | Owner-scoped Asset model; Sharp re-encodes PNG/JPEG (strips EXIF, limits 2048px, 2MB); private retrieval via authenticated route; TTL index for cleanup coordination |
| **Refresh token rotation with replay detection** | 256-bit opaque tokens, SHA-256 digest stored; atomic rotation deletes old + inserts new in one operation; reuse detection revokes all account sessions |
| **International currency precision (0–4 decimal places)** | SIX ISO 4217 List One (165 currencies) with minor units; parse/format functions enforce precision bounds; currency switch warns — no conversion |
| **PDF generation without Chromium dependency** | PDFKit with bundled licensed fonts (Inter, Caveat, Noto, Red Hat Mono); structured template properties map to renderer; multi-page, Unicode, selectable text |
| **Cross-account isolation with generic 404** | All MongoDB queries include `userId: authenticatedUser.id, isDeleted: false`; `NOT_FOUND` for unavailable/foreign-owned resources (no enumeration) |
| **Frontend-backend auth with HttpOnly cookies + in-memory access tokens** | Access token in memory (BroadcastChannel for multi-tab sync); refresh via serialized `navigator.locks` request; rotation updates in-memory token; logout clears cookie + server session + dispatches `session-ended` event |
| **Design system fidelity to approved DORIO reference** | CSS variables for cobalt/navy/black/lime palette; Barlow Condensed + Inter via Fontsource; 12 reference sections adapted with InvoiceSide content; dark mode, reduced motion, accessibility checks |

---

## Author

**Sainik Ghosh**  
Full-stack engineer, SaaS product architect, UI/UX designer, application security engineer.

- **GitHub**: https://github.com/sainikghosh-git
- **Portfolio**: https://portfolio-website-1-sainikghosh.vercel.app/

---

## Links

- **Repository**: https://github.com/sainikghosh-git/InvoiceSide
- **Issues**: GitHub Issues
- **Security**: See [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) for responsible disclosure
- **Setup Guide**: [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **PRD**: [docs/InvoiceSide_Final_PRD.md](docs/InvoiceSide_Final_PRD.md)
- **Implementation Plan**: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
- **Progress Log**: [docs/PROGRESS.md](docs/PROGRESS.md)
- **Backend Audit**: [docs/BACKEND_AUDIT.md](docs/BACKEND_AUDIT.md)
- **Security Audit**: [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md)
- **API Documentation**: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **OpenAPI Spec**: [docs/openapi.json](docs/openapi.json)
- **Frontend Verification**: [docs/FRONTEND_VERIFICATION.md](docs/FRONTEND_VERIFICATION.md)

---

## License

Proprietary — All rights reserved.  
No license granted for commercial use, modification, or distribution without explicit written permission.

---

<p align="center">
  <sub>Built with <strong>Node.js 26</strong>, <strong>Express 5</strong>, <strong>Next.js 16</strong>, <strong>React 19</strong>, <strong>TypeScript 7</strong>, <strong>MongoDB 8</strong>, <strong>Tailwind CSS 4</strong>, <strong>PDFKit</strong>, <strong>Sharp</strong>, <strong>Zod</strong>, <strong>JWT</strong>, <strong>bcryptjs</strong>, <strong>Winston</strong>, <strong>Sentry</strong>, <strong>Oxlint</strong>, <strong>Playwright</strong>, <strong>GitHub Actions</strong>.</sub>
</p>