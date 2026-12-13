# InvoiceSide backend audit

**12 December 2026 — BACKEND NOT READY — CRITICAL ISSUES REMAIN**

The checkout began with an auth, account, and session foundation. This pass added the invoice lifecycle, transaction controls, profiles, private files, PDF rendering, and verification tooling. Local verification covers registration through publication, PDF download, archive, and restore. Launch still depends on retention, operating controls, and commercial decisions.

The initial work identified **10 security findings and 8 engineering gaps or defects**. All 18 received changes. Five release gates remain. The [security audit](SECURITY_AUDIT.md) records the source findings, verification, and remaining checks.

## PRD traceability

| PRD | Backend requirement | Implementation and evidence |
| --- | --- | --- |
| §§3–4, 25, 37 | Free account, plans and publication allowance | Users start free. Central plan configuration supplies the proposed values. Publication checks current plan and UTC-month usage inside the transaction. Tested a five-publication allowance, sixth rejection, plus gated template and branding behavior. Checkout, portal, payment provider and webhooks remain pending. |
| §§6–7, 23–26 | Contact, email registration, verification, login, refresh, logout, reset, password change and sessions | Auth, user and session modules use strict Zod, bcrypt, hashed grants, DB-backed sessions, Origin checks, and account/IP controls. MongoDB and synthetic SMTP tests covered registration, verification, refresh, replay invalidation, concurrent reset, and contact. Staging SMTP, proxy and operational behavior await verification. |
| §§7, 24, 26 | Account export and deletion | Owner-scoped profile and domain exports. Cross-account isolation tested. Deactivation revokes sessions and removes pending grants. Completion of erasure awaits retention policy approval. |
| §§8, 20, 23–24 | Dashboard, paging, filtering and sorting | Scoped counts and recent records. Indexed invoice lists, status/date/currency filters, client or number search, and currency-restricted amount sort. Postman exercised lists. Query plans and target workload remain unmeasured. |
| §§9–11, 14, 22, 24 | Creation, autosave, publication, duplication, archive and immutable content | Owner predicates, version checks, idempotency receipts, and snapshots. Tests covered stale writes, same-key retry, concurrency, archival and recovery. Duplication copies the saved document, clears the client association, and allocates its own number at publication. |
| §§9–10, 26 | 30-day recovery and coordinated deletion | Restore checks the deadline and preserves number and prior lifecycle state. Confirmed draft purges and repeatable bounded cleanup. Finalized invoices stay on retention hold and cannot restore after expiry. |
| §§11–13, 22, 31 | Exact totals, tax, discounts, quantities, active currencies | BigInt rational arithmetic with invoice-level fixed or percentage discount, tax-exclusive manual tax and half-up rounding. Tests cover zero, two, three, and four minor digits and bounded input. Data uses SIX List One's 165 codes with numeric minor units. Tax calculations require jurisdictional review. |
| §§14, 22, 31 | Atomic numbering and quota, no sequence reuse | Transactionally serialized owner counter, partial unique number index, and one durable usage event per invoice. Concurrent tests verified five distinct numbers, quota rejection, and idempotent replay. Backups must preserve invoices, counters and receipts together. |
| §§15, 17, 37 | Templates, customization and PDF | Six versioned display themes share a PDF layout. Colors, fonts, paper size, formatting, footer, signatures and branding use structured properties. Both A4 and Letter multi-page PDFs, text mapping and owner authorization passed. Broad script coverage, visual acceptance and workload measurement are pending. |
| §§16, 17, 26 | Typed, drawn, uploaded or pasted signatures and private images | Typed signatures and owner-scoped image-backed signatures. Drawn or pasted data enters as PNG/JPEG. Tested PNG and JPEG uploads, dimension limits, cross-account denial, reference cleanup and typed PDF rendering. Broader raster edge cases remain unverified. |
| §§18, 22, 24 | Business profile and clients | Profile defaults, client CRUD and archival, draft population and frozen snapshots. Local tests covered owner scope, defaults and snapshot preservation. Owner approval for the proposed MVP rollout remains pending. |
| §§19–26, 29, 31–33 | Architecture, security, health, persistence and CI | Node/Express/Mongoose/Zod and strict TypeScript remain. Explicit Mongo indexes, TLS validation, ping-based readiness, JSON envelopes and backend CI supplied. Hosted CI, recovery drills and production network/roles await verification. No Git metadata was present. |
| §§24, 31–32, 37–38 | OpenAPI, examples, setup and regression tests | [58-operation OpenAPI](openapi.json), [API guide](API_DOCUMENTATION.md), [setup](../README.md) and Postman fixtures. Redocly specification validation and two Postman folders passed. |
| §§2, 5–6, 27–30, 34, 36, 39 | Frontend, analytics, future expansion and pending decisions | Frontend work is outside this phase. The backend provides contact and scoped account data. Analytics, Google login, invoice email, proposals, recipient signing and other expansion routes remain disabled or absent. |

## Engineering gaps addressed

| ID | Baseline gap | Change |
| --- | --- | --- |
| E01 | Incorrect fractional quantities and component rounding | Exact rational arithmetic, boundary rounding and regression tests. |
| E02 | Incomplete currencies and silent precision truncation | SIX snapshot and strict parse/format behavior. |
| E03 | Optional env fields and boolean handling blocked normal startup | Empty optionals, strict flags, dotenv loading and fail-fast production config. |
| E04 | Runtime currency import addressed an unexported path | Public shared constants export and ordered workspace builds. |
| E05 | Core invoice, profile, file, PDF and cleanup domains absent | Versioned lifecycle, transaction controls, private resources and expiry. |
| E06 | Lint had no executable configuration | Oxlint for TS 7 source and tests. |
| E07 | Jest had zero tests and transitive advisory entries | Node test runner and real loopback MongoDB/SMTP coverage. |
| E08 | API contract, Postman fixtures, setup and CI absent | OpenAPI, Postman examples, setup and backend CI. |

## Appendix A best-practice compliance

- **Toolchain and supply chain.** Strict TypeScript, npm workspaces, lockfile, clean install and reproducible builds. CI runs lint, types, isolated database tests, audit and build. Env files, private keys and generated outputs are ignored. Git history and hosted CI verification remain open.
- **Middleware.** Request IDs, Winston, Helmet, exact CORS, early throttles, bounded parsing, route Zod and central JSON errors. Strict schemas and typed Mongo filters replace the Express 5-incompatible request sanitizer. State-changing cookie routes check Origin. Health endpoints bypass API throttles and readiness pings MongoDB.
- **Identity and authorization.** Random 256-bit opaque refresh tokens use SHA-256 digest lookups. This meets the product PRD's opaque-token design in place of a separate refresh JWT secret and bcrypt refresh hashes. Passwords use bcrypt cost 12. Ownership is enforced in the Mongo filters. Account blocking, token expiry, replay and revocation are covered in local checks.
- **Storage and scheduled jobs.** TTL indexes expire sessions, grants and attempt counters. A bounded timer and conditional writes handle eligible trash and asset cleanup. No invoice TTL bypasses the cleanup rules. Private MongoDB storage is the current local equivalent. The shared text-index example was adapted to owner-scoped escaped substring search. Performance measurement and production storage selection are pending.
- **Operational controls.** Winston and Sentry are configured with minimal context. Restricted network and Mongo roles, backup and restore, durable audit trails, hosted alert delivery, production proxy and shared rate controls need staging evidence. AES-GCM utility remains available for future approved integrations. No OAuth tokens, Socket.io, generic booking/invite flows or unrelated domain add-ons are in scope.
- **Documentation.** Endpoint contracts, versioned REST, pagination, Postman assertions and staged setup follow the blueprint. Node's built-in test runner replaces the unused Jest installation. The live Postman check covers public and invoice workflows. Interactive inbox and destructive examples are kept as explicit requests.

## Verification and dependency status

| Check | Outcome |
| --- | --- |
| Local environment | Node 26.11.1, npm 11.20.0, MongoDB Community 8.0.38, synthetic SMTP |
| Clean npm ci, lint, strict types and production JS build | Passing in a disposable copy and the working directory |
| Unit and API integration | 14 passing |
| Postman Public smoke and Invoice workflow | 16 requests and 32 assertions passed through Newman |
| API contract | Redocly specification validation passed for 58 operations |
| npm audits | Baseline 18 moderate dev entries and zero high/critical. Final complete and production-only audits reported zero. |
| Package changes | PDFKit 0.21.0 for rendering, Sharp 0.35.6 for bounded raster re-encoding, PDFKit typings, and Oxlint 1.97.0 compatible with the TS 7 toolchain. Verified all 28 direct external dependencies against official npm metadata. Kept the compatible Nodemailer type definitions already in use. Node 26.15.0 was the current LTS patch at review time. |

[Node releases](https://nodejs.org/en/about/previous-releases) · [Node patch announcements](https://nodejs.org/en/blog/release) · [SIX ISO 4217](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html) · [PDFKit registry](https://www.npmjs.com/package/pdfkit) · [Sharp advisories](https://advisories.gitlab.com/pkg/npm/sharp/) · [Caveat font license and metadata](https://github.com/google/fonts/blob/main/ofl/caveat/METADATA.pb)

## Five open release gates

1. **Retention and account erasure.** Approve jurisdictional rules, finalized-invoice disposition, customer erasure and backup expiry. Validate the handling of retention deadlines and restoration on staging.
2. **Production operations.** Verify real SMTP and monitoring, edge configuration, private MongoDB network/roles, backups and restoration, cross-replica throttles, Git provenance and hosted CI.
3. **PDF and private storage.** Approve renderer/storage choices and template designs. Extend script coverage and verify representative PDFs visually, including long fields, logos and signatures. Measure file quotas, storage capacity and resource use.
4. **Commercial rules.** Confirm quota period and limits, template and customization entitlements, and tax/rounding rules. Billing provider, billing interval, subscriptions, webhooks and paid release still need approval and implementation.
5. **Remaining verification.** Run the staging journey and workload checks, extend upload and PDF regressions, and verify durable operational audit events and the remaining Postman examples.

## Atlas and Postman verification — 13 December 2026

- Atlas connectivity, writable-primary topology, all 12 expected collections and all 31 expected indexes matched. Postman CLI 1.97.2 passed 4 requests and 8 assertions against a local API connected to Atlas, including database readiness. This run inspected metadata and public endpoints only.
- The configured Atlas database user has a broad role. The configured SMTP host rejected authentication with 535 on a TLS-authentication check. Production startup now rejects known broad built-in database roles and checks SMTP authentication with redacted errors.
- Atlas write paths, backup restoration and real email delivery require a dedicated staging database and working mail credentials. See the [updated setup](../SETUP_GUIDE.md).
- Final local verification passed 16 automated tests and 12 additional Postman invoice requests with 24 assertions. Lint, types, production build, and npm audit passed. The local write tests used an isolated replica set and synthetic SMTP.

## Targeted readiness recheck

- Updated SMTP credentials authenticated over TLS. Delivery to a real staging inbox remains to be verified.
- Atlas-backed Postman smoke passed 8 assertions and all 12 expected collections and 31 indexes matched. The configured credential still fails the production role guard. Only metadata and public endpoints were accessed.
- Restored email verification in development. Verification messages are submitted after the signup transaction commits. SMTP connections to non-loopback hosts now require TLS.
- Final local results were 16 automated tests and 24 Postman invoice assertions passing, plus lint, type check, build, and a clean production dependency audit.
- Frontend development can proceed against the current API. Public launch still depends on scoped Atlas credentials, production-like staging verification, backups and monitoring, and the retention and account-erasure workflow. Paid checkout remains disabled.
