# InvoiceSide frontend verification

Local and staging work only. Checkout and deployment remain disabled.

## Reference coverage

All 36 resources downloaded. The links in each row point to the supplied originals. Each archive passed path, symlink and executable checks. Only section files were extracted for inspection outside the app. Every preview ran in an isolated browser with external requests blocked, so remote fonts and imagery were assessed from the supplied PNGs. Each desktop section was compared beside the supplied capture. The 1440, 768 and 390 px layouts were rendered in Chrome. Wrapper order, keyboard navigation, motion reduction, touch emulation, page overflow and automated accessibility checks are covered by the browser suite. These checks do not certify accessibility or device compatibility.

| Section and ZIP | Sources checked | Source files reviewed | Original implementation and intentional differences |
|---|---|---|---|
| 1. [navigation](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/01-section/preview.html) | App.jsx, main.jsx, source-data.json, style.css | Logo, menu, keyboard search, login and signup |
| 2. [hero](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/02-section/preview.html) | App.jsx, hero.svg, main.jsx, style.css | Invoice stack and circuit lines, reversible scroll, timed/manual template selection |
| 3. [customer-logos](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/03-section/preview.html) | App.jsx, logos.json, main.jsx, style.css | Audience strip with icons, pause on focus or hover |
| 4. [ai-enabled-framework](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/04-section/preview.html) | App.jsx, main.jsx, style.css | Keyboard switch between signed and custom wording |
| 5. [framework-features](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/05-section/preview.html) | App.jsx, examples.json, main.jsx, style.css | Eight working customization controls and two sample views |
| 6. [cloud-deployment-and-preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/06-section/preview.html) | App.jsx, badges.json, graphics.js, main.jsx, style.css | Autosave and publication panels with dashed connections and PDF track |
| 7. [nightwatch-and-front-end](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/07-section/preview.html) | App.jsx, integrations.svg, main.jsx, style.css | Sample dashboard table and offset profile tabs |
| 8. [create-without-limits](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/08-section/preview.html) | App.jsx, main.jsx, style.css | Large two-line invitation and paired actions |
| 9. [developer-testimonials](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/09-section/preview.html) | App.jsx, main.jsx, style.css | Seven use cases in the asymmetric grid, no endorsements |
| 10. [amsterdam-community-event](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/10-section/preview.html) | App.jsx, main.jsx, style.css | Original worktable image, swipe and invoice walkthrough |
| 11. [footer-links-and-newsletter](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/11-section/preview.html) | App.jsx, links.json, main.jsx, style.css | Four navigation groups, support contact replaces newsletter and CAPTCHA |
| 12. [laravel-wordmark](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/source.zip) | [PNG](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/original.png) · [Preview](https://assets.21st.dev/sites-v1/published/1951ced0bb1c8ca7233beae3c4116444af295132c1204116f89f36d56e972ebd/12-section/preview.html) | App.jsx, main.jsx, style.css | Oversized approved logo with its original proportions |

The ZIPs did not include a per-section reuse license. The [21st terms](https://21st.dev/terms) distinguish components from previews and associated media. No permission for these particular third-party capture assets was established. Original TSX in each named folder implements the corresponding layout and interaction with an isolated `<folder>-root`. No captured source, external media, fonts, raw HTML, analytics or storage shims are bundled. The app uses original scoped styles under `.market`, reusable styles for shared panels and namespaced animation names. Differences include dark navigation and hero, a real invoice instead of the Laravel cube, truthful examples, domain-specific menus, native scroll snapping, limited motion, adapted typography and wrapping, and product-specific footer links. No pixel identity claim. The roadmap stays in [the supplied plan](FRONTEND_PLAN.md).

The exact owner PNG is served in a cropped CSS viewport and the favicon crops its icon. The editorial photo in `frontend/public/images/studio.webp` was generated with native ChatGPT image generation, optimized to WebP and served through Next Image. No customer material was used. Inter and Barlow Condensed come from Fontsource. PDFKit’s local Noto and Caveat fonts are accompanied by their OFL licenses and lightweight Latin WOFF subsets. The document preview uses the same fonts, content order and template colors as the server. All six synthetic samples were compared side by side with local PDFKit renders. They share one underlying design. Minor vertical gaps, wrapping, and pagination can differ. On-screen preview is continuous. Final PDFs are authoritative.

[Desktop](frontend-preview/invoice-1440.webp) · [Tablet](frontend-preview/invoice-768.webp) · [Phone](frontend-preview/invoice-390.webp)

## Route and contract matrix

All paths below are relative to `/api/v1`. See [OpenAPI](openapi.json) for the request shapes and [API guide](API_DOCUMENTATION.md) for status codes and retention.

| Page | Backing operations and boundary |
|---|---|
| Home, About, Pricing, Privacy, Terms, Contact | GET plans, POST contact. Marketing demos use labeled synthetic data. Draft legal text requires review. No paid action. |
| Signup, verification, login, forgot/reset | POST auth/register (202), verify-email with password, resend-verification, login, refresh, logout, forgot-password, reset-password. One-time links removed from browser history after hydration. |
| Dashboard | GET users/me and dashboard/summary. Bearer credentials in memory, rotating HttpOnly cookie, serialized refresh, per-workspace query cache. |
| All invoices, drafts, published, archived | GET invoices with issue-date, currency, client/number search, status, pagination and currency-specific amount sorting. |
| Templates and new | GET templates, business. POST invoices with idempotency key. Publication reserves the official number. |
| Edit and detail | GET/PATCH invoices/:id, POST publish, duplicate, archive, unarchive, DELETE to trash, authenticated GET pdf. Full saved versions and exact totals come from Express. Debounced sequential changes, conflict handling and a continuous live preview. |
| Currency, tax and style | GET currencies, templates, users/me/plan-limits. Shared precision and pure backend BigInt calculations, fixed/percentage discounts and manual exclusive tax. Current plans identify basic/advanced customization without a per-field restriction list. Only explicit template and branding gates are applied. |
| Signature and logo | POST uploads with raw PNG/JPEG, authenticated GET uploads/:id. Saved signatures GET/POST/DELETE. Typed, drawn, pasted and uploaded marks are visual only. |
| Trash | GET trash/invoices, POST restore, DELETE with explicit confirmation for drafts. Finalized records stay on hold. |
| Clients and business | GET/POST/PATCH/DELETE clients and GET/PATCH business. Invoice lookup from a client is by name, so namesakes may appear. Optional contact values can now be cleared using null. |
| Settings, security and billing | PATCH users/me for preferences and name, paged section export, session revocation, change-password, pending deletion, GET billing/usage and billing/subscription. No checkout. |

## Run locally

Use a supported Node LTS and the root npm workspace. Use only an isolated database and SMTP service. The normal development defaults are http://localhost:3000 and http://127.0.0.1:5001. Set Express APP_URL and CORS_ORIGINS to the exact web origin. Set API_ORIGIN and APP_ORIGIN in frontend/.env.local when overriding ports. They are build-time configuration. Keep service credentials in Express only.

```sh
npm ci
npm run dev:backend
# In another terminal
npm run dev:frontend
```

For isolated QA, supply a loopback replica-set URI with no database name. The browser command requires local Chrome or a Playwright browser. It builds the frontend for test ports 3102 and 5102, starts disposable services and tears them down. Build again with the intended API origin before using the normal start command.

```sh
export INVOICESIDE_TEST_MONGO='mongodb://127.0.0.1:27192/?replicaSet=invoicesideAudit'
npm run lint
npm run typecheck
npm test
npm audit --audit-level=high
CHROME_CHANNEL=chrome npm run e2e -w frontend
npm run build:frontend
```

## Evidence and limits · 14 December 2026

- Local runtime Node 26.11.1. Checked release and package advisory information online and confirmed direct versions, peer dependencies, dates and licenses with npm. Clean temporary `npm ci --ignore-scripts` and audit passed. Next 16.5.1, React 19.3.1, Tailwind 4.3.5, TypeScript 7.0.2. Next uses its Webpack option because the initial local Turbopack build stalled. Both app and Express builds passed.
- 17 backend tests and seven frontend tests passed with no skips, including cross-account controls, currency precision, arithmetic, stale writes, quota, multi-page rendering and profile field clearing. The four Playwright cases passed with headless Chrome and a separate test inbox and database per journey. The mail sink relays only synthetic one-time tokens over a child process channel. Tests receive no production secrets.
- Browser coverage includes real verification and recovery, session restoration, profile defaults, client selection, signature typing, drawing, upload and synthetic clipboard paste, stale editor conflict and reload, PDF download, archive, unarchive, trash, restore, duplicate, logout, contact and theme switching. Accessibility checks covered keyboard navigation, reduced motion, touch emulation, automated axe checks on the home page and mobile editor plus spot checks on login, contact and pricing. This is sampled coverage. Native OS clipboard permissions, physical phones, Safari, Firefox, Edge, screen readers and production inbox delivery still need checking.
- In a single local, unthrottled Chrome sample, initial LCP at 1440 / 768 / 390 px measured 80 / 52 / 56 ms, CLS 0.00008 / 0.0013 / 0.042 and resources about 0.71–0.73 MB. These measurements do not establish field performance, p75 or INP. Hero tilt returned to its starting value at all three widths. No horizontal page overflow at these widths. Automated checks include console errors on public routes and uncaught exceptions during the main workflow.
- Keep launch on hold. Before release, verify a restricted staging Atlas identity and network, email delivery, proxy and shared rate limits, monitoring and restore drills. Confirm retention, erasure, privacy, terms, tax rounding, commercial entitlements, approved assets and PDF language coverage. Review CSP hardening for inline Next bootstrap scripts. Checkout, recurring invoices, invoice email, recipient signing and other deferred features remain unavailable. See [release gates](BACKEND_AUDIT.md).

[Editor](frontend-preview/editor.webp) · [Dark mobile editor](frontend-preview/mobile-editor.webp) · [PDF on the left and HTML on the right for each sample](frontend-preview/pdfs.webp)
