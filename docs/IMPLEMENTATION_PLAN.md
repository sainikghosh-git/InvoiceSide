# InvoiceSide Backend Implementation Plan

## Overview
This document outlines the phased implementation plan for the InvoiceSide backend API built with Node.js, Express.js, TypeScript, and MongoDB.

**PRD Reference**: docs/InvoiceSide_Final_PRD.md
**Tech Stack**: Node.js (Active LTS), Express.js (latest stable), TypeScript (strict), MongoDB/Mongoose, Zod, JWT, bcryptjs, Helmet, CORS, express-rate-limit, express-mongo-sanitize, Winston, node-cron, Nodemailer

---

## Phase 0: Foundation & Repository Setup (Week 1)

### 0.1 Repository Structure Creation
- [ ] Create monorepo structure: `backend/`, `packages/shared/`, `docs/`
- [ ] Create root `package.json` with workspaces
- [ ] Create root `.gitignore` and `.cursorignore`
- [ ] Create root `tsconfig.json` (project references)
- [ ] Create backend `package.json`, `tsconfig.json`, `.env.example`

### 0.2 Backend Configuration
- [ ] Environment validation with Zod (`src/config/env.ts`)
- [ ] MongoDB connection (`src/config/db.ts`)
- [ ] Plan configuration (`src/config/plans.ts`) - centralized plan limits
- [ ] Express app setup with middleware stack (`src/app.ts`)
- [ ] Server entry point (`src/server.ts`)
- [ ] TypeScript Express types augmentation (`src/types/express.d.ts`)

### 0.3 Core Utilities & Middleware
- [ ] JWT utilities (`src/utils/jwt.ts`) - sign, verify, refresh rotation
- [ ] Encryption utilities (`src/utils/encryption.ts`) - AES-256-GCM
- [ ] Ownership check helper (`src/utils/ownershipCheck.ts`)
- [ ] Money/decimal utilities (`src/utils/money.ts`) - decimal-safe arithmetic
- [ ] Error handler middleware (`src/middleware/errorHandler.ts`)
- [ ] Request validation middleware (`src/middleware/validate.ts`)
- [ ] Auth middleware (`src/middleware/requireAuth.ts`)
- [ ] Plan enforcement middleware (`src/middleware/requirePlan.ts`)
- [ ] Rate limiting middleware (`src/middleware/rateLimit.ts`)

### 0.4 Shared Package
- [ ] Shared Zod schemas (`packages/shared/schemas/`)
- [ ] Shared TypeScript types (`packages/shared/types/`)
- [ ] Shared constants (`packages/shared/constants/`)
- [ ] Financial calculation engine (`packages/shared/calculations/`)

### 0.5 Development Infrastructure
- [ ] ESLint + Prettier config
- [ ] Jest test configuration
- [ ] GitHub Actions CI workflow (`.github/workflows/ci.yml`)
- [ ] Postman collection structure (`backend/postman/`)

---

## Phase 1: Authentication & User Management (Week 1-2)

### 1.1 User Module
- [ ] User model (`src/modules/users/user.model.ts`)
- [ ] User schema validation (`src/modules/users/user.schema.ts`)
- [ ] User service (`src/modules/users/user.service.ts`)
- [ ] User controller (`src/modules/users/user.controller.ts`)
- [ ] User routes (`src/modules/users/user.routes.ts`)

### 1.2 Session Module
- [ ] Session model (`src/modules/sessions/session.model.ts`)
- [ ] Session service (`src/modules/sessions/session.service.ts`) - rotation, revocation, replay detection
- [ ] Session controller (`src/modules/sessions/session.controller.ts`)
- [ ] Session routes (`src/modules/sessions/session.routes.ts`)

### 1.3 Auth Module
- [ ] Auth schemas (`src/modules/auth/auth.schema.ts`) - register, login, verify, forgot/reset password
- [ ] Auth service (`src/modules/auth/auth.service.ts`) - password hashing, token generation, email tokens
- [ ] Auth controller (`src/modules/auth/auth.controller.ts`)
- [ ] Auth routes (`src/modules/auth/auth.routes.ts`)

### 1.4 Email Service
- [ ] Email service (`src/services/email.service.ts`) - Nodemailer wrapper
- [ ] Email templates (verification, password reset, welcome)

### 1.5 Verification Tokens
- [ ] VerificationToken model (`src/modules/auth/verificationToken.model.ts`)
- [ ] Single-use expiring tokens for email verification and password reset

---

## Phase 2: Business Profile & Client Management (Week 2)

### 2.1 Business Module
- [ ] Business model (`src/modules/businesses/business.model.ts`)
- [ ] Business schema validation
- [ ] Business service (`src/modules/businesses/business.service.ts`)
- [ ] Business controller (`src/modules/businesses/business.controller.ts`)
- [ ] Business routes (`src/modules/businesses/business.routes.ts`)

### 2.2 Client Module
- [ ] Client model (`src/modules/clients/client.model.ts`)
- [ ] Client schema validation
- [ ] Client service (`src/modules/clients/client.service.ts`)
- [ ] Client controller (`src/modules/clients/client.controller.ts`)
- [ ] Client routes (`src/modules/clients/client.routes.ts`)

---

## Phase 3: Invoice Core - Templates, Counters, Currencies (Week 2-3)

### 3.1 Template Module
- [ ] InvoiceTemplate model (`src/modules/templates/template.model.ts`) - 6 templates: Classic, Modern, Minimal, Executive, Creative, Editorial
- [ ] Template definitions with customization options
- [ ] Template service/controller/routes

### 3.2 Invoice Counter Module
- [ ] InvoiceCounter model (`src/modules/invoiceCounters/invoiceCounter.model.ts`)
- [ ] Atomic counter service with MongoDB transactions
- [ ] Counter service/controller/routes

### 3.3 Currency Module
- [ ] Supported currencies constant (`packages/shared/constants/currencies.ts`)
- [ ] Currency service - ISO 4217 codes, symbols, minor units, formatting
- [ ] Currency routes (`GET /currencies`)

---

## Phase 4: Invoice Management (Week 3-4)

### 4.1 Invoice Model & Schema
- [ ] Invoice model (`src/modules/invoices/invoice.model.ts`) - full schema per PRD
- [ ] InvoiceItem subdocument
- [ ] BusinessSnapshot, ClientSnapshot, PublishedInvoiceSnapshot
- [ ] Invoice schema validation (`src/modules/invoices/invoice.schema.ts`)

### 4.2 Invoice Service (Core Business Logic)
- [ ] Draft CRUD operations
- [ ] Financial calculation engine integration
- [ ] Publication logic with atomic counter + usage event (MongoDB transaction)
- [ ] Lifecycle transitions: publish, archive, unarchive, trash, restore, duplicate
- [ ] Quota enforcement (free plan: 5 published/month)
- [ ] Immutable published snapshots

### 4.3 Invoice Controller & Routes
- [ ] Invoice controller (`src/modules/invoices/invoice.controller.ts`)
- [ ] Invoice routes (`src/modules/invoices/invoice.routes.ts`)
  - GET `/invoices` (list with filters, pagination, sorting)
  - POST `/invoices` (create draft)
  - GET `/invoices/:id`
  - PATCH `/invoices/:id` (update draft)
  - POST `/invoices/:id/publish`
  - POST `/invoices/:id/duplicate`
  - POST `/invoices/:id/archive`
  - POST `/invoices/:id/unarchive`
  - DELETE `/invoices/:id` (soft delete to trash)
  - GET `/trash/invoices`
  - POST `/trash/invoices/:id/restore`
  - DELETE `/trash/invoices/:id` (permanent delete)
  - GET `/invoices/:id/pdf`

### 4.4 Dashboard Summary
- [ ] Dashboard service (`src/modules/dashboard/dashboard.service.ts`)
- [ ] Dashboard routes (`GET /dashboard/summary`)

---

## Phase 5: Signatures & Assets (Week 4)

### 5.1 Signature Module
- [ ] Signature model (`src/modules/signatures/signature.model.ts`)
- [ ] Signature schema (typed, drawn, uploaded)
- [ ] Signature service - asset handling, validation, private storage
- [ ] Signature controller/routes

### 5.2 Upload Module
- [ ] Upload service (`src/services/upload.service.ts`) / storage service
- [ ] File validation (type, size, dimensions)
- [ ] Logo upload for business
- [ ] Signature image upload
- [ ] Private S3-compatible storage integration

### 5.3 Asset Model
- [ ] Asset model for tracking uploaded files

---

## Phase 6: PDF Generation (Week 4-5)

### 6.1 PDF Service
- [ ] PDF service (`src/services/pdf.service.ts`)
- [ ] Renderer evaluation: headless Chromium/Playwright vs dedicated PDF renderer
- [ ] Template-to-PDF rendering pipeline
- [ ] Font embedding/licensing verification
- [ ] Multi-page support, A4/US Letter
- [ ] Unicode/currency glyph support

### 6.2 PDF Routes
- [ ] GET `/invoices/:id/pdf` - authenticated download
- [ ] Rate limiting on PDF generation
- [ ] Proper Content-Type and Content-Disposition headers

---

## Phase 7: Subscriptions, Usage & Billing (Week 5)

### 7.1 Subscription Module
- [ ] Subscription model (`src/modules/subscriptions/subscription.model.ts`)
- [ ] Plan configuration (free/pro) - centralized
- [ ] Subscription service/controller/routes

### 7.2 Usage Module
- [ ] UsageEvent model (`src/modules/usage/usage.model.ts`)
- [ ] Usage service - atomic quota tracking, idempotency keys
- [ ] Usage routes (`GET /billing/usage`)

### 7.3 Billing Integration (Disabled until provider selected)
- [ ] Billing service placeholder
- [ ] Webhook handler structure (signature verification)
- [ ] Checkout/portal routes (disabled via `BILLING_ENABLED=false`)

---

## Phase 8: Scheduled Jobs & Cleanup (Week 5)

### 8.1 Trash Cleanup Job
- [ ] Trash cleanup job (`src/jobs/trashCleanup.job.ts`)
- [ ] node-cron scheduler
- [ ] Idempotent coordinated cleanup (records + unreferenced PDFs/assets)
- [ ] Retention compliance (30-day recovery, legal retention)

### 8.2 Audit Logs
- [ ] AuditLog model
- [ ] Audit logging for sensitive operations

---

## Phase 9: Contact & Supporting Features (Week 5)

### 9.1 Contact Module
- [ ] Contact form validation
- [ ] Contact service (spam protection, rate limiting, secure delivery)
- [ ] Contact routes (`POST /contact`)

### 9.2 Health & Readiness
- [ ] GET `/health` (liveness)
- [ ] GET `/ready` (readiness - DB connectivity)

---

## Phase 10: Testing, Documentation & Security Hardening (Week 5-6)

### 10.1 Testing
- [ ] Unit tests: calculations, currency, quotas, validation, tokens, trash expiry
- [ ] Integration tests: auth flows, invoice CRUD, publication, quota, trash/recovery
- [ ] Postman collection with full test suite
- [ ] Test scripts in CI

### 10.2 API Documentation
- [ ] OpenAPI/Swagger documentation
- [ ] Complete endpoint documentation per PRD Section 24
- [ ] Postman collection with examples

### 10.3 Security Hardening
- [ ] Security checklist review (PRD Section 26 + Blueprint Section 6)
- [ ] Dependency audit (`npm audit`)
- [ ] Secrets scanning
- [ ] Rate limit tuning
- [ ] CORS/Helmet/cookie configuration verification

### 10.4 Deployment Preparation
- [ ] Production environment variables
- [ ] Docker configuration (optional)
- [ ] Render/Railway deployment configs
- [ ] MongoDB Atlas setup guide
- [ ] Backup/restore testing

---

## Dependency Verification Checklist (Pre-Install)

Before adding any package to `package.json`, verify:
- [ ] `npm show <package> version` - latest stable version
- [ ] `npm view <package> time.modified` - freshness
- [ ] Web search: `"<package> npm security advisory"` / `"<package> CVE"`
- [ ] Node.js Active LTS version compatibility
- [ ] No unpatched high/critical CVEs on latest

Key packages to verify:
- express
- mongoose
- zod
- jsonwebtoken
- bcryptjs
- helmet
- cors
- express-rate-limit
- express-mongo-sanitize
- winston
- nodemailer
- node-cron
- @sentry/node
- typescript
- jest
- ts-jest
- supertest

---

## Unresolved Decisions (Require Owner Approval)

1. **Billing Provider**: Stripe vs Razorpay vs other - affects subscription implementation
2. **File Storage Provider**: AWS S3, Cloudflare R2, MinIO, or other S3-compatible
3. **PDF Renderer**: Playwright/Chromium vs pdfkit vs @react-pdf/renderer vs puppeteer
4. **Email Provider**: Resend, SendGrid, Nodemailer SMTP, Postmark
5. **Monitoring**: Sentry DSN, uptime monitoring
6. **Domain/Trademark**: invoiceside.com ownership verification
7. **Exact Pro Plan Entitlements**: Final feature matrix approval
8. **Billing interval** — $6 price confirmed. The billing interval remains pending. Monthly billing and annual availability are proposals.
9. **Legal/Tax Compliance**: Jurisdiction-specific invoice retention requirements
10. **Google OAuth**: Enable/disable timeline

---

## Milestone Tracker

| Milestone | Target | Status |
|-----------|--------|--------|
| Foundation & Repository Setup | Week 1 | ⬜ Not Started |
| Authentication & User Management | Week 1-2 | ⬜ Not Started |
| Business Profile & Clients | Week 2 | ⬜ Not Started |
| Templates, Counters, Currencies | Week 2-3 | ⬜ Not Started |
| Invoice Core Management | Week 3-4 | ⬜ Not Started |
| Signatures & Assets | Week 4 | ⬜ Not Started |
| PDF Generation | Week 4-5 | ⬜ Not Started |
| Subscriptions & Billing | Week 5 | ⬜ Not Started |
| Scheduled Jobs & Cleanup | Week 5 | ⬜ Not Started |
| Testing, Docs & Security | Week 5-6 | ⬜ Not Started |
| **Backend Complete** | **Week 6** | ⬜ Not Started |