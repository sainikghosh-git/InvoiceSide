# InvoiceSide — Frontend Implementation Plan

**Status:** Updated frontend implementation and design plan — animation-first frontend milestone, December 14, 2026.  
**Scope:** Build a polished, animated website first; then complete the backend-integrated MVP frontend. Local/staging only; production launch remains on hold.  
**Primary specification:** `docs/InvoiceSide_Final_PRD.md` (including Appendix A).  
**Backend handoff:** latest supplied summary, reported Git commit `607c2fe`.

This plan supplements the PRD; it does not replace it or approve new product decisions. The handoff reports Atlas transactions, Brevo inbox delivery, and authentication working. These are reported results, not independently reproduced here. The repository/OpenAPI documents at the reported commit could not be retrieved from GitHub (404). Consequently the API mapping below is provisional, based on the PRD and handoff, not a verified OpenAPI contract. Inspect the actual local repository before writing integration code. The summary reports eight passing unit tests while an earlier audit reported sixteen automated tests; reconcile the suites, not just the counts. Verify that the current Atlas credentials are actually database-scoped and that all previous security fixes remain present. Verify the reported runtime/library versions against the manifests, lockfiles, official releases and security advisories; do not assume Node 26 LTS or TypeScript 7 from the handoff alone.

## 0. Updated owner instructions — execution priority

- Start frontend development now. First deliver a beautiful, smooth, responsive public website with a genuinely scroll-based hero animation and a coherent professional design system. Do not postpone animation until the final polish phase.
- Build the initial website using the approved logo, original DORIO reference and PRD palette. Implement a strong landing page and reusable UI foundation before building the rest of the protected workflows. This first milestone is not a substitute for the complete frontend requirements in this document.
- The owner will provide additional professional UI components later. Do not wait for them, invent their code or introduce speculative dependencies. Make the first implementation easy to extend and replace in isolated components. Preserve functionality, accessibility and consistent design when later integrating supplied code.
- Adapt the frontend to the existing InvoiceSide backend and actual verified contracts from the first phase. Do not rebuild the backend, implement an alternative backend, or generate fake API functionality to make the website look complete. Use local/staging services and preserve all prior security fixes.
- Use ChatGPT's highest-quality available native image generation for genuinely necessary visual assets, following Section 3.1. No AI slop, generic decoration or unnecessary imagery. If the agent lacks the tool, supply asset briefs and exact generation prompts; do not purchase credits or pretend to generate assets.
- Keep paid checkout and production deployment disabled. Deferred product extensions and pending decisions stay deferred unless the owner explicitly approves them.
- Treat the PRD as authoritative for product scope and the actual backend as authoritative for currently supported API contracts. This plan describes implementation priorities, not new business rules or a new technology stack.

## 1. Scope and priorities

- P0: marketing home, About, Contact, Privacy, Terms, Pricing; email-only registration/login/verification/recovery; protected dashboard; invoice creation, editing, live preview, templates, per-invoice fonts/colors/signatures, currency/tax/discount, publication, PDF, duplicate, archive, trash recovery.
- P1 supporting features: business profile, client catalog, account and session settings, theme preferences, usage/plan information, subject to actual backend contracts and original PRD. Use existing six template definitions and currency catalog; enforce plan entitlements from the server. Do not grant Pro features to free users.
- Preserve two-tier Free Forever / $6 Pro positioning; monthly interval, proposed quotas, and feature entitlements must be checked against approved configuration. Paid checkout remains disabled. Do not promise unavailable Pro features.
- Deferred: saved customization presets and inheritance, recurring invoices, regional automated tax compliance, custom fields beyond the existing schema, payment links, client portal, reminders, team roles, marketplace, advanced history, white-label domains, bulk import/export, recipient signing and proposals. Existing account data export is distinct from deferred bulk invoice export. Do not create dead buttons or unfinished routes for future features.
- Backend changes only for confirmed MVP defects or necessary small contract gaps. Do not implement suggested backend extensions without owner approval. Preserve immutable publication and retention rules; do not bypass deletion holds.

## 2. Initial repository inspection and contracts

Read the PRD once in full, `docs/openapi.json`, `docs/API_DOCUMENTATION.md`, `docs/PROGRESS.md`, `docs/BACKEND_AUDIT.md`, `docs/SECURITY_AUDIT.md`, `SETUP_GUIDE.md`, root and backend manifests/lockfiles, route registrations, relevant shared schemas, `backend/src/modules/invoices/invoice.schema.ts`, `backend/src/config/plans.ts`, `backend/src/utils/money.ts`, and existing AGENTS.md if present. Inspect `assets/logo.png` and `assets/design-reference.png`. Check Git status and preserve current changes. Confirm local API origin, auth cookie scope, token response shapes, query parameters, status codes, upload multipart fields, currency precision, version semantics and PDF capabilities against real implementation. Generate a concise frontend contract matrix in the repository. Do not expose environment secrets or print full private data.

Verify the actual Node Active LTS, installed versions, current patched versions, advisory and peer dependency compatibility before adding dependencies. Keep Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Hook Form, Zod, TanStack Query, and a standardized typed Fetch or existing client. Reuse monorepo/shared packages. Use an OpenAPI-generated type layer if the contract supports it and it reduces duplication; otherwise reuse existing shared types and validate boundaries. Never introduce Vite or a new backend stack.

## 3. Design system and component inventory

Use the actual approved InvoiceSide PNG and DORIO reference. No generated replacement logo. Keep the folded blue invoice icon and white/blue wordmark. Prepare accessible light-background and transparent derivatives only if fidelity can be verified; otherwise retain original on an appropriate dark background.

| Token | Value |
|---|---|
| Primary cobalt | #0734DB |
| Electric blue | #1260F8 |
| Lime accent | #DDF747 |
| Black | #08090D |
| White | #FFFFFF |
| Light surface | #F5F6F8 |
| Dark surface | #14161C |
| Muted | #737780 |
| Navy | #060D3D |

Use semantic CSS variables, accessible theme contrasts, radius 6/10/16 px, and status colors from the PRD. Inter for body/dashboard and tabular figures; Barlow Condensed or Oswald for marketing display headlines; licensed selectable document and signature fonts only. Theme preference light/dark/system follows backend user preference. App theme must not recolor the invoice itself. Avoid low contrast lime text, excessive glass/glows, decorative card grids, fabricated customer metrics and generic illustrations. Public site: editorial black/cobalt hero, lime CTA, authentic product preview, purposeful motion; dashboard: compact and productive. Use actual product previews with explicitly labeled sample data on marketing pages.

Proposed folders under `frontend/src/`: `app/` route groups `(marketing)`, `(auth)`, `dashboard/`; `components/ui`, `components/layout`, `components/marketing`, `components/dashboard`; `features/auth`, `features/invoices`, `features/templates`, `features/signatures`, `features/clients`, `features/business`, `features/settings`; `lib/api`, `lib/auth`, `providers`, `hooks`. Adapt to existing repo; no duplication.

| Component | Responsibility and verification |
|---|---|
| MarketingHeader / Hero / Footer | Approved logo, mobile navigation, product preview, real CTAs |
| DashboardShell / Sidebar | Responsive navigation, mobile drawer, account controls, keyboard support |
| InvoiceTable / Filters | Server pagination, search, status, currency, contextual actions, real data |
| InvoiceEditor / SaveStatus | Form orchestration, draft persistence, version checks, dirty state |
| TemplatePicker | Six visual template cards based on actual template styles; server plan gates |
| PartyDetails / ClientPicker | Business/client snapshot fields, select existing records; validation |
| LineItemTable | Accessible add/delete/reorder (keyboard alternatives to drag), quantity/price validation |
| CurrencyInput / TaxDiscountFields | Exact decimal strings and minor units, locale display, manual tax labels and rates |
| InvoiceTotals | Immediate exact preview; reconcile to backend authoritative amounts |
| StyleControls | Supported fonts, color picker/hex, page size/date format/other schema-supported fields |
| SignaturePad | Typed, draw, upload/paste, undo, clear, pointer/touch; validate asset size/type |
| InvoicePreview | Responsive HTML preview matching PDFKit templates; mobile edit/preview tabs |
| PdfDownload / SavedPdfPreview | Authenticated fetch of actual PDF, safe blob URL, loading and errors |
| LifecycleActions / TrashTable | Publish/duplicate/archive/restore where allowed, confirmation and expiry handling |
| ThemeProvider / AuthProvider | User theme, session bootstrap, logout isolation |
| EmptyState / ErrorState / Skeleton | Honest UI states; accessible status and retry |

### 3.1 Image generation and visual asset quality (mandatory)

- Use ChatGPT’s own highest-quality image generation model available in the agent’s environment for genuinely necessary original website imagery. Use the native image-generation capability rather than inventing an API integration, buying credits, or substituting generic stock imagery or another provider without approval.
- Generate only assets that materially improve the approved design: for example, a carefully art-directed hero visual or supporting editorial imagery where an actual product preview alone is insufficient. Prefer real rendered InvoiceSide interface screenshots, HTML/CSS and Lucide icons for product demonstrations, dashboards, invoice templates, controls and diagrams. Never use generated images to simulate working UI or fabricated product capabilities.
- Preserve the supplied logo and DORIO design reference exactly. Do not regenerate the logo, copy the reference website’s imagery or introduce a new visual identity.
- Art-direct each necessary image to fit the approved cobalt/electric-blue, black, white and acid-lime palette, premium editorial typography direction and professional SaaS positioning. Favor intentional composition, believable materials and lighting, restrained detail, clean silhouettes and sufficient negative space for responsive layouts. Avoid AI slop: distorted geometry, illegible text, fake interface screenshots, random objects, gratuitous gradients, glossy generic 3D blobs, visual clutter, watermarks and inconsistent aesthetics. Keep text and CTAs as accessible live HTML, not baked into images.
- Plan the asset purpose, placement, aspect ratio and responsive crop before generating. Generate the minimum number of assets and variants necessary; reuse suitable existing assets. Inspect outputs at actual rendered sizes, reject visibly flawed images and refine only when necessary. Never use private customer documents, credentials, signatures or personal data as generation inputs.
- Save approved assets in an organized directory such as `frontend/public/images/` (adapt to actual repository structure). Use descriptive filenames, optimized WebP/AVIF where suitable, PNG where transparency or fidelity requires it, responsive dimensions, meaningful alt text for informative images and empty alt text for decorative ones. Use Next.js image optimization where appropriate; avoid unnecessary large downloads or layout shift. Record asset purpose and provenance in concise progress documentation.
- If the coding agent cannot access ChatGPT’s native image-generation capability, do not pretend to have generated images, install an unofficial tool, use a paid API, or block all implementation. Provide a short asset brief with ready-to-use ChatGPT image-generation prompts, dimensions/aspect ratios and exact destination filenames so the project owner can generate the required images in ChatGPT and supply them. Continue with other work and explicitly mark pending imagery for later review. Do not ship low-quality placeholders as final assets.
- Verify imagery, brand consistency, responsiveness, readability, accessibility and loading performance during rendered browser review. Keep the interface professional, realistic, and free of generic AI-looking decoration.

### 3.2 First website milestone — art direction and page composition

The approved reference is the starting point, not a template to copy. Make the site recognizably InvoiceSide: confident, refined, typography-led, business-oriented and visually memorable. Use the approved cobalt, black, white and acid-lime colors with clear hierarchy. White/light sections provide breathing room against the dark editorial hero. Keep the dashboard denser and quieter than the marketing site. Use a consistent spacing scale, aligned responsive grid and restrained borders. Preserve readable text sizes, sensible line lengths and generous but purposeful whitespace.

Suggested landing sequence (adapt the composition to the PRD; do not omit required content):

| Section | Composition and behavior |
|---|---|
| Header | Approved logo, compact navigation, Log In and Get Started Free; accessible responsive menu; stable header without distracting motion |
| Hero | Bold editorial headline, concise value proposition, lime primary CTA, authentic InvoiceSide invoice/editor visual; an intentional scroll-driven product reveal from the first screen |
| Product walkthrough | Show a real invoice creation/customization/preview example using clearly labeled sample data; use existing reusable document-preview primitives instead of inventing fake dashboard statistics |
| Features and workflow | Concise benefit-led layout and a clear Create → Customize → Publish/Download sequence; staggered entrance or subtle scroll progress where useful |
| Template showcase | Accurate examples of Classic, Modern, Minimal, Executive, Creative and Editorial; check available metadata and entitlement gates; do not invent premium functionality |
| Benefits and pricing | Two clearly differentiated Free Forever / $6 Pro options using confirmed features and pricing; checkout disabled until verified; no fabricated testimonials or urgency |
| FAQ, final CTA, footer | Useful, accurate copy; accessible disclosure controls; complete navigation, legal and contact links |

Implement Home, About, Contact, Pricing, Privacy and Terms according to the PRD. Use truthful marketing copy, actual routes and accessible actions; no generic filler, fake trust badges, invented customers or misleading product claims. Privacy/Terms are review drafts until approved. First milestone should be a working public site, not a screenshot, wireframe or animation prototype alone. The initial product demonstration may use a clearly labeled synthetic sample; authenticated pages must not treat samples as live data. Do not expose unfinished authenticated features as available to real users.

### 3.3 Scroll-based animation and motion system (mandatory in initial build)

**Signature animation:** Implement a scroll-linked hero/product reveal in the first frontend milestone. Start with a readable headline and CTA at normal page load. As the user scrolls, let the invoice/editor preview move from a subtly offset, scaled or lightly tilted presentation into a sharp, upright product view. Optionally use a short sticky section with natural scrolling and a restrained layered document effect. Use actual DOM/UI and approved assets. The first view must remain visually strong without animation and the final state must reveal useful product information, not decorative movement alone. Choose exact transforms and scroll distance after inspecting the design reference and rendered result; do not force excessive 3D, blank scroll gaps, or long pinned sequences.

- Use scroll progress to drive the animation (not merely an autoplay entrance labeled scroll animation). Scroll up should reverse or naturally restore the linked state. The experience should remain coherent on refresh, deep links and viewport resize. Do not hide the main CTA behind an animation gate.
- Extend motion selectively to feature-section reveals, template showcase transitions, subtle parallax of decorative layers and a product walkthrough. Use staggered section entrances sparingly; not every card, heading or paragraph needs an animation. Do not turn the site into a demo reel or a copy of an animation-library showcase.
- Add restrained micro-interactions: buttons, links, accessible menus, tab transitions, dialog open/close, toasts, selection feedback and meaningful editor state transitions. Keep text entry, invoices, financial figures and data tables stable; never delay a form submission or API action for visual effects.
- Motion defaults (design proposals, tune after inspection): control hover/focus roughly 120–200 ms; small UI state transitions 180–300 ms; section entrances roughly 300–550 ms with restrained travel and easing. Use transform/opacity for continuous scroll effects. Avoid excessive bounce, spring overshoot, perpetual animation, cursor gimmicks, moving text walls and large blur/filter animations.
- Prefer CSS for simple state transitions, native scroll primitives where appropriate and one compatible motion solution for complex scroll-linked interactions. Inspect existing dependencies before choosing a library. If a library is justified, use an already-supported Motion/Framer Motion or verified GSAP ScrollTrigger integration, not both by default. Check current package names, versions, compatibility, peer dependencies and license terms before adoption. Do not add Lenis or custom smooth scrolling merely for cosmetic reasons; normal browser scrolling should remain the default. If a later owner-supplied component genuinely requires a different library, evaluate it in isolation before adding it.
- In Next.js, keep marketing content server-renderable where possible; isolate interactive animation wrappers as Client Components. Avoid hydration mismatches, browser globals in server components and layout-dependent effects before mount. Use refs, scoped effects and cleanup for observers, animation instances, event listeners and requestAnimationFrame. Refresh measurements responsibly after layout changes. Avoid global animation configuration that conflicts with future components.
- Preserve native scrolling, keyboard navigation, focus, anchor links, scroll restoration and touch gestures. No scroll hijacking or trapped sticky sections. Respect `prefers-reduced-motion`; provide a static, fully functional layout without parallax, scroll scrubbing, unnecessary sticky behavior or hidden content. On touch and narrow screens use a lighter scroll effect or a simple reveal if the full hero is unsuitable; do not sacrifice responsiveness to reproduce a desktop animation.
- Keep content visible and usable with JavaScript disabled or motion initialization delayed where practical. Reserve product-preview dimensions; do not cause layout shift or horizontal overflow. Lazy-load nonessential visuals/animation code, avoid unnecessary per-frame React state updates and avoid persistent `will-change` across the whole page. Protect LCP, INP and CLS targets from the PRD. Prefer stable performance over heavier effects; aim for smooth 60 fps on capable devices, not an unverified guarantee.
- Verify in real browser sessions at desktop, tablet and mobile widths. Scroll slowly and quickly in both directions; inspect beginning, midpoint and end of the hero, resize and navigate away/back, test reduced motion, keyboard and touch. Look for flashes, jank, overlapping text, inaccessible controls, blank scroll gaps, clipped content, hydration warnings and console errors. Capture rendered screenshots and, where the tooling supports it, short recordings or performance traces. A static screenshot alone cannot verify motion quality. Document what was actually tested and any unavailable device/browser coverage.

### 3.4 Component architecture for later owner-supplied UI

- Build reusable shadcn-compatible primitives in the actual `frontend/src/components/ui/` (or repository-standard equivalent documented with the owner). Keep page-specific sections in `components/marketing/`, animation wrappers in an appropriate `components/motion/` or marketing motion folder, dashboard components in `components/dashboard/`, and feature logic/API contracts in their existing feature or shared folders. Use consistent path aliases and semantic CSS tokens.
- Keep landing sections, hero preview, template cards, navigation, pricing, FAQ and CTA independently replaceable. Keep visual layout separate from fetch logic, auth, exact monetary calculations and mutations. Components should receive typed props and callbacks, not duplicate API requests, hardcode account data or implement independent entitlement checks.
- When the owner supplies a professional component later: inspect its full code, intended placement, dependencies, props/state, providers/hooks, assets, license and responsive behavior. Map it to the existing UI tokens and accessibility standards; verify Next.js server/client boundaries and CSS compatibility. Add only needed dependencies and avoid parallel copies of UI libraries or global styles. Preserve the supplied component's intended visual behavior where consistent with the approved design; identify real conflicts rather than blindly copying code.
- Integrate future components incrementally behind the existing typed interfaces. Test the affected pages, motion lifecycle, accessibility, responsiveness, performance, auth and data behavior. Do not remove working functionality or redo the entire site. Record the component source, integration notes and actual tests in PROGRESS.md. Never claim to have integrated code the owner has not supplied.

## 4. Route and API integration matrix (provisional)

All API paths in this table are PRD candidates relative to `/api/v1`, not newly approved endpoints. Read local OpenAPI and route source; record actual method/path/schema/status and adjust. If absent, document the gap rather than inventing it. Do not append unsupported query parameters.

| Frontend route | Candidate API operations | Acceptance |
|---|---|---|
| `/`, `/about`, `/pricing`, `/privacy`, `/terms` | GET `/plans` if present | Accurate marketing, no fake checkout; legal copy draft pending review |
| `/contact` | POST `/contact` | Validation, spam/rate-limit feedback, test delivery |
| `/signup`, `/verify-email` | POST `/auth/register`, `/auth/verify-email`, `/auth/resend-verification` | No automatic verification in any environment; generic errors |
| `/login` | POST `/auth/login`, `/auth/refresh`; GET `/users/me` | Secure session restoration and protected routes |
| `/forgot-password`, `/reset-password` | POST `/auth/forgot-password`, `/auth/reset-password` | Generic responses, expiring tokens, no sensitive logs |
| `/dashboard` | GET `/dashboard/summary`, `/invoices` | Real scoped stats; no mixed-currency totals |
| `/dashboard/invoices`, `/drafts`, `/published`, `/archived` under dashboard | GET `/invoices`; POST `/invoices/:id/duplicate`, `/archive`, `/unarchive`; DELETE `/invoices/:id` | Status filtering, actions match actual permissions and lifecycle |
| `/dashboard/invoices/new`, `/dashboard/invoices/[id]/edit` | POST `/invoices`; GET/PATCH `/invoices/:id`; GET `/templates`, `/currencies`, `/business`, `/clients`; actual asset endpoints | Create one draft, safe autosave, valid customization, server totals, conflict UI |
| `/dashboard/invoices/[id]` | GET `/invoices/:id`; POST `/invoices/:id/publish`; GET `/invoices/:id/pdf` | Immutable published view, server-assigned number, authenticated export |
| `/dashboard/templates` | GET `/templates`, `/templates/:id` if supported | Actual entitlement-aware template picker; no fabricated metadata |
| `/dashboard/trash` | GET `/trash/invoices`; POST `/trash/invoices/:id/restore`; DELETE `/trash/invoices/:id` | Previous status restored, expiry enforced, retention holds honored |
| `/dashboard/clients` | GET/POST `/clients`; GET/PATCH/DELETE `/clients/:id` | Real data, validation; historical snapshots preserved |
| `/dashboard/settings/business` | GET/PATCH `/business`, actual asset endpoints | Save only supported defaults; no invented preset inheritance |
| `/dashboard/settings`, `/dashboard/settings/security` | GET/PATCH `/users/me`, session/list/revoke, password change, export/delete per actual contract; POST `/auth/logout` | Private settings, safe logout, truthful deletion hold state |
| `/dashboard/settings/billing` | GET `/plans`, `/billing/subscription`, `/billing/usage` if supported | Read-only plan/usage; no checkout until ready |

### 4.1 Adaptation to the actual existing backend (mandatory, not a redesign)

The December 13 handoff reports Express/Mongoose with Atlas transactions, Brevo STARTTLS via Nodemailer, JWT access tokens and rotating HttpOnly refresh cookies, PDFKit rendering, private raster assets with Sharp, exact BigInt monetary calculations, six templates and 165 currencies. It also reports delivery and auth integration tests. Earlier audit results differed on Atlas role scope, staging writes and test counts. Treat these as handoff claims until confirmed in the local source and current test evidence. Do not claim a verified production configuration from a summary alone.

- Confirm the actual routes, methods, request/response schemas, decimal-string representations, template IDs, plan flags, asset IDs, error envelopes and required headers. Use actual server-returned catalog data and defaults; do not hardcode a separate pricing/entitlement system or make up missing endpoints. The frontend may display friendly formatting, but the backend determines authorization, invoice numbers, totals, validation, statuses and quotas.
- Start the existing backend locally using its documented commands and safe development configuration. Use `/health` and `/ready` according to their actual response contracts. Set a non-secret frontend API base and use the existing same-origin proxy/rewrite approach if compatible. Verify cookies, CORS, origin validation and credentials in the browser; no insecure workarounds, no direct browser access to Atlas/Brevo, and no service credentials in frontend code.
- Integrate signup, verify-email, resend, login, refresh, logout and password-reset according to actual response shapes; no automatic verification or fake successful login. Use only authorized test mailboxes. If email delivery or staging permissions remain unverified, report the real blocker and keep working on independent UI modules with safe test fixtures. Never disable backend verification or broaden Atlas roles to unblock UI work.
- Use the existing business/client records and immutable invoice snapshots, server validation, currency precision, publish transactions and idempotency behavior. Adapt controls to the exact supported invoice customization fields (handoff reports fontFamily, colors including tableHeaderColor, pageSize, dateFormat, signaturePosition and footer), asset constraints, and lifecycle rules. Do not assume all reported values are accepted without inspecting schemas. No new recurring schedules, preset APIs, client portals, payment links or team features without owner approval.
- For document previews use client-rendered HTML and compare to the actual PDFKit template output; reuse browser-safe shared domain code and exact money fixtures. Fetch exported documents using the real authenticated PDF endpoint. The backend remains the authority for finalized output. No arbitrary user HTML, unauthenticated private asset URLs or fake PDF buttons.
- Validate existing plan gates (reported Free three templates/basic customization, Pro six/advanced and branding removal), display server-provided limits accurately, and keep paid checkout disabled. Do not enable features merely because a control can be rendered.
- Keep existing backend source unchanged by default. If the frontend exposes a verified contract mismatch or confirmed missing MVP requirement, first investigate and reproduce with an isolated test. Prefer adapting the frontend to valid existing contracts. For a necessary safe backend bug fix, document reason, affected contract, minimal change and regression tests; request owner approval for new APIs, business-rule changes, schema migrations or broader product extensions. Update OpenAPI and API docs only to reflect implemented behavior. Never bypass prior security patches, retention holds, session checks or entitlement rules.
- The first marketing milestone may be verified independently of external service availability, but actual functional contact/auth/editor workflows require real local or staging API tests. Label non-production fixture demonstrations explicitly; do not ship fake data or mocks as real functionality. Keep production launch on hold even if the website looks complete.

## 5. Editor implementation and financial correctness

Desktop split editor and live preview; tablet layout adjusts; mobile editor/preview tabs with persistent primary action. Template switching preserves invoice content. Draft creation uses actual API; draft ID distinct from official number. Store financial input as decimal strings or exact minor-unit representations expected by API, not JS float. Reuse shared money logic if browser-safe, otherwise implement tested preview equivalent to backend BigInt rational half-up rounding; server remains authoritative. Test zero/two/three decimal currencies, fractional quantities, fixed/percentage discounts, tax rounding, large values and invalid input. Changing currency never implies FX conversion. Tax is manual; no claim of automatic legal compliance.

Autosave: debounce about 1–2 seconds; serialize writes for one draft, coalesce latest edits, show saving/saved/error; use actual optimistic version mechanism, handle conflicts without overwriting remote state; guard navigation with unsaved changes; flush valid edits before publishing. Use explicit idempotency support where provided and prevent repeated publish submissions. On publication, reconcile official number and totals, invalidate lists and usage. Never silently modify published snapshots. Duplicate creates a draft with a new official number only on publication.

Live preview is client-rendered HTML, not a fresh server PDF on every keystroke. PDFKit output is authoritative for saved/exported document. Do not assume `/pdf?preview=1` exists or that an iframe can attach bearer authorization. If saved PDF preview is supported, fetch through authenticated API, validate response, create a temporary object URL, revoke on change/unmount/logout; use safe preview or fallback download. Verify actual draft PDF behavior and labeling; never send private PDF content to third parties. Compare all six templates to real PDF output; document discrepancies in fonts, layout and scripts instead of promising pixel parity without evidence.

## 6. Security and integration requirements

- Memory-only access tokens; HttpOnly refresh cookies; no token persistence in localStorage/sessionStorage or URLs except contract-defined one-time verification/reset links. Do not log those links. Same-origin API routing preferred; confirm CORS, credentials, origin checks and cookie paths. Never disable TLS or verification for convenience.
- Single-flight refresh, no refresh loops or blind replay of unsafe writes; handle expiry and revoke/clear query caches and private blob URLs on logout/account switch. Backend remains authorization authority. Protect private routes and disable public caching/indexing of private data. Avoid treating browser route guards as access control.
- Render untrusted text safely; validate URLs, colors, font/template IDs and uploads; no arbitrary user HTML. Validate PNG/JPEG against actual server limits (handoff says 2 MB/2000 px); never trust MIME alone. No secrets in NEXT_PUBLIC variables, bundles, screenshots, logs, tests or commits.
- Handle 401, 403, 404, 409, 410, 413, 415, 429 and server failures according to actual API. Never reveal account existence. Show useful, non-leaking errors.
- Keep paid checkout, production deployment, and destructive retention actions disabled until approved. Use authorized test accounts and disposable local/staging data. Do not run destructive tests on production or shared persistent data.

## 7. Milestones and acceptance gates

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0: Baseline | Read PRD and contracts, verify repo, traceability checklist, identify integration gaps | Actual endpoint matrix; backend checkpoint; no unnecessary backend rewrites; record verified backend limitations |
| 1: Foundation | Next.js setup, tokens, typography, reusable UI primitives, motion architecture, API types/client/providers, responsive shells | Lint/typecheck/build, basic routing/theme checks, contrast review, reduced-motion baseline |
| 2: Marketing — FIRST website milestone | Complete professional landing with scroll-linked hero, restrained section motion and reusable components; About, Contact, Privacy, Terms, Pricing; necessary visual assets | Real desktop/tablet/mobile browser inspection and scroll testing; reduced-motion fallback; working navigation/CTAs; contact tested where services allow; no false marketing |
| 3: Authentication/dashboard | Email auth flows, session handling, dashboard/table, business/client selection | Browser flow with isolated accounts; no private data after logout; empty/loading/error states |
| 4: Invoice editor | Templates, exact preview, autosave, line items, currencies, taxes, styling, signatures | Draft round-trip, all supported templates, conflicts/retries, monetary fixtures, mobile workflow |
| 5: Lifecycle/settings | Publish, PDF, archive, trash, restore, account and business/client settings | Official numbering and quotas; immutable view; valid PDF; recovery and entitlement gates |
| 6: Verification | E2E, API regression, accessibility, visual refinement, security/performance | Evidence for core user journey, two-account isolation, relevant CI passes; remaining blockers documented |

After Phases 0–2, present the rendered website, scroll-animation verification and remaining integration tasks as the first milestone. Do not wait for future UI components; continue the remaining MVP phases unless the owner requests a design checkpoint. After each phase run relevant lint/typecheck/tests/build; inspect rendered screenshots at representative widths (e.g. 390, 768, 1440 px), light and dark. Test keyboard navigation, focus, reduced motion, form errors, touch, contrast and screen reader labels. Use browser-based E2E where available and visual comparisons of all templates, multi-page PDFs, long addresses, currency glyphs and signatures. Target PRD performance goals; report measured data separately from goals. No fake passing tests or disabled protections.

## 8. Handoff and usage efficiency

Maintain `docs/FRONTEND_PLAN.md`, `docs/PROGRESS.md`, and a concise frontend PRD/API traceability checklist. Store exact test commands, results, changed files, remaining gaps and next action. Use targeted file inspection, exclude secrets/build artifacts/node_modules, reuse verified implementation and avoid repeated PRD ingestion in the same context. Use Medium reasoning for routine UI and High for security-sensitive auth, exact money, complex editor state and unresolved debugging; no need to use maximum reasoning throughout. Use Git checkpoints after verified milestones. Do not overwrite existing documentation without reviewing it. Continue from last verified state after session compaction.

## 9. Production release gates (not part of starting frontend)

Reconcile latest integration evidence with earlier audit. Confirm scoped Atlas user and network access, controlled staging write workflows, actual verification/reset delivery, backups and restore, monitoring/alerts, distributed rate limiting, appropriate file storage and PDF language coverage, and approved retention/account-erasure policy. Complete independent security review and legal review as applicable. Billing provider and checkout remain disabled until independently validated. Do not mark commercially launch-ready solely because frontend or local integration tests pass.

## 10. Agent execution instruction

Use the existing repository and the complete PRD as source of truth. Read and validate this plan against actual OpenAPI and source. Start Phase 0, then implement Phases 1–2 as the first polished website milestone, including the scroll-linked hero from the outset. Continue the remaining backend-integrated MVP phases in order, producing working UI rather than a plan alone. Keep later owner-supplied UI components easy to integrate; do not invent or wait for them. Document mismatches and seek approval for new scope. Preserve backend security controls, confirmed product requirements, exact branding and pricing boundaries. Do not deploy. Prioritize professional UI/UX, correctness, security, accessibility, and token-efficient progress.


---

## 11. Owner-approved 12-section Laravel/21st.dev reference — mandatory landing-page integration

This is the latest owner direction for the marketing website. It extends, not replaces, the complete PRD and Sections 0–10 of this plan. The owner wants the professional visual composition, section richness, spacing, responsive behavior and motion of the twelve supplied captures, adapted to InvoiceSide, using the previously approved InvoiceSide palette. The original capture prompt is reproduced unchanged in Appendix B below, including every URL, wrapper, import example and instruction. Where earlier design suggestions differ, use the twelve captures as the primary landing-page composition reference, the existing DORIO reference for complementary art direction, and the approved InvoiceSide logo and palette for identity. Do not arbitrarily simplify, remove, merge, downgrade, reorder or omit any captured section. Retain all existing PRD pages, features, security requirements and launch restrictions.

### 11.1 Reference inventory and mandatory acquisition

- Read the complete PRD, this complete plan and Appendix B. Inspect every owner-supplied relevant reference image, screenshot, asset, document and component in the project. Distinguish the approved logo from rejected versions; do not mistake screenshots of SMTP, Atlas or unrelated setup screens for design references. The agent cannot access images from a prior chat unless the owner makes them available in the workspace.
- The twelve original source ZIP, screenshot and preview URLs are listed verbatim in Appendix B. Retrieve each source ZIP and screenshot; inspect each preview. Record status and provenance for all twelve. If a required link is unavailable, report the exact failed URL and request the relevant ZIP or screenshot from the owner; do not invent missing source or claim a capture was reproduced. Continue other independent work where possible.
- Inspect archive paths before extracting; reject unsafe paths, symlinks and unexpected executables. Inspect source, imports, embedded scripts, remote assets, licenses and provenance before executing any downloaded code. Do not blindly run captured Vite scaffolding, package scripts or unknown scripts. Preserve all legitimate section assets and files needed for integration. Review reuse permissions for code, fonts, images, trademarks and third-party content; if reuse is not authorized, preserve the visual intent through a permitted equivalent and disclose the limitation. Do not republish Laravel customer identities or copyrighted marketing assets as InvoiceSide endorsements.
- Copy the complete `src/section/` directory from each permitted archive into `frontend/src/sections/<folder>/` (or the equivalent existing Next.js frontend source root). Preserve the original section folder names and wrapper classes for integration traceability. Do not copy or initialize the Vite scaffold. Keep all twelve sections distinct, in the exact relative order given by the original capture prompt.

### 11.2 Exact section coverage and product adaptation

The mapping below is the proposed product-specific content treatment for the owner-requested adaptation. Preserve each captured section's visual hierarchy, spatial composition, component density, typography scale, interaction patterns, media placement, and motion as closely as the approved identity and accessibility permit. Adapt the words, imagery, data and actions to real InvoiceSide features, rather than pretending that Laravel's products belong to InvoiceSide. Keep every section and its substantive visual structure. These are suggested content directions, not new approved product features or verified claims.

| # | Original section / folder | InvoiceSide treatment |
|---|---|---|
| 1 | Navigation / `navigation` | Approved InvoiceSide logo, product/features, templates, pricing, about/contact, login and Get Started Free. Preserve navigation composition, responsive menu, interaction quality and actual route behavior. |
| 2 | Hero / `hero` | InvoiceSide editorial headline and value proposition, working CTAs, real invoice/editor showcase. Match captured composition, layering and motion; add the mandatory genuine scroll-progress-driven product reveal from Section 3.3 without degrading the captured experience. |
| 3 | Customer logos / `customer-logos` | Retain the logo-strip layout and rhythm. Until the owner provides authorized genuine customer logos, use a truthful audience/use-case strip (freelancers, agencies, consultants, small businesses) with original icons, not fake clients or endorsements. |
| 4 | AI-enabled framework introduction / `ai-enabled-framework` | Preserve introduction layout, editorial scale and media treatment. Explain the create-customize-publish-download workflow with an authentic product demonstration. Do not advertise AI invoice generation unless it exists and is approved. |
| 5 | Framework features / `framework-features` | Preserve the captured feature composition, cards, visual hierarchy and interactive detail. Showcase confirmed invoice features: templates, fonts/colors, exact totals, manual taxes and discounts, currencies, auto numbering, signatures, PDF and invoice management. |
| 6 | Cloud deployment and preview / `cloud-deployment-and-preview` | Use the same visual storytelling for secure account-based invoice management, live preview, draft autosave and published PDF output. Avoid unverified infrastructure or security guarantees. |
| 7 | Nightwatch and front-end integrations / `nightwatch-and-front-end` | Preserve both captured content/visual blocks and any meaningful interactions. Explain lifecycle, archiving, recovery, reusable business/client information and signature/template customization as appropriate. Do not advertise unavailable integrations or Laravel services. |
| 8 | Create without limits / `create-without-limits` | Keep the original editorial scale and creative composition. Showcase supported template variations, currency-aware documents and brand customization. Clearly respect plan limits; never imply free unlimited publication. |
| 9 | Developer testimonials / `developer-testimonials` | Preserve the testimonial section's layout, card density and motion. Use genuine approved customer testimonials only if supplied; otherwise use clearly labeled illustrative use cases or workflow benefits in the same structure, with no invented quotes, customer portraits, star ratings or endorsements. |
| 10 | Amsterdam community event / `amsterdam-community-event` | Preserve its large media-led feature/CTA layout. Adapt to a real InvoiceSide product walkthrough, a template showcase or an editorial story about freelancers and small businesses, using original/authorized imagery. Do not invent an event, location, conference, dates or attendance. |
| 11 | Footer links and newsletter / `footer-links-and-newsletter` | Retain link-group composition and newsletter area. Map links to real PRD routes, legal pages and contact. Implement newsletter opt-in only if explicitly approved and backed by a real consent-aware endpoint; otherwise retain the visual area as an honest contact or Get Started CTA, with no fake subscribe success. |
| 12 | Laravel wordmark / `laravel-wordmark` | Preserve the dramatic oversized closing-wordmark composition and spacing. Replace Laravel identity with the approved InvoiceSide wordmark treatment, using correct proportions and colors; do not redesign the approved brand logo. |

All twelve wrappers must exist and be visually represented. Preserve the reference order; add any missing original PRD marketing requirements (including pricing comparison, FAQ, final CTA, full template showcase and how-it-works content) in the closest compatible section or as additional distinct sections before the footer, without removing any captured content block or changing the twelve sections' relative sequence. Preserve every other public route and authenticated dashboard/editor workflow from the PRD. The reference is a landing-page design, not a replacement for the product's application architecture.

### 11.3 Brand and implementation priorities

- Use the previously approved InvoiceSide colors, not Laravel red: `#0734DB`, `#1260F8`, `#DDF747`, `#08090D`, `#FFFFFF`, `#F5F6F8`, `#14161C`, `#737780`, `#060D3D`. Map the original color roles to these semantic tokens. Preserve contrast, hierarchy, composition and richness; do not flatten the design into a generic card template. Use PRD typography and approved logo, preserving reference type scale, weight, rhythm and spacing; verify licenses before adopting captured fonts. Use authentic product UI, real rendered screenshots, and native ChatGPT image generation only for necessary original assets as specified in Section 3.1.
- Keep React, Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui, Lucide, and the existing supporting libraries. Port capture code rather than installing Vite or replacing the backend. Convert `.jsx` to typed `.tsx` and `.js` to typed modules where practical, or use a narrowly scoped documented `allowJs` compatibility bridge without weakening strict TypeScript for application code. Preserve the captured behavior and full asset set. Resolve `?raw` imports through reviewed static modules or a compatible Next.js mechanism; do not render untrusted captured HTML or execute embedded third-party scripts. Remove reference analytics, tracking scripts and external calls not needed for InvoiceSide.
- Respect Next.js server/client boundaries: retain server-renderable marketing content wherever possible; add `use client` only where required for state, effects, browser globals or motion. If a browser-only capture requires `next/dynamic` with `ssr: false`, put it behind an appropriate Client Component boundary. Do not disable SSR for the entire site. Prevent hydration mismatch and avoid importing browser-only modules on the server.
- Follow the original CSS scoping instructions: isolate each `<folder>-root` wrapper; scope global html/body/:root/* and reused class selectors, namespace custom keyframes and every reference to them, restore required browser defaults locally against Tailwind Preflight. Keep font declarations and keyframe definitions appropriately global/namespaced. Use `@scope` where supported by the target toolchain/browser matrix, or equivalently robust CSS modules/prefixed selectors where necessary. Test negative z-index layers, stacking, popovers, sticky positioning, overflow, portals and responsive behavior. No global resets or selectors that break other sections or the dashboard.
- Inspect imports and existing manifests before installing anything. Add only necessary verified packages, check official versions/peer compatibility/security advisories and preserve reproducible lockfiles. Prefer the already-compatible animation system; do not introduce duplicate runtime libraries unless the capture genuinely requires them and the tradeoff is documented. Preserve the captured motion and add the required scroll-driven hero, reduce layout shifts, defer below-fold heavy assets, clean up observers/listeners/animation timelines, and preserve native scrolling and reduced-motion behavior.
- Adapt every actual product interaction to verified existing backend contracts. Use real authentication, email verification, protected data, authoritative exact monetary calculations, plan gates, invoice publication, PDFs and trash recovery. Use labeled synthetic sample data only for public demonstrations, not fake live account data. Never bypass previous security fixes, add unapproved backend endpoints, or enable paid checkout/production deployment. If a real contract gap blocks a confirmed requirement, document it and apply the smallest justified, tested correction under existing PRD rules.
- Keep independently replaceable sections and typed component boundaries so owner-supplied UI components can be integrated later. Do not wait for them. Optimize without reducing visual quality or dropping any requested behavior. Preserve all original plan testing, accessibility, security, image, performance and token-efficiency requirements.

### 11.4 Reference traceability and acceptance gates

Maintain a twelve-row reference coverage matrix in progress documentation with: source folder, source URL, screenshot/preview reviewed, assets accounted for, wrapper implemented, InvoiceSide content mapping, mobile layout, animation behavior, accessibility check, visual comparison and unresolved deviations. Include separate PRD page/feature coverage. Open the actual site and compare each rendered section side by side with its provided screenshot at comparable dimensions. Inspect live previews to match motion and interactive states; record intentional changes for palette, branding, truthful product content, security, responsiveness, licensing or accessibility. Do not silently accept visual regressions or simplify sections. Test full-page composition and section order at desktop/tablet/mobile, both scroll directions, keyboard navigation and reduced motion. Run lint, typecheck, relevant tests, and production build; inspect console errors, hydration, overflow, stacking and performance. Report unavailable sources and unverified behavior honestly. Keep launch on hold.

---

## Appendix B — Original owner-supplied Laravel capture prompt (verbatim)

The following is the exact source text supplied by the owner. It is retained for full fidelity and traceability, including the original Laravel terminology and all 36 URLs. Apply the InvoiceSide-specific adaptation above; the source's permission to adapt the brand is now exercised by the owner. The original React/Vite-style import example is reference material, not authorization to change the Next.js stack. No previous PRD or frontend requirement is removed.

Rebuild the Laravel website (https://laravel.com/) in my React project from these 12 captured sections, top to bottom. Match the captured look exactly: layout, spacing, fonts, colors, images, responsiveness and motion. Only adapt them to my brand if I ask.

Each section's ZIP is its complete source. For every section:

1. Download the ZIP of each section and copy its whole src/section/ folder into my project as src/sections/<folder>/. Copy every file in it (.jsx, .js, .css, .json, .svg, .html, images). Skip the rest of the ZIP: it is the Vite scaffold the capture was built in.
2. Render the sections in this order, each inside a wrapper with its own class:
```jsx
import Navigation from "./sections/navigation/App.jsx"
import "./sections/navigation/style.css"
import Hero from "./sections/hero/App.jsx"
import "./sections/hero/style.css"
import CustomerLogos from "./sections/customer-logos/App.jsx"
import "./sections/customer-logos/style.css"
import AiEnabledFramework from "./sections/ai-enabled-framework/App.jsx"
import "./sections/ai-enabled-framework/style.css"
import FrameworkFeatures from "./sections/framework-features/App.jsx"
import "./sections/framework-features/style.css"
import CloudDeploymentAndPreview from "./sections/cloud-deployment-and-preview/App.jsx"
import "./sections/cloud-deployment-and-preview/style.css"
import NightwatchAndFrontEnd from "./sections/nightwatch-and-front-end/App.jsx"
import "./sections/nightwatch-and-front-end/style.css"
import CreateWithoutLimits from "./sections/create-without-limits/App.jsx"
import "./sections/create-without-limits/style.css"
import DeveloperTestimonials from "./sections/developer-testimonials/App.jsx"
import "./sections/developer-testimonials/style.css"
import AmsterdamCommunityEvent from "./sections/amsterdam-community-event/App.jsx"
import "./sections/amsterdam-community-event/style.css"
import FooterLinksAndNewsletter from "./sections/footer-links-and-newsletter/App.jsx"
import "./sections/footer-links-and-newsletter/style.css"
import LaravelWordmark from "./sections/laravel-wordmark/App.jsx"
import "./sections/laravel-wordmark/style.css"

export default () => (
  <>
    <div className="navigation-root"><Navigation /></div>
    <div className="hero-root"><Hero /></div>
    <div className="customer-logos-root"><CustomerLogos /></div>
    <div className="ai-enabled-framework-root"><AiEnabledFramework /></div>
    <div className="framework-features-root"><FrameworkFeatures /></div>
    <div className="cloud-deployment-and-preview-root"><CloudDeploymentAndPreview /></div>
    <div className="nightwatch-and-front-end-root"><NightwatchAndFrontEnd /></div>
    <div className="create-without-limits-root"><CreateWithoutLimits /></div>
    <div className="developer-testimonials-root"><DeveloperTestimonials /></div>
    <div className="amsterdam-community-event-root"><AmsterdamCommunityEvent /></div>
    <div className="footer-links-and-newsletter-root"><FooterLinksAndNewsletter /></div>
    <div className="laravel-wordmark-root"><LaravelWordmark /></div>
  </>
)
```
3. Install the npm packages the section files import that my project lacks.
4. Scope every section's CSS. This is required: each stylesheet sets global body, html and * rules and reuses class names (.primary, .hidden) that collide across sections. In each section's CSS files, wrap everything except @font-face and @keyframes in `@scope (.<folder>-root) { ... }`, change html, body and :root selectors to :scope, prefix @keyframes names (and their uses) with the folder name, and give each wrapper `isolation: isolate` so layers with a negative z-index stay above its background.
5. If my project uses Tailwind or another CSS reset, it strips browser defaults the section relies on (list markers, heading sizes, margins, img max-width). Restore them inside the wrapper, for example `:where(.<folder>-root) :where(ol, ul) { list-style: revert; margin: revert; padding: revert }`.
6. `?raw` imports (import markup from "./hero.html?raw") only work in Vite. Elsewhere, turn each such file into a JS module that exports its contents as a string, or use the bundler's raw loader.
7. In a TypeScript project, enable "allowJs" (or rename the .jsx files to .tsx). In Next.js, add "use client" to the section components and load them with next/dynamic and ssr: false if they touch window or document.
8. Open the page and compare each section with its screenshot side by side; fix every difference.

## 1. Navigation

Folder: src/sections/navigation/, wrapper class: navigation-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/preview.html

## 2. Hero

Folder: src/sections/hero/, wrapper class: hero-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/preview.html

## 3. Customer logos

Folder: src/sections/customer-logos/, wrapper class: customer-logos-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/preview.html

## 4. AI-enabled framework introduction

Folder: src/sections/ai-enabled-framework/, wrapper class: ai-enabled-framework-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/preview.html

## 5. Framework features

Folder: src/sections/framework-features/, wrapper class: framework-features-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/preview.html

## 6. Cloud deployment and preview environments

Folder: src/sections/cloud-deployment-and-preview/, wrapper class: cloud-deployment-and-preview-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/preview.html

## 7. Nightwatch and front-end integrations

Folder: src/sections/nightwatch-and-front-end/, wrapper class: nightwatch-and-front-end-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/preview.html

## 8. Create without limits

Folder: src/sections/create-without-limits/, wrapper class: create-without-limits-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/preview.html

## 9. Developer testimonials

Folder: src/sections/developer-testimonials/, wrapper class: developer-testimonials-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/preview.html

## 10. Amsterdam community event

Folder: src/sections/amsterdam-community-event/, wrapper class: amsterdam-community-event-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/preview.html

## 11. Footer links and newsletter

Folder: src/sections/footer-links-and-newsletter/, wrapper class: footer-links-and-newsletter-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/preview.html

## 12. Laravel wordmark

Folder: src/sections/laravel-wordmark/, wrapper class: laravel-wordmark-root
Source ZIP: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/source.zip
Screenshot: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/original.png
Live preview: https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/preview.html

If you cannot download these URLs, ask me to attach the ZIPs. Do not invent missing source or assets.
