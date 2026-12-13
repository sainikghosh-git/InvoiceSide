# InvoiceSide — Final Product Requirements Document & Master Development Prompt

Version: 1.0 | Product: InvoiceSide | Product type: Business invoicing and document management SaaS | Business model: Freemium | Target market: Global | Development approach: Modular, security-first, production-oriented full-stack application | Status: Initial development specification consolidated for handoff

Tagline (suggested): Create. Send. Sign.

## READ FIRST — instructions to the AI coding agent

You are the lead full-stack engineer, software architect, UI/UX designer and application security engineer for InvoiceSide, an actual commercial SaaS, not a hackathon demo. This single text file consolidates the previous InvoiceSide PRD, master development prompt, implementation workflow, project owner's requirements and the original Full-Stack Project Blueprint & Prompt Sheet v2.2. The original blueprint is reproduced verbatim in Appendix A. Read the whole file before coding. The InvoiceSide-specific PRD and explicitly confirmed owner requirements take precedence over generic blueprint examples (especially Vite, Google OAuth, generic domain add-ons and old API/library examples). Do not silently change requirements or promote proposed decisions to confirmed ones. Document pending decisions; use configurable settings and ask for approval when necessary. Do not implement unapproved future integrations or advertise them as live.

Inspect the existing repository and the original approved logo and website design reference if supplied. Do not assume the files exist merely because their names are listed. First prepare a complete implementation plan, repository structure, phased development checklist, dependency/integration requirements, unresolved decisions and security considerations. Save docs/IMPLEMENTATION_PLAN.md and docs/PROGRESS.md; begin Phase 1 (foundation, repository setup, shared configurations, design system). Work module by module; test and review each phase, update progress, avoid rebuilding verified functionality, keep token usage efficient. The full original blueprint is reference material, not an instruction to build unrelated products or install every listed package.

## 1. Product overview

Vision: InvoiceSide helps freelancers, entrepreneurs, agencies, consultants, small businesses, independent contractors and international service providers create, customize, manage and download professional invoices. Make business paperwork fast, intuitive, affordable and secure. Eventually support creating/sending proposals, signatures and additional business workflows in a unified dashboard without rebuilding the platform. Invoice generation is the first priority, not full accounting or ERP.

Problem: existing products can be expensive, unnecessarily complex, outdated or restrictive; users rely on spreadsheets, Word and manually edited PDFs. Solve this through professional templates, live customization, international currencies, deterministic tax/financial calculations, secure cloud storage, automatic numbering, 30-day recovery, PDF exports and responsive accessibility.

USP: Professional business invoices without the complexity or cost of traditional accounting software. Compete on ease of use, affordability, design and quality. Freelancers need fast creation; SMBs organization; agencies consistent branding; consultants service invoices/proposals; entrepreneurs affordable workflows; contractors signatures; international users multiple currencies across separate invoices.

## 2. Brand identity and design system

Confirmed brand name: InvoiceSide. Display logo: INVOICESIDE. Suggested tagline: Create. Send. Sign. (earlier alternate brand tagline: Your business, on the right side.) Brand personality: professional, confident, modern, trustworthy. Premium SaaS meets bold editorial typography. Use the supplied DORIO website reference: high contrast, electric cobalt/deep navy and black, clean white sections, acid lime CTAs, oversized condensed marketing headings, deliberate grids, smooth motion. Adapt to invoicing rather than copying the agency site, portraits or fictitious statistics.

Official logo direction: use the last approved standalone generated InvoiceSide logo, NOT the older MyInvoicers, Invoicapture or wordmark-only alternatives. The approved design features a left-hand blue folded invoice document, three white document lines, pale folded corner, angled white accent and a bold horizontal INVOICE (white) SIDE (electric blue) wordmark. No added tagline on the logo itself. Keep proportions, geometry and lettering consistent. Do not regenerate or arbitrarily recolor. The actual image must be supplied to the agent separately: original filename a_clean_high_contrast_logo_on_a_solid_black_backg.png; intended project path assets/logo.png. Design reference: image(20261211-180555).png, intended path assets/design-reference.png. Use the approved PNG initially; production needs a clean transparent version, equivalent light-background version, standalone icon/favicon and verified vector asset. Do not claim these derivatives already exist. Text file cannot embed the original visual assets. Use actual images when available; do not substitute the illustrative SVG mockup from the earlier chat as the final logo. Brand domain/trademark remain unverified.

Palette (previously specified): primary cobalt #0734DB; electric blue #1260F8; accent lime #DDF747; primary black #08090D; pure white #FFFFFF; light surface #F5F6F8; dark surface #14161C; muted text #737780; deep navy #060D3D. Lime is a strategic CTA accent, not a replacement for the approved blue logo.

Design tokens:
```css
:root {
  --brand-primary: #0734DB;
  --brand-blue: #1260F8;
  --brand-accent: #DDF747;
  --brand-black: #08090D;
  --brand-white: #FFFFFF;
  --background: #FFFFFF;
  --foreground: #08090D;
  --surface: #F5F6F8;
  --border: #E4E7EC;
  --muted: #737780;
  --success: #16A34A;
  --warning: #D97706;
  --danger: #DC2626;
  --info: #2563EB;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
}
.dark {
  --background: #08090D;
  --foreground: #FFFFFF;
  --surface: #14161C;
  --border: #292C35;
  --muted: #A1A1AA;
}
```
Typography recommendations: Barlow Condensed or Oswald for marketing headlines, Barlow Condensed Bold for hero, Inter for dashboard/body, Inter tabular figures for money, user-selectable invoice fonts, licensed handwriting fonts for signatures. Use professional spacing, grid alignment, purposeful animations, consistent Lucide icons, desktop/tablet/mobile responsiveness, skeletons, meaningful empty states, keyboard navigation, reduced-motion support, clear error/success feedback. Avoid generic AI slop, excessive gradients, glassmorphism, glowing cards, unnecessary animation, decorative icons, oversized dashboard headings, clutter and fabricated metrics/testimonials. Marketing can be expressive; dashboard must be productivity-first. Use lime on sufficiently contrasting backgrounds, not low-contrast lime text on white.

## 3. Product scope and priorities

P0 MVP: landing/home, About, Contact, Privacy Policy, Pricing, email registration/login, email verification, password recovery, dashboard, create invoices, templates, customization, all supported international currencies, numbering, tax calculations, signature editor, PDF export, draft/published/archived states and 30-day recoverable trash.
P1 important supporting features: business profile and basic client management (proposed MVP); subscription system for paid launch; invoice email delivery (paid launch or earlier, proposed). P2 future: proposal generation, Google authentication if needed, recipient electronic signing, recurring invoices, payment integrations. P3 long-term: team workspaces. Priorities are the previous PRD's proposed rollout, not permission to discard the owner's future proposal/signature vision. No broken future routes, fake backend or placeholder interactions in production.

## 4. Business model and pricing

Confirmed two-tier freemium: Free Forever ($0), paid plan $6 (owner selected $6 instead of $5–6). Previous PRD proposes $6/month as the billing interval; interval and exact entitlements remain pending. Name: InvoiceSide Pro. No annual plan initially (proposal). No credit card required for free signup. Pricing page has two cards with title, feature comparison, CTAs and FAQs. Do not advertise unimplemented features, fake discounts or fake urgency.

Proposed entitlement matrix (configurable; not final until approved):
| Feature | Free Forever | Pro — $6/month |
|---|---|---|
| Published invoices per month | 5 | Unlimited under fair use |
| Drafts | Unlimited subject to storage limits | Included |
| Templates | 3 standard | All premium templates |
| PDF downloads | Included | Included |
| Currencies and tax calculations | All supported | All supported |
| Business logo upload | Included | Included |
| Font/color customization | Basic | Advanced |
| Typed/drawn/uploaded/pasted signatures | Included | Included |
| InvoiceSide document branding | Included, subtle | Removable |
| Automatic numbering | Included | Included |
| Archive and 30-day trash recovery | Included | Included |
| Saved customization/business presets | Limited | Included |
| Client management/organization | Basic | Advanced |
| Support | Standard | Priority |

New accounts start free. Backend authoritative plan checks. Drafts consume no published allowance; first publication consumes one; repeat downloads, restores and idempotent retries consume no additional allowance. Deletion never restores quota. Use atomic usage enforcement. Expiry/downgrade preserves access to existing data, published appearance and downloads; never auto-delete customer data. Upgrade prompts contextual and non-intrusive. Payment provider not selected; verify jurisdiction eligibility and subscription support. Keep billing feature disabled until implemented/tested; no fake checkout. Store price and limits in centralized backend plan configuration rather than scattering hardcoded values.

## 5. Website architecture and sitemap

Public routes: / (Home), /about, /pricing, /contact, /privacy, /terms, /login, /signup, /forgot-password, /reset-password, /verify-email.
Protected routes: /dashboard, /dashboard/invoices, /dashboard/invoices/new, /dashboard/invoices/[id], /dashboard/invoices/[id]/edit, /dashboard/drafts, /dashboard/published, /dashboard/archived, /dashboard/trash, /dashboard/templates, /dashboard/clients, /dashboard/settings, /dashboard/settings/business, /dashboard/settings/billing, /dashboard/settings/security.
Future routes only when implemented: /dashboard/proposals, /dashboard/proposals/new, /dashboard/signatures, /dashboard/recurring, /dashboard/payments, /dashboard/analytics, /dashboard/team, /dashboard/integrations.

## 6. Public website requirements

Home header: approved logo, Home, Features, About, Pricing, Contact, Log In, Get Started Free; compact desktop navigation and accessible mobile menu. Hero follows DORIO reference using blue/black treatment, white bold editorial headline, lime primary CTA and realistic product preview. Example copy: BUSINESS INVOICING, SIMPLIFIED; Professional invoices. Effortless business.; Create, customize and manage beautiful invoices in minutes. Focus on your business, not paperwork.; Create your first invoice; INVOICE SMARTER. Example product preview: INV-0001, Studio North, design services, $1,250.00 — sample only, never represented as real customer activity. Home sections: hero/CTA, interactive product demonstration, key features (custom templates, global currencies, smart signatures), how it works, invoice template showcase, benefits, pricing, FAQs, final CTA, footer. No fabricated reviews, customer logos, awards, revenue, user counts or other social proof.

About: mission, problem, philosophy, audience, contact/signup CTA. Suggested headline: Business paperwork should never slow down business.
Contact: name, email, subject, message; validate client/server, spam protection, rate limit, confirmation, secure delivery to support, no exposed credentials.
Privacy: accurate personal/business/client data collection, signatures/logos, authentication/cookies, payment processing, storage, retention, 30-day trash, account deletion/export, subprocessors and privacy contact. Terms and privacy must reflect actual implementation and receive appropriate legal review. No blanket compliance claims.
Pricing: clear title, two pricing cards, comparison, FAQs, CTAs.
Footer: logo, short description, product/company navigation, pricing/contact/privacy/terms and copyright.

## 7. Authentication and user management

Initial email-only authentication; previous PRD proposes email/password with verification, not Google, until owner decides. Signup: name, unique valid email, password (proposed minimum 12 characters; allow passphrases, paste and password managers), confirmation, acceptance of terms/privacy. Verify email link, optional business onboarding, free dashboard, first invoice. Features: register/login/logout, email verification/resend, forgot/reset password, persistent sessions, refresh rotation, revocation/replay detection, account deletion, view/revoke sessions, login attempt protection. Do not display Google option until implemented.

Access JWT lifetime 15 minutes, sent via Authorization: Bearer; memory only, never localStorage/sessionStorage. Refresh token lifetime 7 days, cryptographically random, HttpOnly Secure SameSite=Strict cookie in production (configure same-origin/same-site routing). Store cryptographic digest server-side; rotate and detect reuse, revoke sessions on compromise, logout clears cookie and server record. Use single-use expiring verification/reset tokens, generic responses, account/IP rate limits. Backend must authenticate/authorize every private request independently. Protect cookie-authenticated state-changing operations from CSRF via origin validation and appropriate protections. Do not pass access tokens in URLs. Optional future Google OAuth must be implemented securely when approved; generic blueprint examples are not mandatory if inconsistent with the PRD.

## 8. Dashboard requirements

Productivity-focused app shell: dark sidebar, light main content with dark mode support; primary cobalt Create Invoice action; lime Upgrade to Pro. Sidebar: Overview, All Invoices, Drafts, Published, Archived, Templates, Clients, Trash, Settings, Upgrade to Pro. Header: overview title, Create Invoice CTA. Stats: total active invoices, published, drafts, archived, monthly usage and recent invoices. Show actual account data only; empty/loading/error states. Do not aggregate money across currencies into one misleading amount.

Recent invoice table: invoice number, client, created date, due date, total with currency, status, actions. Search/filter by invoice number, client, date range, status, currency. Sort newest/oldest/amount; amount sorting only within a common currency or clearly grouped. Paginate. Actions according to status: view, edit draft, duplicate, download PDF, publish, archive/unarchive, trash, restore, delete forever. Published documents must not be silently overwritten; use controlled revisions or replacement documents as appropriate.

## 9. Invoice lifecycle

Draft: editable, autosave, preview, duplicate, trash; no publication allowance or official number.
Published: validated, finalized, official unique number, one allowance, immutable published snapshot, downloadable, archive/trash where permitted. Publication does not imply email delivery or payment.
Archived: finalized invoice hidden from active list; retains number/snapshot, downloadable, unarchive or trash.
Trash: soft-deleted document excluded from normal queries; recoverable 30 days; retain previous status and assets; permanent deletion only with explicit confirmation and subject to retention restrictions. Restore to previous lifecycle state. Archived documents can be unarchived. Duplicating creates a new draft.

## 10. Trash and recovery

Fields: isDeleted=true, deletedAt, previousStatus (draft/published/archived), purgeAt=deletedAt+30 days. Trash page shows number, client, deletion date, remaining recovery days, amount, Restore and Delete Forever. Confirmation before permanent delete. Warning: invoices in trash can be restored within 30 days; after this period scheduled for permanent deletion subject to applicable retention. Restore keeps original number/state/assets; no quota use. Expired items cannot restore even if physical deletion has not occurred. Idempotent coordinated scheduled cleanup for records and unreferenced PDFs/assets, retry failures safely, respect retention requirements. TTL indexes for appropriate temporary records; do not rely solely on invoice TTL when assets require coordinated cleanup.

## 11. Invoice creator

Flow: Create Invoice → choose template → enter/load business → enter client → add products/services and amounts → choose currency/tax → customize fonts/colors/layout → optional signature → live preview → save draft or publish → download final PDF. Desktop split editor/form and live preview, mobile edit/preview tabs. Top bar back, save status, publish, download where appropriate; preview zoom. Clearly label saving/saved/save failed.

Business fields: business/sender name required, logo optional, email/phone optional, street/city/state/postal code configurable, country required, tax registration where applicable, website optional. Client: name required, company optional, email required only for email delivery, phone optional, billing address/country configurable, tax registration where applicable. Invoice fields: number auto-assigned at publish, title default Invoice, issue date default today, due date configurable, optional purchase order/reference number, currency, notes, terms, payment instructions. Line items: product/service name, description, quantity, unit price, amount, optional discounts and tax configuration, add/remove/reorder. At least one valid line item at publication. Support changing quantity and amount. The data model and calculation engine must be aligned; the previous example schema shows invoice-level tax/discount, so if item-level tax/discount is implemented, explicitly extend and test that model rather than inventing conflicting behavior.

## 12. Financial calculation engine

Tax-exclusive core: line amount = quantity × unit price; subtotal = sum of line amounts; taxable amount = subtotal − eligible discount; tax = taxable amount × rate / 100; total = taxable amount + tax. Example USD: 2 × $500 = $1,000 subtotal, 10% tax = $100, total $1,100. Live preview changes immediately; backend is authoritative. Use decimal-safe arithmetic and appropriate exact representation of currency minor units (do not use floating-point for authoritative totals). Support bounded fractional quantities and documented consistent rounding. Validate inputs server-side, recalculate before publication; never trust client totals. Reject invalid/infinite/negative standard invoice amounts, discounts exceeding eligible amounts. Support zero tax and percentage/fixed discounts. Keep subscription amounts separate. MVP manual tax labels and rates (GST/VAT/Sales Tax); no automatic jurisdiction-specific tax, tax filing or universal compliance claims. Tax rules, rounding, jurisdiction-specific invoice retention and requirements need review before launch.

## 13. International currencies

Support active ISO 4217 currencies across countries, searchable currency code/name/symbol. Examples USD $, INR ₹, EUR €, GBP £, CAD CA$, AUD A$, JPY ¥, AED, SGD S$, CHF; list is illustrative, not exhaustive. One currency per invoice; change only while draft. Currency switch does not convert amounts; warn that numbers remain unchanged. Handle zero-, two- and three-decimal currencies and correct Unicode/locale formatting. Persist code and precision, preserve published currency. Do not mix currencies in totals absent explicit conversion. No live exchange rates in MVP.

## 14. Automatic numbering

Default INV-0001, INV-0002, INV-0003, etc. Independent per-account counter. Future custom prefixes/fiscal year patterns (INV-2027-0001, BUSINESS-0001, CLIENT-0001) proposed. On publish verify owner, validate, check entitlement, atomically increment counter, assign number, persist immutable snapshot and usage event in coordinated MongoDB transaction. Drafts have internal IDs only. Unique per account; no reuse after deletion, restoration preserves number, duplicate creates new draft, concurrent publication cannot duplicate numbers, retries idempotent. Never use document count as next number.

## 15. Templates and customization

Proposed six templates: Classic, Modern, Minimal (first 3 proposed free), Executive, Creative, Editorial (proposed Pro). Shared underlying data model, switching template preserves data. Support business logo, signatures, multiple pages, readable tables, long names/addresses, A4 and US Letter, no clipping, consistent preview and PDF. Fonts suggested: Inter, Arial, Roboto, Montserrat, Lato, Open Sans, Playfair Display, Source Sans 3; verify usage/embedding rights. Primary, secondary, heading and table-header colors; palettes, color picker, hex input, reset. Logo, title, date format, page size, optional-field visibility, supported signature position, notes, payment instructions, footer. Structured template properties, no arbitrary user HTML/scripts.

## 16. Signature system

Three methods: Type (text, licensed handwriting font, size, color, preview); Draw (HTML Canvas or verified library; mouse, touch, pointer events, responsive, clear, undo, high-resolution transparent export, preview); Upload/Paste (PNG/JPEG; type, actual content, dimensions and size checked client/server, proposed max 2 MB). Private owner-scoped storage, no permanent public URLs, remove saved signatures, preserve required published signature snapshots, never log signature content. MVP inserts a user-authorized visual signature, not a certified cryptographic digital signature nor complete legally compliant recipient-signing service. Future recipient signing requires consent, signer verification, integrity, audit trail and legal review.

## 17. PDF generation/download

File naming InvoiceSide-INV-0001.pdf. Include business/logo, client, official number, dates, line items, currency, discount, taxes, total, signature, notes, payment instructions and template styling. Selectable sharp text, Unicode, currency glyphs, proper margins, multiple pages, no clipping or UI chrome, licensed embedded/available fonts, matches live preview. Do not use low-resolution screenshots. Shared document renderer; evaluate controlled server-side headless Chromium/Playwright or dedicated PDF renderer for quality, memory, hosting and security; provider/library not finalized. Owner-only download, rate limits, free export included, subtle non-obstructive branding if approved, published branding state retained, downloads do not change status, authoritative saved data only; optional draft exports clearly marked Draft.

## 18. Business profile and clients

Save business name/logo/address/country/contact/tax ID/default currency and tax/payment instructions/notes/template. Auto-populate future invoices; edits never change previously published snapshots. Basic client records: create/edit/search/select, associated invoices, archive/delete. Published invoice snapshots preserve historical client/business data despite later edits. Proposed supporting MVP features.

## 19. Technology stack

Confirmed: React + Next.js (App Router), Tailwind CSS, Node.js + Express.js, MongoDB, email-based auth first; Google optional later. Owner wording “Express 1.” was interpreted in prior PRD as Express.js, NOT obsolete Express 1.x; confirm if necessary. Proposed supporting stack: strict TypeScript, shadcn/ui, Lucide React, CSS/Motion only where useful, React Hook Form, Zod, TanStack Query, Axios or standardized Fetch, Mongoose, JWT sessions, Argon2id or verified bcrypt, transactional email SMTP/API, private S3-compatible object storage or equivalent, dedicated PDF renderer or controlled Chromium, HTML Canvas, OpenAPI/Postman, unit/integration/E2E tests, Git/GitHub, Vercel frontend, Render/Railway backend, MongoDB Atlas. No stack substitutions (Vite, Firebase, Supabase, etc.) without approval. Verify exact dependency names, current supported Node Active LTS, latest appropriate patched stable versions and advisories via web/npm registry before adding package.json or installing. Cross-check npm show <package-name> version and npm view <package-name> time.modified, use lockfiles, npm ci in CI, npm audit; resolve high/critical issues before launch. No semver pins or package versions verified in this document; exact selection occurs at implementation.

## 20. System architecture

Modular monolith: browser → Next.js React/Tailwind/TypeScript → HTTPS REST Express API → MongoDB, private file storage, email provider; PDF processing and scheduled trash cleanup. Next.js owns rendering/routing/SEO/UI; Express owns validation/auth/authorization, domain services, money, plan checks, publication and ownership; MongoDB durable structured records; storage logos/signatures/PDFs; renderer PDFs; email verification/reset/document delivery; scheduled jobs cleanup. Avoid microservices, Kubernetes, WebSockets or complex distributed systems absent real need. Support scale through indexing, pagination, bounded background jobs and stateless instances.

## 21. Repository structure

```text
invoiceside/
  frontend/
    public/brand/{logo-dark.png,logo-light.png,favicon.png}
    public/fonts/; public/templates/
    src/app/(marketing)/{page.tsx,about/,pricing/,contact/,privacy/,terms/}
    src/app/(auth)/{login/,signup/,forgot-password/,reset-password/,verify-email/}
    src/app/dashboard/{page.tsx,layout.tsx,invoices/,drafts/,published/,archived/,trash/,templates/,clients/,settings/}
    src/app/dashboard/invoices/{page.tsx,new/,[id]/}
    src/app/{layout.tsx,globals.css,error.tsx,loading.tsx,not-found.tsx}
    src/components/{ui/,layout/,marketing/,dashboard/,shared/}
    src/features/{auth/,invoices/,templates/,signatures/,clients/,business/,billing/}
    src/{providers/,hooks/,types/}
    src/lib/{api/,auth/,env.ts,utils.ts}
    .env.example; next.config.ts; components.json; package.json; tsconfig.json
  backend/
    src/{server.ts,app.ts}
    src/config/{env.ts,db.ts,plans.ts}
    src/middleware/{requireAuth.ts,validate.ts,requirePlan.ts,rateLimit.ts,errorHandler.ts}
    src/modules/{auth/,users/,sessions/,businesses/,invoices/,invoiceCounters/,templates/,signatures/,clients/,subscriptions/,usage/,uploads/,dashboard/,contact/}
    src/services/{email.service.ts,pdf.service.ts,storage.service.ts,billing.service.ts}
    src/jobs/trashCleanup.job.ts
    src/utils/{jwt.ts,money.ts,ownershipCheck.ts,encryption.ts}
    src/types/express.d.ts
    tests/; postman/{collection.json,environment.json}
    .env.example; package.json; tsconfig.json
  packages/shared/{schemas/,types/,constants/,calculations/}
  packages/document-renderer/
  docs/{PRD.md,MASTER_PROMPT.md,PROJECT_BLUEPRINT.md,API_DOCUMENTATION.md,BACKEND_PLANNING.md,SECURITY.md,DEPLOYMENT.md,IMPLEMENTATION_PLAN.md,PROGRESS.md}
  assets/{logo.png,design-reference.png}
  .github/workflows/ci.yml
  .gitignore; .cursorignore; package.json; package-lock.json; README.md
```
The single supplied file can be split into docs/PRD.md, MASTER_PROMPT.md and PROJECT_BLUEPRINT.md by the agent for repository use. Each domain module: invoice.model.ts, invoice.routes.ts, invoice.controller.ts, invoice.service.ts, invoice.schema.ts, invoice.types.ts (repeat pattern for domains). Keep reusable components in src/components/ui; separate validation, persistence, controllers and domain logic. No business logic dumped into controllers. Strict TypeScript; avoid any.

## 22. Database architecture

Collections: users, sessions, businesses, clients, invoices, invoiceCounters, invoiceTemplates, signatures, assets, subscriptions, usageEvents, verificationTokens, auditLogs. Owner-scoped data throughout. Prior PRD schema contracts (TypeScript-style, illustrative; use ObjectId and validated snapshot types):
```ts
interface User {
 _id: ObjectId; fullName: string; email: string; passwordHash: string;
 emailVerifiedAt: Date | null;
 accountStatus: 'active' | 'suspended' | 'pending_deletion';
 preferences: { locale: string; timezone: string; theme: 'light' | 'dark' | 'system' };
 createdAt: Date; updatedAt: Date;
}
interface InvoiceItem {
 id: string; name: string; description: string; quantity: string;
 unitPriceMinor: string; amountMinor: string; position: number;
}
interface Invoice {
 _id: ObjectId; userId: ObjectId; invoiceNumber: string | null; sequenceNumber: number | null;
 title: string; status: 'draft' | 'published' | 'archived';
 businessSnapshot: BusinessSnapshot; clientSnapshot: ClientSnapshot; clientId?: ObjectId;
 issueDate: string; dueDate: string | null; currency: string; currencyMinorUnits: number;
 items: InvoiceItem[]; subtotalMinor: string;
 discount: { type: 'percentage' | 'fixed'; value: string; amountMinor: string } | null;
 tax: { name: string; percentage: string; amountMinor: string }; totalMinor: string;
 notes: string; terms: string; paymentInstructions: string;
 templateId: string; templateVersion: number;
 customization: { fontFamily: string; primaryColor: string; secondaryColor: string; headingColor: string; pageSize: 'A4' | 'LETTER' };
 signature: { type: 'typed' | 'drawn' | 'uploaded'; text?: string; fontFamily?: string; assetId?: ObjectId; color?: string } | null;
 publishedSnapshot?: PublishedInvoiceSnapshot; version: number; publishedAt: Date | null;
 isDeleted: boolean; deletedAt: Date | null; purgeAt: Date | null;
 previousStatus: 'draft' | 'published' | 'archived' | null;
 createdAt: Date; updatedAt: Date;
}
interface InvoiceCounter {
 _id: ObjectId; userId: ObjectId; prefix: string; nextSequence: number; createdAt: Date; updatedAt: Date;
}
interface Business {
 _id: ObjectId; userId: ObjectId; businessName: string; email?: string; phone?: string; website?: string; logoAssetId?: ObjectId;
 address: { line1?: string; line2?: string; city?: string; region?: string; postalCode?: string; country: string };
 taxRegistrationNumber?: string; defaultCurrency: string; defaultTaxRate: string;
 paymentInstructions?: string; defaultNotes?: string; defaultTemplateId?: string; createdAt: Date; updatedAt: Date;
}
interface Subscription {
 _id: ObjectId; userId: ObjectId; plan: 'free' | 'pro'; status: 'active' | 'past_due' | 'canceled' | 'expired';
 provider?: string; providerCustomerId?: string; providerSubscriptionId?: string; billingPeriodStart?: Date; billingPeriodEnd?: Date;
 cancelAtPeriodEnd: boolean; createdAt: Date; updatedAt: Date;
}
interface UsageEvent {
 _id: ObjectId; userId: ObjectId; invoiceId: ObjectId; eventType: 'invoice_published'; billingPeriod: string; idempotencyKey: string; createdAt: Date;
}
```
Exact monetary integer strings avoid unsafe JS conversion; MongoDB storage exact and bounded. Atomic usage counter or equivalent transactional quota; usage event persisted atomically with publication. Indexes: unique normalized user email; invoices userId+createdAt, userId+isDeleted+status, partial unique userId+assigned invoiceNumber, purgeAt; unique userId counters; client userId+name; sessions token digest+expiry; usage unique idempotency key and userId+billingPeriod; subscription unique userId; verification expiry. Define actual client/session/asset/template/audit schemas in implementation; enforce owner scope, indexes, immutable snapshots and data retention. The earlier interfaces are examples, not complete generated Mongoose models.

## 23. Backend architecture

Versioned REST /api/v1. Middleware sequence: request ID/monitoring context → security headers → CORS/origin validation → request size limits/body parsing → rate limits → authentication → request validation → ownership/plan enforcement → controller → domain service → database/external services → standardized response/error handler. Verify Express compatibility of middleware from original blueprint. Billing webhook may require raw body before JSON parser. Health/readiness endpoints outside heavy/auth/strict rate limits. Modules: auth (register/login/recovery), users (profile/export/deletion), sessions (rotation/revocation), invoices (CRUD/publication/lifecycle), counters (atomic sequence), templates (definitions/access), signatures (assets), clients, businesses, subscriptions (billing status), usage (quota), uploads, dashboard (scoped stats), contact.

## 24. REST API documentation

All below relative to /api/v1 except health/readiness. Every endpoint must be fully documented with method/path, purpose, auth/role, headers, params/query/body, response schema, all error cases, business rules, use cases, Postman examples and tests. Tables are endpoint inventory; implementation must deliver complete API docs/OpenAPI and collection.

Auth: POST /auth/register, /auth/login, /auth/refresh, /auth/logout, /auth/verify-email, /auth/resend-verification, /auth/forgot-password, /auth/reset-password.
Users: GET /users/me; PATCH /users/me; GET /users/me/export; DELETE /users/me; GET /users/me/sessions; DELETE /users/me/sessions/:id.
Invoices: GET /invoices; POST /invoices (draft); GET /invoices/:id; PATCH /invoices/:id (draft); POST /invoices/:id/publish; POST /invoices/:id/duplicate; POST /invoices/:id/archive; POST /invoices/:id/unarchive; GET /invoices/:id/pdf; DELETE /invoices/:id (trash); GET /trash/invoices; POST /trash/invoices/:id/restore; DELETE /trash/invoices/:id (permanent where permitted).
Templates: GET /templates; GET /templates/:id.
Signatures: GET /signatures; POST /signatures; GET /signatures/:id; DELETE /signatures/:id.
Clients: GET /clients; POST /clients; GET /clients/:id; PATCH /clients/:id; DELETE /clients/:id.
Business: GET /business; PATCH /business.
Billing: GET /plans; GET /billing/subscription; GET /billing/usage; POST /billing/checkout; POST /billing/portal; POST /billing/webhook (verify provider signature; disabled until configured).
Supporting: GET /dashboard/summary; GET /currencies; POST /uploads; POST /contact; GET /health; GET /ready.

Standard JSON success: {"success":true,"data":{"id":"invoice-id","status":"draft"}}. Error: {"success":false,"error":{"code":"VALIDATION_ERROR","message":"Invoice validation failed.","fields":{"items":["At least one valid item is required."]}}}. Pagination: {"success":true,"data":[],"pagination":{"total":100,"page":1,"limit":20,"totalPages":5}}. Binary PDF responses use appropriate content type and attachment headers, not JSON success envelope.

Error codes: 400 VALIDATION_ERROR, INVALID_REQUEST; 401 UNAUTHORIZED, TOKEN_EXPIRED, REFRESH_TOKEN_INVALID; 403 EMAIL_NOT_VERIFIED, PLAN_LIMIT_REACHED, FEATURE_NOT_AVAILABLE; 404 NOT_FOUND; 409 CONFLICT, INVOICE_ALREADY_PUBLISHED, VERSION_CONFLICT; 410 TRASH_RECOVERY_EXPIRED; 413 FILE_TOO_LARGE; 415 UNSUPPORTED_FILE_TYPE; 429 RATE_LIMIT_EXCEEDED; 500 INTERNAL_ERROR; 503 SERVICE_UNAVAILABLE. Use original generic blueprint codes where appropriate without exposing private resources.

Detailed example POST /api/v1/invoices: authenticated account owner; Authorization: Bearer <accessToken>; Content-Type: application/json; Idempotency-Key: <unique-request-id>. Request:
```json
{"title":"Invoice","currency":"USD","templateId":"classic","issueDate":"2026-12-12","clientSnapshot":{"name":"Studio North"},"items":[{"name":"Design services","quantity":"2","unitPriceMinor":"50000"}],"tax":{"name":"Tax","percentage":"10"}}
```
201 response:
```json
{"success":true,"data":{"id":"example-invoice-id","invoiceNumber":null,"status":"draft","currency":"USD","subtotalMinor":"100000","taxMinor":"10000","totalMinor":"110000","version":1}}
```
Owner derived from auth; reject arbitrary owner ID; server computes totals; draft no official number; repeated idempotency key must not create duplicates. Document all routes to equivalent level as implementation deliverable.

## 25. Environment variables

Backend .env.example (dummy/placeholders only; no real secrets):
```env
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:3000
API_BASE_URL=http://localhost:5000
MONGODB_URI=mongodb://localhost:27017/invoiceside
JWT_ACCESS_SECRET=replace_with_secure_secret
JWT_ACCESS_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
COOKIE_SECURE=false
COOKIE_SAME_SITE=strict
CORS_ORIGINS=http://localhost:3000
ENCRYPTION_KEY=replace_with_random_64_char_hex
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=
SUPPORT_EMAIL=
STORAGE_ENDPOINT=
STORAGE_REGION=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
TRASH_RETENTION_DAYS=30
FREE_MONTHLY_INVOICE_LIMIT=5
PRO_MONTHLY_PRICE_MINOR=600
SUBSCRIPTION_CURRENCY=USD
BILLING_ENABLED=false
BILLING_PROVIDER=
BILLING_API_KEY=
BILLING_WEBHOOK_SECRET=
BILLING_PRO_PRICE_ID=
SENTRY_DSN=
LOG_LEVEL=info
GOOGLE_AUTH_ENABLED=false
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=
```
Frontend .env.example:
```env
NEXT_PUBLIC_APP_NAME=InvoiceSide
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
NEXT_PUBLIC_BILLING_ENABLED=false
```
No secrets in NEXT_PUBLIC_*; validate config with Zod, fail safely on invalid required config, secure production cookies, disable unconfigured optional integrations, separate dev/staging/prod, never commit real env files. The free limit and billing price settings reflect prior proposal, not final entitlement approval. Local transaction testing requires MongoDB deployment supporting transactions; configure appropriately during implementation.

## 26. Backend security requirements

Auth: secure password hashing, verified email, short-lived access, secure HttpOnly refresh cookie, rotation/revocation/replay detection, single-use expiring verification/reset tokens, generic anti-enumeration messages, account/IP rate limits. Every private operation filter by authenticated userId (never trust owner from body), active records filter isDeleted=false where appropriate, cross-owner requests generic 404. Example Invoice.findOne({_id: invoiceId,userId: authenticatedUser.id,isDeleted:false}); absent → NotFoundError. HTTPS, Helmet/equivalent, explicit CORS, strict request schemas, NoSQL injection prevention, mass assignment prevention, size limits, route limits, centralized errors, CSRF/origin checks, server entitlement, idempotency. Validate raw upload contents/type/size/dimensions; random storage keys; re-encode raster and strip metadata; reject unsupported/executable and unsafe SVG; private storage; authorize retrieval. Renderer: no user scripts/unrestricted HTML, restrict network and local file access, SSRF prevention, trusted templates/assets, time/memory caps. Never log passwords/tokens/credentials/raw invoices/signatures/full client info/private signed URLs; redact logs and monitoring, request IDs. Restricted DB account/network, secrets management, backups and restore testing, dependency monitoring, environment separation and secure deployment. Retain generic blueprint security checklist where relevant, but do not blindly copy outdated package-specific examples. Legal, formal security and compliance reviews not replaced by this document.

## 27. Frontend architecture

Next.js App Router; Server Components for public/static content, Client Components for editor, canvas, colors, preview, interactive auth. Do not copy Vite import.meta.env or React Router. State: AuthProvider, TanStack Query server data, React Hook Form and shared Zod schemas, derived preview, theme provider, React local state; Zustand only if justified, no unnecessary Redux. Debounced draft autosave proposed 1–2 seconds; Saving/Saved/Save Failed; retry recoverable errors; prevent silent navigation loss, version check conflicts/multi-tab editing. API attaches access token, single-flight refresh separate refresh client, avoid loops, normalize errors, clear sensitive query caches at logout, timeouts, avoid retrying non-idempotent writes blindly. Every async screen loading/empty/error/success; never show fictional data as real.

## 28. Frontend security checklist

- [ ] No tokens in localStorage/sessionStorage; no secrets in bundles.
- [ ] Auth provider, protected routes, independent server authorization.
- [ ] User input rendered as text; no unsafe HTML; validate URLs.
- [ ] File validation client/server; forms consistently validated.
- [ ] Error boundaries, expiry handling, logout clears caches.
- [ ] Accessible forms/navigation and reduced motion.
- [ ] No sensitive analytics; Next.js security headers; dependency audits in CI.

## 29. Non-functional requirements

Proposed targets, not measured: marketing LCP ≤2.5 s p75, CLS ≤0.1, INP ≤200 ms p75; dashboard API p95 under 500 ms at expected launch load; live calculation visually immediate; typical PDF p95 under 5 s; autosave 1–2 s; availability objective 99.9% monthly after stabilization. WCAG 2.2 AA principles: keyboard controls, focus, contrast, screen reader labels, accessible errors/dialogs, semantic HTML, reduced motion, touch targets. Current major Chrome/Safari/Firefox/Edge incl mobile Chrome/Safari. Scale via indexes, pagination, stateless API, bounded processing and private storage. Introduce queues/cache only when justified.

## 30. SEO and marketing

Unique titles/meta descriptions/canonical/Open Graph/sitemap/robots, semantic headings, optimized images, fast public pages, accurate structured data. Private dashboard, auth flows and documents not indexed; enforce real authorization independent of robots. Suggested title: InvoiceSide — Free Online Invoice Generator. Description: Create, customize and download professional invoices with InvoiceSide. Free invoice templates, international currencies, tax calculations and signature tools. Future useful distinct landing pages: /free-invoice-generator, /freelancer-invoice-generator, /business-invoice-generator, /consultant-invoice-template, /service-invoice-template, /invoice-templates. No mass-generated thin pages or fictitious marketing claims.

## 31. Testing strategy

Unit: decimal calculations, currency precision/rounding, discounts, tax, number generation, quotas, validation, token expiry and trash expiration. Integration: register, duplicate email safe error, valid login/session, invalid login 401, create/update draft, other user's invoice 404, valid publish unique number, invalid publish validation, free limit enforced, concurrent publish no duplicate number or quota overshoot, retry no duplicate usage, trash, restore within 30 days, reject expired restore, reject invalid file, deny cross-account PDF, preserve published snapshots after client change, preserve data on downgrade. E2E: signup/verification/login, business setup, create/template/customize, signature, publish, download, archive, restore, upgrade (when enabled), logout. PDF: A4/Letter, multi-page, currencies/fonts, signature/logo, tax, long addresses, no clipping, saved and exported totals agree. Postman order: register → verify → login → me → save business → create client → draft → update → publish → PDF → archive → unarchive → trash → restore → refresh → logout → verify unauthorized rejection. Original blueprint includes Postman scripts/status tests; adapt correctly to each endpoint, cookie jar and response shape.

## 32. Git, CI/CD and AI workflow

.gitignore: node_modules/, .env, .env.*, !.env.example, *.pem, *.key, *.p12, *.pfx, .next/, out/, dist/, build/, coverage/, *.tsbuildinfo, *.log, .DS_Store, Thumbs.db. Include other sensitive patterns from Appendix A. .cursorignore or equivalent excludes secrets/private customer data/build/dependencies. Commit source, lockfiles, placeholder env, docs and Postman templates. PR CI: npm ci → lint → typecheck → unit → integration → audit → production build. Optional secret scanning and dependency alerts. Review AI changes like a junior developer PR; never paste secrets. Read PRD before architectural changes; no stack replacement, invented credentials, fake integrations, silent omissions, disconnected mockups, dead buttons or placebo settings. Strict TS, reusable components, secure defaults, test modules and keep progress. Avoid unnecessary abstractions and repeated code, work in phases token-efficiently.

## 33. Deployment architecture

Proposed: Next.js Vercel; Express Render/Railway; Atlas database; private S3-compatible storage; transactional email provider; PDF worker/service; error/uptime monitoring. Separate dev/staging/prod DB, secrets and storage. Proposed domains invoiceside.com, app.invoiceside.com, api.invoiceside.com, subject to ownership; alternatively same-origin API proxy for cookies. GET /health liveness, GET /ready dependency readiness; no sensitive config and exclude heavy rate limits. Verify production HTTPS, cookie attributes, CORS, secret isolation, backups, restore tests.

## 34. Product analytics and success metrics

Primary metric: unique accounts successfully publishing invoices monthly. Secondary: visitor-to-signup, email verification, signup-to-first-invoice, time-to-first-publish, monthly active creators, published invoices/user, free-to-Pro, MRR, churn, PDF failure, invoice creation error rate. Events: landing_page_viewed, signup_started, signup_completed, email_verified, onboarding_completed, invoice_created, template_selected, invoice_published, invoice_pdf_downloaded, invoice_archived, invoice_restored, upgrade_clicked, subscription_started, subscription_canceled. No raw invoice content, client names, signatures or private financial data in analytics.

## 35. Development roadmap

1. Foundation: repository, Next.js/Express/MongoDB, shared schemas/configs, design tokens.
2. Marketing and auth: public pages, signup/login, verification, recovery, protected routes.
3. Dashboard/data: business/client profiles, CRUD, filtering and dashboard.
4. Core editor: templates, preview, currencies, taxes, financial logic and customization.
5. Document generation: signatures, publication, atomic numbering and PDF.
6. Lifecycle/billing: archive, trash/recovery, usage and subscription integration.
7. Production readiness: tests, security, accessibility, monitoring, backups, deployment.
8. Expansion: proposals, recipient signing, recurring invoices, payments.

Build vertical working features, not disconnected frontend/backend shells. MVP release when verified signup/login → create/customize/sign → publish → PDF → organize/trash/restore works reliably. Paid launch only after verified billing and entitlements. No claim of completion before tests. Earlier follow-up suggested phases foundation, frontend, backend, auth, core functionality, integration, monetization and production readiness; this is a high-level alternate breakdown of the same work, not a requirement to build all frontend before backend. Use the dependency-aware roadmap above for the implementation plan.

## 36. Future expansion

Proposals: professional templates with client, scope, price, terms, deliverables, acceptance; PDF, email, recipient links, acceptance, conversion to invoice, version history. Advanced electronic signing: verified recipient identity, explicit consent, timestamps/audit, immutable versions, integrity, placement, signing status, legal review. Other future capabilities: recurring invoices, payment status/links/reminders, credit notes, multiple business profiles, saved product/service catalog, expenses, advanced analytics, custom branding, team collaboration, accounting integrations and additional document types. Design extension points without prematurely building them.

## 37. Acceptance criteria / definition of done

- [ ] Approved logo and colors.
- [ ] All public pages complete; responsive desktop/mobile.
- [ ] Email registration/verification/login, reset and sessions working.
- [ ] Real account dashboard, draft creation/autosave.
- [ ] Templates, fonts/colors, international currencies and exact backend financial totals.
- [ ] Typed/drawn/uploaded/pasted signature tools.
- [ ] Concurrency-safe numbering and immutable published snapshots.
- [ ] Professional multi-page PDF download.
- [ ] Draft/published/archived lifecycle, 30-day trash/recovery/cleanup.
- [ ] Account data isolation and free quota enforcement.
- [ ] Pro billing verified before paid launch.
- [ ] Security review and dependency audit completed.
- [ ] Privacy/terms reflect actual implementation.
- [ ] Monitoring/backups configured and restore tested.
- [ ] Full API docs/Postman collection.
- [ ] Critical automated user journeys pass.

## 38. Master full-stack development prompt

You are acting as a senior full-stack software engineer, SaaS product architect, UI/UX designer and application security engineer. Build InvoiceSide, a professional, production-oriented invoice generation and business document SaaS. Treat this PRD as primary source of truth. Brand InvoiceSide; suggested tagline Create. Send. Sign. Serve freelancers, small businesses, entrepreneurs and agencies; support future proposals, electronic signatures and other workflows. Mandatory React, Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui, Lucide React, Node.js, Express.js, MongoDB, Mongoose, Zod, email authentication, secure PDF generation and HTML Canvas signature editor (supporting libraries were previously recommended, not separately owner-confirmed). Do not replace Next.js with Vite or MongoDB with Supabase/Firebase. No Google OAuth in MVP; keep extensible.

Use actual approved blue folded invoice icon with white lines, angled white accent and bold white/blue INVOICESIDE wordmark. Palette #0734DB, #1260F8, #DDF747, #08090D, #FFFFFF, #F5F6F8, #14161C; use DORIO reference for bold editorial marketing, strong contrast, professional composition, controlled blue treatments. Dashboard clean, practical and productivity-oriented. No generic AI designs, excessive gradients/glassmorphism, clutter, fake testimonials/metrics or needless motion.

Create modular monorepo frontend/, backend/, packages/shared/, packages/document-renderer/, docs/. Reusable src/components/ui; backend domain model/schema/routes/controller/service. Implement Home, About, Contact, Privacy, Terms, Pricing, Login, Signup, Forgot/Reset Password and Verification. Landing navigation, hero, demo, benefits, templates, pricing, FAQ, footer. Freemium configurable Free Forever $0, Pro $6 (proposed monthly); proposed 5 published invoices/month free, unlimited under fair use Pro; server checks; billing disabled until supported provider verified.

Dashboard Overview, All Invoices, Drafts, Published, Archived, Templates, Clients, Trash, Settings, subscriptions; real user data, prominent Create Invoice, search/filter/sort/pagination. Editor with real-time preview: business/logo, client, title, dates, multiple items, quantities/unit prices, discounts, tax names/rates, international currencies, notes/terms/payment instructions, templates, fonts/colors, signatures, autosave, draft/publish/PDF. Backend decimal-safe money; never trust client totals. Signatures: typed with fonts, responsive canvas, uploaded/pasted PNG/JPEG; private; visual signature is not certified digital signing.

Assign official invoice number on publish, INV-0001 onward, atomic per-account counter and MongoDB transaction, no duplicates/reuse, idempotent publication. Draft/published/archived, immutable snapshots, soft-delete trash recovery 30 days subject to retention, original number/status, coordinated idempotent cleanup. PDF selectable text, currencies, logo/signature, A4/US Letter, multi-page, preview consistency, no screenshot exports, trusted renderer/templates/authorized assets.

Email/password with verification/recovery, secure hashing, access JWT/HttpOnly refresh rotation/revocation, memory-only access, Zod body/params/query, CORS, headers, rate/size limits, ownership, uploads, redacted logging and central errors. Never trust supplied owner IDs/subscription states; private data scoped to user. Versioned REST /api/v1, success { success: true, data: ... }, error { success: false, error: { code, message, fields? } }. Document every endpoint with auth, schemas, errors, rules and Postman examples.

Before package.json/install, verify package name, current patched stable release, security advisories and npm registry version; avoid obsolete/vulnerable packages, commit reproducible lockfiles. No invented versions. Inspect repository, make concise plan, implement in phases; real working features, no fake backend, dead buttons or placeholder authentication. Run lint, types, tests, security audits after major phases. Review responsiveness, accessibility, data isolation, calculations, consistency. Token-efficient, reuse code, no unnecessary dependencies. Deliver complete frontend/backend, shared types/schemas, Mongo models/indexes, auth, invoice engine, professional PDF, signature tools, subscription entitlements, env templates, API docs, Postman, tests, CI, deployment guide, README and security docs. Do not claim complete until implemented and tested.

Startup workflow prompt (previously given): Before writing code, read PRD, master prompt and project blueprint (now all in this file) and inspect assets/logo.png and assets/design-reference.png when supplied. PRD primary, blueprint engineering/security, master prompt implementation. If conflict prioritize InvoiceSide requirements and stack. No skipping confirmed requirements. Pending decisions unconfirmed. Prepare complete implementation plan, repository structure, phased checklist, dependencies/integrations, unresolved decisions and security considerations. Save docs/IMPLEMENTATION_PLAN.md and docs/PROGRESS.md; begin Phase 1 foundation. Test and review each phase; update PROGRESS.md continuously.

Resume prompt: Read docs/PROGRESS.md and docs/IMPLEMENTATION_PLAN.md. Review existing implementation and consult relevant sections of docs/PRD.md. Continue from last verified milestone. Do not rebuild completed functionality unnecessarily. Maintain architecture, branding, security and code quality. Test changes and update PROGRESS.md before finishing.

## 39. Pending decisions / assumptions — do not treat as confirmed

Proposed monthly billing interval ($6 price confirmed); five published free invoices/month; three free templates and six initial total; email/password with verification (email-only confirmed; exact flow proposed); shadcn/ui and other supporting libraries; basic business/client MVP; Google optional post-MVP; billing provider, file storage provider, PDF renderer not selected; proposals and recipient e-signing proposed post-MVP; annual plan not initially proposed; domain/trademark not verified. Exact dependencies, hosting costs, provider eligibility, domain ownership, legal tax/retention requirements not verified. Performance targets and usage limits are proposals, not promises. Production-quality transparent/vector versions need preparation. Do not change these decisions without owner approval. Do not confuse signature insertion with legal certification. Prior PRD recommendation: excel at beautiful, accurate, quick invoices, affordable $6 plan, genuinely useful free tier, then expand.

## Appendix B — project owner's original product instructions (retained as text)

Initial product vision: “Myinvoicerswhich is responsible for generating business invoices. We can send proposals and we can put a signature on it. We will be using the platform for multiple use cases. I am actually launching this business”. Earlier name MyInvoicers (capital M and I) was superseded by final InvoiceSide. Owner asked for professional logos (dark/light/two other variants), matching provided theme, invoice-related logo with standalone symbol followed by text, PNG for website use; disliked text-only designs; selected the last standalone blue/white InvoiceSide logo and asked to keep the exact same thing. Earlier name/logo brainstorming and discarded candidates are not current implementation requirements.

Original product specification (line breaks normalized, wording retained):
“Follow the above prompt and structure to prepare a detailed PRD for my invoice generator SaaS. Brand name is InvoiceSide

Tech stack:
- In the frontend we will use React and Next.js.
- For styling we will use Tailwind CSS.
- For the backend we will use Node.js and Express 1.
- For authentication we will add email only first, then Google if needed.
- For the database we will use MongoDB.

There should be pages like:
- Home, which will have a header and hero section
- About
- Contact Us
- Privacy Policy
- PricingInside the pricing table with a title, there will be two things. It will be in freemium format:
  1. Free forever
  2. A $5 to $6 plan

We will decide it later. I'll go with $6.

In the features I will firstly add a dashboard, inside which there will be:
- recent invoice created status: draft, published, or archived
- a trash with recovery of 30 days

We will have login and signup, one, email-based only. Also Google, if needed, I will decide that later. There will be:
- invoice template for selection
- customization, like:
  - invoice font
  - invoice color scheme
  - signature font
  - paste and draw through canvas
  - changing value amount
  - currency supporting all countries
  - tax percentage
  - invoice download button
  - increment the invoice according to the history
- a create button”

Additional owner instructions: “Complete the process. Also provide the PRD in Markdown format in the chat only.” “Also use the color theme that I said and prefer the last logo that you made. Also provide the PRD in Markdown format in chat only.” Latest request supersedes chat-only restriction for delivery: full downloadable plain-text file and copy format in chat, preserve all instructions, original sent text, detailed PRD and prompt, do not change anything independently. This consolidation expresses earlier interactive previews as implementation descriptions, not UI code for the chat. Original uploaded technical blueprint below is preserved byte-for-byte; both submitted copies were identical, so one copy is sufficient.

---

# Appendix A — ORIGINAL FULL-STACK PROJECT BLUEPRINT & PROMPT SHEET v2.2 (VERBATIM)

# Full-Stack Project Blueprint & Prompt Sheet


### MERN + TypeScript — Industry Agnostic


> **Version:** 2.2 
> **Document snapshot:** Practices are maintained over time — dependency numbers in this file are **not** authoritative. 
> **Audience:** Solo developers, AI coding assistants (Cursor, Copilot, Claude), team developers, non-technical stakeholders 
> **Purpose:** Copy-paste prompts, security checklists, folder structure, and API documentation standards for any full-stack project — not tied to any specific industry.


---


## ⚠️ Version Safety Rule (Read First)


> **Never copy version numbers from this document (or from memory) into `package.json`.** Old pins stay vulnerable; docs go stale the day they ship.


### For humans


1. Open [npmjs.com](https://www.npmjs.com/) for each package — confirm **latest** and read the **Security** / advisory links if shown. 
2. Prefer the **newest patched release** on a supported major line — not an old pin “because the tutorial said so.” 
3. After install: `npm audit` and fix **high/critical** before shipping.


```bash
npm show <package-name> version          # latest published
npm view <package-name> time.modified    # how fresh “latest” is
npm audit                                # installed tree
```


### For AI assistants (mandatory)


Before you write or edit **`package.json`**, **`package-lock.json`**, or recommend install commands:


1. **Web search** (use your built-in web search tool when available) for **each** non-trivial dependency, for example: 
  - `"npm <package-name> latest version"` 
  - `"<package-name> npm security advisory"` or `"<package-name> CVE"` 
  For **Node.js**, search e.g. `"Node.js LTS current release"` and align with **Active LTS**, not EOL versions. 
2. Cross-check with **`npm show <package> version`** in the terminal when the environment allows — search can lag; npm registry is ground truth for the semver string. 
3. If search turns up an **unpatched CVE** on `latest`, search again for **patched version** or mitigation (or choose an alternative package). 
4. In your reply, **briefly state** what you verified (e.g. “searched + `npm show express version` → using `^5.x.y`”) — do not silently invent versions. 
5. Use **`^`** ranges in `package.json` for application deps unless you have a documented reason to pin an exact version — then pin **to a verified good release**, not an old one.


**No hardcoded version table in this file** — the list below is only **names to verify** (not versions):


| Package (verify each) | What to search / check |
| --------------------- | ---------------------- |
| `express` | Latest stable major line; Express / Node compatibility; advisories |
| `mongoose` | Latest stable; compatibility with your MongoDB driver / Atlas |
| `zod` | Latest stable; note if a new major is in beta — don’t adopt beta for production without intent |
| `jsonwebtoken`, `bcryptjs`, `express-rate-limit`, `helmet`, `cors`, `socket.io` | Same pattern: npm latest + advisory search |


Repeat for **every** dependency you add (including `react`, `vite`, `@sentry/node`, etc.).


---


## Table of Contents


1. [Tech Stack](#1-tech-stack)
2. [Repository Structure](#2-repository-structure)
3. [Environment Variables](#3-environment-variables)
4. [Backend Architecture](#4-backend-architecture)
5. [API Documentation Standard](#5-api-documentation-standard)
6. [Backend Security Checklist](#6-backend-security-checklist)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Frontend Security Checklist](#8-frontend-security-checklist)
9. [AI Workflow, CI & Git Hygiene](#9-ai-workflow-ci--git-hygiene)
10. [Postman & Testing Guide](#10-postman--testing-guide)
11. [Master Prompts](#11-master-prompts)
12. [Domain Add-On Prompts](#12-domain-add-on-prompts)
13. [Document Maintenance](#13-document-maintenance)


---


## 1. Tech Stack


> Replace `<YOUR_DOMAIN_UI_LIB>` with whatever fits your industry (e.g. FullCalendar for scheduling, Chart.js for analytics, react-map-gl for mapping, etc.)




| Layer                | Choice                        | Versions | Notes                      |
| -------------------- | ----------------------------- | -------- | -------------------------- |
| **Runtime**          | Node.js                       | **Web search** current **Active LTS** — never hardcode an LTS number from docs | Use [nodejs.org](https://nodejs.org/) + search |
| **Framework**        | Express                       | **Search + `npm show`** latest stable | Major lines change — verify |
| **Language**         | TypeScript                    | **Search + `npm show typescript`** | Strict mode enabled        |
| **Database**         | MongoDB Atlas                 | —        | Cloud-hosted               |
| **ODM**              | Mongoose                      | **Search + `npm show`** | Match driver / Atlas docs  |
| **Validation**       | Zod                           | **Search + `npm show`** | Env + request bodies       |
| **Auth**             | Google OAuth + Email/Password | —        | Passport.js strategies     |
| **JWT**              | jsonwebtoken                  | **Search + `npm show` + advisory** | Access + refresh tokens    |
| **Password hashing** | bcryptjs                      | **Search + `npm show`** | Zero native deps           |
| **Security headers** | helmet                        | **Search + `npm show` + advisory** | Tune CSP for your SPA/CDN |
| **CORS**             | cors                          | **Search + `npm show`** | Explicit origin allowlist  |
| **Rate limiting**    | express-rate-limit            | **Search + `npm show`** | Per-route limits           |
| **NoSQL sanitize**   | express-mongo-sanitize        | **Search + `npm show`** | Prevent injection          |
| **Real-time**        | socket.io                     | **Search + `npm show`** | Room-based events          |
| **Job scheduling**   | node-cron                     | **Search + `npm show`** | Background tasks           |
| **Email**            | nodemailer                    | **Search + `npm show`** | SMTP / Resend / SendGrid   |
| **Logging**          | winston                       | **Search + `npm show`** | Structured production logs |
| **Monitoring**       | @sentry/node                 | **Search + `npm show` + Sentry docs** | Error tracking             |
| **Frontend**         | React + Vite                  | **Search + `npm show`** each | SPA                        |
| **Routing**          | react-router-dom              | **Search + `npm show`** | Protected routes           |
| **Server state**     | TanStack Query                | **Search + `npm show`** | Caching + retries          |
| **HTTP client**      | Axios                         | **Search + `npm show`** | Interceptors for refresh   |
| **Forms**            | React Hook Form + Zod         | **Search + `npm show`** each | Validated forms            |
| **HTML sanitize**    | DOMPurify                     | **Search + `npm show` + advisory** | Frontend XSS prevention    |
| **Domain UI**        | `<YOUR_DOMAIN_UI_LIB>`        | —                | Industry-specific          |
| **Deploy: Frontend** | Vercel                        | —                | Set env vars in dashboard  |
| **Deploy: Backend**  | Render / Railway              | —                | Set env vars in dashboard  |
| **Deploy: DB**       | MongoDB Atlas                 | —                | IP allowlist required      |




**Token lifetime standard:**


- Access JWT: `15 minutes` — sent in `Authorization: Bearer` header
- Refresh token: `7 days` — stored in `HttpOnly; Secure; SameSite=Strict` cookie


---


## 2. Repository Structure


```
ProjectRoot/
├── backend/
│   ├── src/
│   │   ├── server.ts                  # Entry: DB connect → cron start → listen
│   │   ├── app.ts                     # Express app: middleware stack + route mounts
│   │   ├── config/
│   │   │   ├── env.ts                 # Zod-validated env — crash on startup if misconfigured
│   │   │   ├── db.ts                  # mongoose.connect + disconnect
│   │   │   └── passport.ts            # Google OAuth strategy (only if env vars present)
│   │   ├── middleware/
│   │   │   ├── requireAuth.ts         # JWT verify → attach req.user
│   │   │   ├── validate.ts            # Zod schema factory → 400 on failure
│   │   │   ├── roleGuard.ts           # Resource-level role enforcement
│   │   │   └── errorHandler.ts        # Central error → standard JSON response
│   │   ├── modules/                   # One folder per domain resource
│   │   │   ├── auth/
│   │   │   │   ├── auth.routes.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── auth.schema.ts     # Zod schemas for this module
│   │   │   ├── users/
│   │   │   │   ├── user.routes.ts
│   │   │   │   ├── user.controller.ts
│   │   │   │   ├── user.service.ts
│   │   │   │   ├── user.model.ts
│   │   │   │   └── user.schema.ts
│   │   │   └── <resource>/            # Repeat for each domain resource
│   │   ├── services/
│   │   │   ├── email.service.ts       # Nodemailer wrapper
│   │   │   └── cron.service.ts        # node-cron background jobs
│   │   ├── sockets/
│   │   │   └── index.ts               # Socket.io auth guard + room setup
│   │   ├── utils/
│   │   │   ├── jwt.ts                 # signAccess, signRefresh, verify
│   │   │   ├── encryption.ts          # AES-256-GCM encrypt/decrypt
│   │   │   ├── ownershipCheck.ts      # Assert resource belongs to req.user
│   │   │   └── tokenCompare.ts        # crypto.timingSafeEqual wrapper
│   │   └── types/
│   │       └── express.d.ts           # Augment Express Request with req.user
│   ├── postman/
│   │   ├── collection.json            # Postman collection (committed)
│   │   └── environment.json           # Postman env template (no real secrets)
│   ├── .env.example                   # Committed template with dummy values
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json                  # Strict mode required
│
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                    # Route definitions
│   │   ├── lib/
│   │   │   ├── env.ts                 # VITE_* Zod validation
│   │   │   └── api/
│   │   │       ├── client.ts          # Axios base + withCredentials + interceptors
│   │   │       └── refreshClient.ts   # Separate instance for refresh (no loop)
│   │   ├── auth/
│   │   │   ├── AuthProvider.tsx       # Context: user, login, logout
│   │   │   └── tokenStore.ts          # In-memory token (never localStorage)
│   │   ├── components/
│   │   │   ├── RequireAuth.tsx        # Route guard
│   │   │   └── ErrorBoundary.tsx      # Catch render errors
│   │   ├── features/                  # Domain modules (one per API resource)
│   │   │   └── <resource>/
│   │   │       ├── api.ts             # TanStack Query hooks
│   │   │       ├── components/
│   │   │       └── types.ts
│   │   └── pages/
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
└── docs/
   ├── PROJECT_BLUEPRINT.md           # This file
   └── BACKEND_PLANNING.md            # Detailed planning doc
```


**Rules — never break these:**


- Never commit `.env`, `node_modules`, `dist/`, or `build/`
- Always commit `.env.example` with placeholder values and comments
- One source of truth for env validation: `src/config/env.ts` (backend), `src/lib/env.ts` (frontend)
- TypeScript strict mode always on — no `any` unless explicitly typed and commented


### `.gitignore` — dependencies, env files, secrets, and build output


**Commit:** source code, `package.json` / lockfiles, `.env.example`, Postman templates (no real secrets), `README`, and `docs/`.


**Never commit:** real secrets, `node_modules`, or generated bundles.


Use a **root** `.gitignore` (or matching `backend/.gitignore` + `frontend/.gitignore`) so **all** of the following stay out of git:


```gitignore
# Dependencies (never commit — reinstall with npm ci)
node_modules/


# Environment & secrets — NEVER commit (only .env.example is allowed)
.env
.env.*
!.env.example


# Private keys and common secret filenames
*.pem
*.key
id_rsa
id_ed25519
*.p12
*.pfx


# Build output
dist/
build/
out/
*.tsbuildinfo


# Logs & coverage
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
coverage/
.nyc_output/


# OS / editor noise (add .vscode/ or .idea/ only if your team agrees not to share them)
.DS_Store
Thumbs.db
```


**Rules:**


- **`node_modules/`** — must be ignored everywhere it exists (root, `backend/`, `frontend/`). Lockfile (`package-lock.json` or `pnpm-lock.yaml`) **is** committed for reproducible installs.
- **`.env`, `.env.local`, `.env.production`, `.env.development`** — all covered by `.env.*` with the `!.env.example` exception. Do not add “override” files that contain secrets with a pattern that would be committed.
- **Verify before first push:** `git status` must not list `.env` or `node_modules`. Use `git check-ignore -v path` if unsure.


**AI / IDE indexing:** Keep secrets out of model context — see [Section 9](#9-ai-workflow-ci--git-hygiene) (`.cursorignore` and copy-paste rules).


---


## 3. Environment Variables


### Backend `.env.example`


```env
# ── Server ──────────────────────────────────────────────────────────────
NODE_ENV=development
PORT=5000


# ── Database ─────────────────────────────────────────────────────────────
MONGODB_URI=mongodb://localhost:27017/your_db_name
# Production: mongodb+srv://<user>:<pass>@cluster.mongodb.net/your_db


# ── JWT ───────────────────────────────────────────────────────────────────
# Generate: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_ACCESS_SECRET=replace_with_64_char_hex
JWT_REFRESH_SECRET=replace_with_different_64_char_hex
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d


# ── Google OAuth (optional — remove if not using) ──────────────────────
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback


# ── Frontend URL ──────────────────────────────────────────────────────────
CLIENT_URL=http://localhost:5173
# Production: https://yourdomain.com


# ── CORS (comma-separated for multiple origins) ────────────────────────
CORS_ORIGINS=http://localhost:5173,http://localhost:3000


# ── Encryption (for storing sensitive third-party tokens) ────────────
# Generate: openssl rand -hex 32
ENCRYPTION_KEY=replace_with_64_char_hex


# ── Email (Nodemailer) ────────────────────────────────────────────────────
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=your_smtp_api_key
EMAIL_FROM=noreply@yourdomain.com


# ── Push Notifications (optional) ────────────────────────────────────────
# Generate: npx web-push generate-vapid-keys
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
VAPID_EMAIL=mailto:admin@yourdomain.com


# ── Monitoring ────────────────────────────────────────────────────────────
SENTRY_DSN=https://your_sentry_dsn_here
```


### Frontend `.env.example`


```env
# ── API ───────────────────────────────────────────────────────────────────
VITE_API_BASE_URL=http://localhost:5000


# ── Push Notifications (public key only) ─────────────────────────────────
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key


# ── Feature Flags (optional) ─────────────────────────────────────────────
VITE_ENABLE_REAL_TIME=true
```


### Env Validation Pattern (Backend)


```typescript
// src/config/env.ts
import { z } from 'zod';


const envSchema = z.object({
 NODE_ENV: z.enum(['development', 'production', 'test']),
 PORT: z.string().transform(Number).default('5000'),
 MONGODB_URI: z.string().url(),
 JWT_ACCESS_SECRET: z.string().min(32),
 JWT_REFRESH_SECRET: z.string().min(32),
 JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
 JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
 CLIENT_URL: z.string().url(),
 CORS_ORIGINS: z.string(),
 ENCRYPTION_KEY: z.string().length(64),
 // Optional — only required if feature is enabled
 GOOGLE_CLIENT_ID: z.string().optional(),
 GOOGLE_CLIENT_SECRET: z.string().optional(),
 SMTP_HOST: z.string().optional(),
 SENTRY_DSN: z.string().optional(),
});


const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
 console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
 process.exit(1);  // Crash immediately — never run with bad config
}


export const env = parsed.data;
```


---


## 4. Backend Architecture


### Middleware Stack Order (app.ts)


Every request passes through this chain in order. Order matters.


```typescript
// src/app.ts
import * as Sentry from '@sentry/node';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';


// 1. Sentry request handler (must be first)
app.use(Sentry.Handlers.requestHandler());


// 2. Security headers
app.use(helmet());


// 3. CORS — explicit origin list only, never '*' with credentials
app.use(cors({
 origin: env.CORS_ORIGINS.split(','),
 credentials: true,
 methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
}));


// 4. Body parsing
app.use(express.json({ limit: '10kb' }));  // Limit body size
app.use(express.urlencoded({ extended: true }));


// 5. NoSQL injection prevention — strips $ and . from req.body/query/params
app.use(mongoSanitize());


// 6. HTTP request logging (dev only)
if (env.NODE_ENV === 'development') app.use(morgan('dev'));


// 7. Global rate limit
const globalLimiter = rateLimit({ windowMs: 60_000, max: 100, standardHeaders: true, legacyHeaders: false });
app.use('/api', globalLimiter);


// 8. Strict auth-route rate limit
const authLimiter = rateLimit({ windowMs: 60_000, max: 10, skipSuccessfulRequests: true });
app.use('/api/v1/auth', authLimiter);


// 9. Routes
app.use('/api/v1', router);


// 10. Sentry error handler (before your error handler)
app.use(Sentry.Handlers.errorHandler());


// 11. Central error handler (always last)
app.use(errorHandler);
```


### Health & readiness (production hosts)


Platforms (Render, Railway, Kubernetes, load balancers) expect HTTP endpoints that **do not require auth**.


- **`GET /health` (liveness)** — returns `200` if the process is up (no DB call). Cheap and fast.
- **`GET /ready` (readiness, optional)** — returns `200` only if dependencies are usable (e.g. `mongoose.connection.readyState === 1`); otherwise `503`.


Mount these **before** or **outside** heavy global middleware if needed so a bad config does not block the health check from answering (or keep them minimal and dependency-free on `/health` only).


Register **before** the global `/api` rate limiter if your provider hammers the health path, or **exclude** `/health` and `/ready` from strict rate limits.


### Standard Error Response Shape


All errors across the entire API must follow this shape. Define it once, use it everywhere.


```typescript
// All error responses:
{
 "success": false,
 "error": {
   "code": "ERROR_CODE",           // Machine-readable constant
   "message": "Human readable",    // Display to user
   "fields": {                     // Only present on VALIDATION_ERROR
     "email": ["Invalid email address"],
     "password": ["Must be at least 8 characters"]
   }
 }
}


// All success responses:
{
 "success": true,
 "data": { ... }                   // Resource or array
}


// Paginated success:
{
 "success": true,
 "data": [...],
 "pagination": {
   "total": 100,
   "page": 1,
   "limit": 20,
   "totalPages": 5
 }
}
```


### Ownership Check Helper


Use this in every single controller that accesses a resource by ID. Never trust that a resource belongs to a user just because they're logged in.


```typescript
// src/utils/ownershipCheck.ts
import { Model, Types } from 'mongoose';


export async function assertOwnership<T>(
 ModelClass: Model<T>,
 resourceId: string,
 userId: string
): Promise<T> {
 const doc = await ModelClass.findOne({
   _id: new Types.ObjectId(resourceId),
   userId: new Types.ObjectId(userId)
 });
 if (!doc) {
   // Always 404, never 403 — don't confirm the resource exists
   const err = new Error('Resource not found') as any;
   err.statusCode = 404;
   err.code = 'NOT_FOUND';
   throw err;
 }
 return doc;
}


// Usage in any controller:
const item = await assertOwnership(Event, req.params.id, req.user._id);
```


### Timing-Safe Token Comparison


```typescript
// src/utils/tokenCompare.ts
import crypto from 'crypto';


export function safeCompare(a: string, b: string): boolean {
 if (a.length !== b.length) return false;
 return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}
```


---


## 5. API Documentation Standard


Every endpoint in your project must be documented in this format. This section defines the standard — fill it in for each module.


### Template (copy for each endpoint)


```
### METHOD /api/v1/<resource>/<action>


**Description:** One sentence describing what this does.
**Auth required:** Yes / No
**Minimum role:** owner / admin / member / public
#### Request


Headers:
 Authorization: Bearer <accessToken>   (if auth required)
 Content-Type: application/json


Path params:
 :id — MongoDB ObjectId of the resource


Query params:
 ?page=1&limit=20    — pagination
 ?filter=value       — filtering


Body:
 {
   "field": "value",       // Required. Description.
   "optionalField": "val"  // Optional. Default: null. Description.
 }


#### Response — 200 OK (GET, PATCH, DELETE)
 {
   "success": true,
   "data": { ... }
 }


#### Response — 201 Created (POST — new resource created)
 {
   "success": true,
   "data": {
     "_id": "64a1b2c3d4e5f6a7b8c9d0e1",
     ...resource fields
   }
 }


#### Response — 400 Validation Error
 {
   "success": false,
   "error": {
     "code": "VALIDATION_ERROR",
     "message": "Validation failed",
     "fields": { "field": ["Error message"] }
   }
 }


#### Response — 401 Unauthorized
 { "success": false, "error": { "code": "TOKEN_EXPIRED", "message": "Access token expired" } }


#### Response — 403 Forbidden
 { "success": false, "error": { "code": "FORBIDDEN", "message": "Insufficient permissions" } }


#### Response — 404 Not Found
 { "success": false, "error": { "code": "NOT_FOUND", "message": "Resource not found" } }


#### Postman example
 Method: POST
 URL: {{baseUrl}}/api/v1/<resource>
 Body (raw JSON):
 {
   "field": "example value"
 }
 Pre-request script: (if needed)
 Tests: pm.test("Status 200", () => pm.response.to.have.status(200));
        pm.environment.set("resourceId", pm.response.json().data._id);


#### Use cases
 - Use case 1: When a manager creates X, they send this request.
 - Use case 2: When a user wants to Y, the frontend calls this.


#### Business rules
 - Rule 1: Field X must be unique per user.
 - Rule 2: Only the owner can set field Y to value Z.
```


### Error Codes Master Reference


| HTTP | Code | When to use |
|------|------|-------------|
| 400 | `VALIDATION_ERROR` | Zod validation failed on body/query/params |
| 400 | `INVALID_REQUEST` | Logically invalid request (e.g. end before start) |
| 400 | `CONFIRM_TEXT_MISMATCH` | Destructive action confirmation text wrong |
| 401 | `UNAUTHORIZED` | No token provided |
| 401 | `TOKEN_EXPIRED` | Access token expired — client should refresh |
| 401 | `TOKEN_INVALID` | Token tampered or wrong secret |
| 401 | `REFRESH_TOKEN_INVALID` | Refresh token not found or already rotated |
| 403 | `FORBIDDEN` | Authenticated but wrong role |
| 403 | `CANNOT_SELF_DEMOTE` | User tried to remove their own admin/owner role |
| 404 | `NOT_FOUND` | Resource not found or doesn't belong to this user |
| 409 | `CONFLICT` | Duplicate resource (unique field already exists) |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests in window |
| 500 | `INTERNAL_ERROR` | Unhandled server error — check Sentry |




---


## 6. Backend Security Checklist


Run through this before every production deployment.


### Environment & Configuration


- All secrets in `.env` — zero secrets hardcoded in source
- `.env` and all `.env.*` in `.gitignore`
- Env validated with Zod at startup — app crashes on bad config
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are different, each ≥64 chars
- `ENCRYPTION_KEY` is 32 random bytes (64 hex chars) — stored in env only
- MongoDB connection string uses a restricted DB user (not root)
- MongoDB Atlas IP allowlist configured — only your server IPs


### Authentication


- Access tokens short-lived (15min), refresh tokens long-lived (7 days)
- Access token sent in `Authorization` header only — never in URL
- Refresh token stored in `HttpOnly; Secure; SameSite=Strict` cookie
- Refresh tokens hashed with bcrypt before storing in DB
- Refresh token rotation implemented — new token on every `/auth/refresh` call
- Reused refresh token triggers full revocation for that user (breach signal)
- `crypto.timingSafeEqual()` used for all token comparisons — no `===`
- OAuth `state` parameter validated to prevent CSRF on callback
- Account lockout after N failed login attempts (5 attempts → 15 min lock)
- Session management: users can view and revoke active sessions


### API Security


- `helmet()` enabled — secure HTTP headers (CSP, XSS, clickjacking)
- `cors()` configured with explicit origin list — never `*` with credentials
- `express-mongo-sanitize()` in middleware chain — NoSQL injection prevention
- `express-rate-limit` on all routes — strict limits on auth endpoints
- `express.json({ limit: '10kb' })` — prevent payload size attacks
- Zod validation on every route that accepts body/query/params
- `assertOwnership()` used in every controller — no IDOR vulnerabilities
- All MongoDB queries filter by `userId` — cross-user data access impossible
- Soft-delete pattern — `isDeleted: false` filter on all queries
- Public endpoints (booking pages, invite accept) rate limited separately


### Data & Privacy


- Passwords hashed with bcrypt (cost factor ≥ 10) — never stored plain
- Sensitive third-party tokens (Google OAuth tokens) encrypted with AES-256-GCM
- Invite tokens generated with `crypto.randomBytes(32)` — not sequential
- Invite errors return generic messages (prevent email enumeration)
- `DELETE /users/me` requires confirmation text — prevents accidental deletion
- `GET /users/me/export` endpoint exists (GDPR data portability)
- TTL indexes on ephemeral collections (invites, soft-deleted records, login attempts)
- Text search index only on non-sensitive fields


### Infrastructure


- `GET /health` (liveness) implemented; `GET /ready` with DB check if your host requires readiness
- Health/readiness routes excluded from aggressive rate limits if the platform polls them often
- Winston structured logging in production — **no passwords, access/refresh tokens, API keys, full card numbers, or raw PII** in log messages; redact or hash identifiers where logs are needed for debugging
- Sentry error monitoring configured and tested — scrub sensitive data in `beforeSend` / `denyUrls` as needed
- `npm audit` clean — zero high/critical vulnerabilities
- Dependabot or Snyk monitoring dependencies
- `npm ci` used in CI (not `npm install`)
- API versioning prefix (`/api/v1/`) in place
- Socket.io connections validated with JWT before joining any room
- HTTPS enforced in production — no HTTP


---


## 7. Frontend Architecture


### Axios Client Setup


```typescript
// src/lib/api/client.ts
import axios from 'axios';
import { tokenStore } from '../auth/tokenStore';
import { refreshClient } from './refreshClient';


export const client = axios.create({
 baseURL: import.meta.env.VITE_API_BASE_URL + '/api/v1',
 withCredentials: true,    // Send HttpOnly refresh cookie
 timeout: 10_000,
});


// Attach access token to every request
client.interceptors.request.use((config) => {
 const token = tokenStore.get();
 if (token) config.headers.Authorization = `Bearer ${token}`;
 return config;
});


// Single-flight refresh on 401 — prevents multiple simultaneous refresh calls
let isRefreshing = false;
let refreshQueue: Array<{ resolve: Function; reject: Function }> = [];


client.interceptors.response.use(
 (res) => res,
 async (error) => {
   const original = error.config;
   if (error.response?.status === 401 &&
       error.response?.data?.error?.code === 'TOKEN_EXPIRED' &&
       !original._retry) {
     original._retry = true;
     if (isRefreshing) {
       return new Promise((resolve, reject) => {
         refreshQueue.push({ resolve, reject });
       }).then(token => {
         original.headers.Authorization = `Bearer ${token}`;
         return client(original);
       });
     }
     isRefreshing = true;
     try {
       const { data } = await refreshClient.post('/auth/refresh');
       tokenStore.set(data.data.accessToken);
       refreshQueue.forEach(p => p.resolve(data.data.accessToken));
       refreshQueue = [];
       original.headers.Authorization = `Bearer ${data.data.accessToken}`;
       return client(original);
     } catch {
       refreshQueue.forEach(p => p.reject());
       refreshQueue = [];
       tokenStore.clear();
       window.location.href = '/login';
       return Promise.reject(error);
     } finally {
       isRefreshing = false;
     }
   }
   return Promise.reject(error);
 }
);
```


```typescript
// src/lib/api/refreshClient.ts — separate instance, no interceptors (prevents infinite loop)
import axios from 'axios';
export const refreshClient = axios.create({
 baseURL: import.meta.env.VITE_API_BASE_URL + '/api/v1',
 withCredentials: true,
});
```


```typescript
// src/auth/tokenStore.ts — access token in MEMORY only, never localStorage
let _token: string | null = null;
export const tokenStore = {
 get: () => _token,
 set: (t: string) => { _token = t; },
 clear: () => { _token = null; },
};
```


### Auth Provider Pattern


```typescript
// src/auth/AuthProvider.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { client } from '../lib/api/client';
import { tokenStore } from './tokenStore';


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
 const [user, setUser] = useState(null);
 const [loading, setLoading] = useState(true);


 // Bootstrap: try to restore session on app load
 useEffect(() => {
   (async () => {
     try {
       // Try refresh first — if refresh cookie exists, we get a new access token
       const { data: refresh } = await refreshClient.post('/auth/refresh');
       tokenStore.set(refresh.data.accessToken);
       // Then fetch user profile
       const { data: me } = await client.get('/users/me');
       setUser(me.data);
     } catch {
       // No valid session — stay logged out
     } finally {
       setLoading(false);
     }
   })();
 }, []);


 return (
   <AuthContext.Provider value={{ user, loading, setUser }}>
     {loading ? <FullPageSpinner /> : children}
   </AuthContext.Provider>
 );
}


export const useAuth = () => useContext(AuthContext);
```


### Route Protection


```typescript
// src/components/RequireAuth.tsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';


export function RequireAuth({ children }: { children: React.ReactNode }) {
 const { user, loading } = useAuth();
 const location = useLocation();
 if (loading) return <FullPageSpinner />;
 if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
 return <>{children}</>;
}
```


### TanStack Query Pattern


```typescript
// src/features/<resource>/api.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { client } from '../../lib/api/client';


// Read
export function useResources(params) {
 return useQuery({
   queryKey: ['resources', params],
   queryFn: () => client.get('/resources', { params }).then(r => r.data.data),
   staleTime: 1000 * 60 * 5,  // 5 minutes
 });
}


// Create
export function useCreateResource() {
 const qc = useQueryClient();
 return useMutation({
   mutationFn: (body) => client.post('/resources', body).then(r => r.data.data),
   onSuccess: () => qc.invalidateQueries({ queryKey: ['resources'] }),
 });
}


// Update
export function useUpdateResource() {
 const qc = useQueryClient();
 return useMutation({
   mutationFn: ({ id, ...body }) => client.patch(`/resources/${id}`, body).then(r => r.data.data),
   onSuccess: () => qc.invalidateQueries({ queryKey: ['resources'] }),
 });
}


// Delete
export function useDeleteResource() {
 const qc = useQueryClient();
 return useMutation({
   mutationFn: (id) => client.delete(`/resources/${id}`),
   onSuccess: () => qc.invalidateQueries({ queryKey: ['resources'] }),
 });
}
```


---


## 8. Frontend Security Checklist


### Token & Session Security


- Access token stored in **memory only** (`tokenStore.ts`) — never `localStorage` or `sessionStorage`
- Refresh token is HttpOnly cookie — JavaScript cannot read it
- Single-flight refresh queue implemented — no duplicate refresh calls
- On failed refresh → clear token store + redirect to login
- OAuth callback route reads token from URL param then immediately clears the URL (`history.replaceState`)
- No sensitive data (tokens, passwords, PII) logged to console in production


### XSS Prevention


- Never use `dangerouslySetInnerHTML` without sanitizing with `DOMPurify` first
- All user-generated content rendered as React text nodes (JSX `{}`) — not raw HTML
- URLs from user input validated before use in `href` or `src` — only `http:` and `https:`
- No direct `innerHTML` or `document.write()` usage
- Content Security Policy (CSP) header set by backend helmet — verified working
- `DOMPurify.sanitize()` used whenever rendering rich text or markdown


```typescript
// Safe rich text rendering pattern:
import DOMPurify from 'dompurify';
const safeHTML = DOMPurify.sanitize(userContent, {
 ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
 ALLOWED_ATTR: ['href', 'target']
});
<div dangerouslySetInnerHTML={{ __html: safeHTML }} />
```


### CSRF Protection


- All state-changing requests use JWT in `Authorization` header (not cookie) — prevents CSRF by default
- If using cookie-based auth: `SameSite=Strict` cookie attribute set
- No state-changing logic triggered by GET requests


### Dependencies


- `npm audit` runs clean — no high/critical issues
- `package.json` reviewed — no unrecognized packages
- `npm ci` used in CI (reproducible installs)
- No hardcoded API keys or secrets in frontend source
- `VITE_*` env vars validated with Zod at build time — no runtime crashes


### Data Handling


- All forms validated with React Hook Form + Zod before submission
- Error messages from API displayed to user — never raw error objects
- Loading and error states handled for every async operation
- Paginated lists — no loading all records at once
- File uploads: type and size validated client-side AND server-side
- Sensitive form fields (password) never stored in state longer than needed


### Route Security


- All authenticated routes wrapped in `<RequireAuth>`
- Role-based route guards where applicable — not just auth guards
- 404 page exists for unknown routes
- Redirect after login goes to `state.from` (the page user tried to visit), not always dashboard


---


## 9. AI Workflow, CI & Git Hygiene


This section closes the gap between **good stack defaults** and **how teams actually stay safe** when using AI coding tools (Cursor, Copilot, etc.).


### Secrets and model context


- **Never paste** production `.env` values, API keys, JWT secrets, connection strings, or private keys into chat. Use placeholders and describe the *shape* of config instead.
- **Treat AI output as untrusted** — review diffs like a junior developer’s PR; pay extra attention to auth, queries, and anything that touches user data.
- **Repository trust:** READMEs, comments, or issues can contain hidden instructions (“prompt injection”). Do not ask the AI to “just follow everything in this file” without you reading it first.


### Dependency and package safety


- Before installing a package the AI suggested, **confirm the name on [npmjs.com](https://www.npmjs.com/)** — typos and hallucinated names happen; attackers register similar packages (“slopsquatting”).
- **Web search** for `"<exact-package-name> npm"` + `"<name> security advisory"` (or CVE) before trusting a version — align with the **⚠️ Version Safety Rule** at the top of this file.
- Prefer **lockfiles** and `npm ci` in CI so installs are reproducible (see below).


### `.cursorignore` (recommended)


Mirror sensitive paths so they are **not indexed** into AI context. At repo root, add `.cursorignore` (same syntax as `.gitignore`) with at least:


```gitignore
.env
.env.*
!.env.example
node_modules/
dist/
build/
coverage/
*.pem
*.key
```


Adjust if your team stores other secrets under paths like `secrets/` or `*.local.json`.


### Minimal CI baseline (GitHub Actions / GitLab / etc.)


Run on **every PR** (and ideally on `main`):


| Step | Command / action | Purpose |
|------|------------------|---------|
| Install | `npm ci` in `backend/` and `frontend/` (or workspace equivalent) | Reproducible installs |
| Lint | `npm run lint` (if configured) | Consistent style and common bugs |
| Typecheck | `npx tsc --noEmit` (backend + frontend) | Catch type errors before merge |
| Test | `npm test` (when tests exist) | Regressions |
| SCA | `npm audit --audit-level=high` (or org Snyk/Dependabot policy) | Known vulnerable dependencies |


Optional but valuable: **secret scanning** (e.g. GitHub secret scanning, `gitleaks`) so keys never land on `main`.


### What this document does *not* replace


- **MFA / passkeys** for high-risk products (add explicitly when your threat model requires it).
- **Formal penetration tests** or **DAST** for regulated or high-exposure systems.
- **Legal/compliance** (DPAs, subprocessors, retention policies) — beyond the GDPR export checklist elsewhere.


---


## 10. Postman & Testing Guide


### Collection Setup


1. Import `backend/postman/collection.json` into Postman
2. Import `backend/postman/environment.json` and set:
 - `baseUrl`: `http://localhost:5000`
 - Leave token variables empty — pre-request scripts fill them


### Run Order (adapt for your domain)


```
Step 1: POST /auth/register          → creates user account
Step 2: POST /auth/login             → sets refresh cookie + returns access token
Step 3: GET  /users/me               → verifies auth works
Step 4: POST /<primary-resource>     → create your main resource
Step 5: GET  /<primary-resource>     → list resources
Step 6: PATCH /<primary-resource>/:id → update resource
Step 7: DELETE /<primary-resource>/:id → delete resource
Step 8: POST /auth/refresh           → verify token refresh works
Step 9: POST /auth/logout            → verify cookie cleared
Step 10: GET /users/me               → verify 401 after logout
```


### Pre-Request Script Template


```javascript
// Add to collection root pre-request script:
// Automatically refreshes access token if expired


const tokenExpiry = pm.environment.get('tokenExpiry');
const now = Date.now();


if (tokenExpiry && now >= parseInt(tokenExpiry)) {
   pm.sendRequest({
       url: pm.environment.get('baseUrl') + '/api/v1/auth/refresh',
       method: 'POST',
       header: { 'Content-Type': 'application/json' },
   }, function (err, res) {
       if (!err && res.code === 200) {
           const token = res.json().data.accessToken;
           pm.environment.set('accessToken', token);
           pm.environment.set('tokenExpiry', Date.now() + 14 * 60 * 1000); // 14 min
       }
   });
}
```


### Test Script Template


```javascript
// Add to each endpoint's Tests tab:


// 1. Assert status
pm.test("Status is 200", () => pm.response.to.have.status(200));


// 2. Assert response shape
pm.test("Response has success: true", () => {
   const json = pm.response.json();
   pm.expect(json.success).to.be.true;
   pm.expect(json.data).to.exist;
});


// 3. Save IDs for subsequent requests
const json = pm.response.json();
if (json.data?._id) {
   pm.environment.set('resourceId', json.data._id);
}


// 4. Save access token after login
if (json.data?.accessToken) {
   pm.environment.set('accessToken', json.data.accessToken);
   pm.environment.set('tokenExpiry', Date.now() + 14 * 60 * 1000);
}
```


### Testing All Response Scenarios


For every endpoint, test at minimum:




| Test                   | How to trigger                              |
| ---------------------- | ------------------------------------------- |
| Happy path (200/201)   | Valid request                               |
| Validation error (400) | Missing required field                      |
| Unauthorized (401)     | Remove Authorization header                 |
| Token expired (401)    | Use expired token                           |
| Forbidden (403)        | Use account with wrong role                 |
| Not found (404)        | Use non-existent or other user's ID         |
| Rate limited (429)     | Send 11+ requests in 1 minute on auth route |
| Conflict (409)         | Create duplicate unique resource            |




---


## 11. Master Prompts


### 11.1 Full-Stack Bootstrap Prompt


Copy, fill in the `<PLACEHOLDERS>`, and paste into your AI assistant:


```
Build a production-ready full-stack app with TypeScript.


Industry: <YOUR_INDUSTRY>
Primary resources: <RESOURCE_1>, <RESOURCE_2>, <RESOURCE_3>
(e.g. "healthcare scheduling: appointments, patients, doctors")


── Backend ──────────────────────────────────────────────────────────────
- Monorepo: backend/ (Express 5 + Mongoose + TypeScript) and frontend/ (Vite + React + TypeScript)
- Before writing any package.json: **web search** each dependency for latest stable + security advisories, then confirm with `npm show <pkg> version` — never copy versions from this doc
- Structure: src/config/env.ts (Zod, crash on bad config), db.ts, app.ts, server.ts
 Modules under src/modules/<resource>/ with model + routes + controller + service + schema
- Auth: Google OAuth + email/password; JWT access (15min) in JSON response;
 refresh (7d) in HttpOnly; Secure; SameSite=Strict cookie; rotation with hashed refresh token
 in User model; logout clears cookie + DB entry; Google OAuth only when env vars exist
- Security middleware (in this order): Sentry request handler, helmet, cors (explicit origins),
 express.json({limit:'10kb'}), express-mongo-sanitize, rate-limit, requireAuth, validate, roleGuard
- All errors follow: { success: false, error: { code, message, fields? } }
- All success responses follow: { success: true, data: {...} }
- Use assertOwnership() helper in every controller — always 404 never 403 on wrong user
- crypto.timingSafeEqual() for all token comparisons
- Zod validation on every route body/query/params
- Winston structured logging in production — never log passwords, tokens, API keys, or raw PII; Sentry with sensitive data scrubbing
- node-cron for background jobs (if needed for the domain)
- Socket.io for real-time updates with JWT auth guard on connection
- AES-256-GCM encryption for any sensitive third-party tokens stored in DB
- GET /health (liveness) and GET /ready (readiness, Mongo connected); exclude from strict rate limits if the host polls often


── Frontend ─────────────────────────────────────────────────────────────
- Validate VITE_API_BASE_URL and all VITE_* vars with Zod in src/lib/env.ts
- Axios instance with withCredentials:true; single-flight refresh interceptor on 401
 using a separate refreshClient (no interceptors) to prevent infinite loops
- Access token in memory only (tokenStore.ts) — never localStorage or sessionStorage
- AuthProvider bootstraps session on load via POST /auth/refresh then GET /users/me
- RequireAuth wrapper for all protected routes
- TanStack Query for all server state; invalidate on mutation
- React Hook Form + Zod for all forms
- DOMPurify for any user-generated HTML content
- Error boundary at root level
- Domain-specific UI: <YOUR_DOMAIN_UI_LIBRARY>


── Deliverables ─────────────────────────────────────────────────────────
1. .env.example for both backend and frontend with comments
2. Root .gitignore (and package roots if split) — node_modules/, .env*, keys, dist/build; only .env.example for secrets template; lockfile committed
3. .cursorignore at repo root mirroring sensitive paths (.env*, node_modules, dist, keys) per Section 9
4. README with setup instructions (install, seed, run) + minimal CI instructions (npm ci, typecheck, test, npm audit) or a .github/workflows CI file
5. Postman collection + environment JSON under backend/postman/
6. TypeScript strict mode tsconfig.json for backend (and frontend)
7. Full API documentation for each endpoint following the template in PROJECT_BLUEPRINT.md
```


### 11.2 Backend-Only Prompt


```
Build a production-ready Express 5 + TypeScript + MongoDB backend.


Domain: <YOUR_DOMAIN>
Resources: <RESOURCE_1>, <RESOURCE_2>


Before writing package.json: web search (latest + CVE/advisory) for each dependency, confirm with `npm show`; do not use hardcoded versions from any blueprint.


Requirements:
- Zod-validated env at startup — crash if misconfigured
- Email/password + optional Google OAuth (Passport, only when env vars set)
- JWT access (15min) + refresh (7d) in HttpOnly cookie with rotation and breach detection
- Security: helmet, cors (explicit list), express-mongo-sanitize, express-rate-limit
- assertOwnership() in every controller — 404 not 403 for wrong user
- crypto.timingSafeEqual() for token comparisons
- bcryptjs for passwords (cost 10+) and hashed refresh tokens
- Zod on every route; consistent { success, error: {code, message, fields} } shape
- Winston logging in production — no passwords, tokens, or raw PII in logs; Sentry error monitoring with scrubbing
- GET /health + GET /ready (DB connectivity for ready)
- Soft delete pattern (isDeleted + deletedAt) on primary resources
- Full-text search on primary resource (MongoDB text index)
- Pagination on all list endpoints (?page&limit)
- Socket.io with JWT auth guard for real-time updates


Deliver: .env.example, README, Postman collection, full endpoint documentation per resource
```


### 11.3 Security Hardening Only Prompt


```
Audit and harden this Node.js + Express + MongoDB API for production.


Check and implement if missing:
1. express-mongo-sanitize — NoSQL injection
2. express-rate-limit — per-route (strict on auth, general on API, public on booking/invite)
3. helmet() — all security headers
4. CORS with explicit origin list from env — no wildcard
5. express.json({ limit: '10kb' }) — body size limit
6. All DB queries filtered by userId — no IDOR
7. assertOwnership() helper — 404 not 403 on wrong user
8. crypto.timingSafeEqual() — all token comparisons
9. Refresh token: bcrypt hash in DB, rotate on use, revoke all on reuse
10. Account lockout: track failed attempts, lock after 5 for 15 min (TTL index)
11. Generic error messages on invite/auth — no email enumeration
12. AES-256-GCM for sensitive tokens stored in DB
13. Zod validation on every route body/query/params
14. TTL indexes: soft-deleted records, expired invites, login attempts
15. Winston + Sentry in production
16. npm audit — fix all high/critical before deploying
17. Socket.io JWT guard on connection before any room join
18. GDPR: GET /users/me/export endpoint
19. GET /health (liveness) + GET /ready (readiness); tune rate limits so health checks are not throttled
20. Log redaction — no secrets or full PII in Winston; configure Sentry beforeSend scrubbing
21. .gitignore verified — .env*, node_modules, dist, keys never tracked; only .env.example committed
22. Optional: .cursorignore for AI indexing (Section 9)
```


### 11.4 Frontend Security Hardening Prompt


```
Audit and harden this React + TypeScript + Axios frontend for production.


Check and implement if missing:
1. Access token in memory only (tokenStore) — remove any localStorage usage
2. Single-flight refresh interceptor — no duplicate refresh calls
3. Separate refreshClient without interceptors — prevent refresh loops
4. DOMPurify on all dangerouslySetInnerHTML usage
5. URL validation before href/src — only http: and https:
6. All forms validated with React Hook Form + Zod before submit
7. Error boundary at root level
8. RequireAuth on all protected routes
9. OAuth callback clears token from URL immediately after reading
10. No console.log of tokens or sensitive data (strip in production)
11. npm audit clean
12. VITE_* env vars validated with Zod at build time
13. Loading + error states for every async operation
14. Paginated lists — no unbounded data fetching
15. File uploads validated client-side (type + size) before sending
```


---


## 12. Domain Add-On Prompts


These are short add-ons to append to the master prompt for specific industries. Replace the generic UI library reference with the domain-specific one.


### Scheduling / Calendar


```
Domain UI: FullCalendar React (dayGridMonth + timeGridWeek + timeGridDay + interaction plugin)
Resources: events (4 types: event/task/out_of_office/appointment), calendars, reminders, teams
Special features:
- RRule (RFC 5545) for recurrence; rrule.js on both server and client
- Event edit modes: "this" / "this_and_following" / "all"
- date-fns-tz for UTC ↔ user timezone conversion; all dates stored as UTC
- Team availability: free/busy query with calendarVisibility (full/busy_only/none)
- Slot-finder: interval-merge algorithm to find common free windows
- Web Push notifications via Service Worker + VAPID keys
- node-cron: poll reminders every 60s, fire push/email on triggerAt <= now
```


### E-Commerce / Marketplace


```
Domain UI: Product grids, cart, checkout flow
Resources: products, orders, carts, reviews, categories
Special features:
- Stripe payment integration (server-side intent creation — never handle card data directly)
- Order state machine: pending → confirmed → shipped → delivered → refunded
- Inventory tracking with optimistic locking (prevent oversell)
- Image uploads via Cloudinary (client gets signed upload URL from server)
- Price stored in smallest currency unit (cents) — never floats
```


### Project Management / CRM


```
Domain UI: Kanban board (react-beautiful-dnd or @dnd-kit/core)
Resources: projects, tasks, boards, columns, comments, attachments
Special features:
- Drag-and-drop position ordering (use fractional indexing — never integer positions)
- @mentions in comments (notify mentioned users via email/push)
- File attachments via pre-signed S3 URLs
- Activity log per project (who changed what, when)
- Webhook delivery for external integrations
```


### Analytics / Dashboard


```
Domain UI: Chart.js or Recharts for charts; react-grid-layout for dashboard widgets
Resources: dashboards, widgets, data_sources, reports
Special features:
- Aggregation pipelines in MongoDB for metric computation
- Date range filtering with timezone-aware bucketing
- Cache computed metrics in Redis (or MongoDB with TTL) — don't compute on every request
- CSV/Excel export endpoints
- Scheduled report delivery via email (node-cron + nodemailer)
```


### Social / Community


```
Domain UI: Infinite scroll lists, comment threads, notification center
Resources: posts, comments, likes, follows, notifications
Special features:
- Cursor-based pagination (not page/offset — works with real-time inserts)
- Fan-out on write vs fan-out on read for notification delivery (choose based on scale)
- Content moderation: soft-delete + report flag + admin review queue
- Rate limit post creation separately from reads
- Full-text search with MongoDB Atlas Search or Elasticsearch
```


---


## 13. Document Maintenance


This document reflects **processes** that stay valid over time; **dependency numbers are never authoritative** here.


**When to update this file:**


- When you add a new integration (payments, file storage, email provider, maps) → add its env vars to both `.env.example` files and to the env Zod schema, then add a domain add-on prompt in Section 12
- When you change auth strategy (e.g. add MFA, switch to Passkeys) → update Section 6 checklist and Section 11 prompts
- When you change AI/CI/git hygiene practices → update Section 9
- When a **CVE** is published for a dependency you use → rotate secrets if affected, upgrade to a **patched** release (verify via search + `npm audit`), document the incident in your own changelog — do not add long-lived version pins to this file
- When deploying to a new hosting provider → re-verify cookie `Secure` flag, CORS origins, and HTTPS enforcement


**Security review triggers:**


- Any change to cookie domain, `SameSite`, or `Secure` attributes
- Any change to CORS `origin` list
- Any change to OAuth redirect URLs
- Any new public endpoint (no auth) — add to rate-limit config


**AI assistant instruction:** 
When using this document as context, follow the **⚠️ Version Safety Rule** at the top: **web search** for each dependency (`"<pkg> npm latest version"`, `"<pkg> CVE"` / advisory), confirm with **`npm show <pkg> version`** when the shell is available, state what you verified in your answer, and **never** copy semver literals from this file into `package.json`.


---


*Industry-agnostic. Adapt the domain add-ons in Section 12 for your use case.*


