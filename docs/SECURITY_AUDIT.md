# InvoiceSide backend security audit

Reviewed 12 December 2026. The initial defensive source scan found **0 critical, 5 high, 5 medium and 0 low** findings in the then-existing backend. All ten received code changes. Verification used isolated MongoDB, SMTP and HTTP services with synthetic records.

The review considered public HTTP, persistent identity and authority, SMTP and telemetry, owner-scoped assets, and untrusted raster data. [OWASP Top 10:2025](https://top10.owasp.org/) · [OWASP API Security Top 10:2023](https://owasp.org/projects/api-security-project)

| ID | Severity and component | Root cause and impact | Fix and evidence |
| --- | --- | --- | --- |
| S01 | High · Access tokens | The bearer check lacked typed token purpose, active account and persisted session checks. Revoked access could remain usable. | Verify HS256 claims, live owner-bound session and active verified user. API checks verified access rejection after rotation and replay revocation. |
| S02 | Medium · Session listing | A route serialized raw session documents with refresh digests. | Both aliases use an explicit DTO. Integration checks verified current-session identification and absence of token digests. |
| S03 | High · Refresh rotation | Revocation and insertion used separate writes. Replacement IDs were disconnected and reuse had no revocation consequence. | Atomic opaque-token rotation with real session IDs and account-wide revocation on reuse. Rotation, prior-token rejection and successor revocation were exercised. |
| S04 | High · Recovery | Grant use, credential updates and revocation were separate, allowing concurrent inconsistent state. | Transactional grant consumption, credential change and session revocation. Concurrent reset produced one success and one rejection. A verification grant was single-use. |
| S05 | High · Credential logging | The unconfigured email fallback printed credentials embedded in email content and recipient data. | Removed content logging and require configured production SMTP. Local capture verified email delivery and links without exposing them in application logs. |
| S06 | High · Validation | Body schemas parsed the wrong input and discarded normalized values. Generic request mutation conflicted with Express 5. | Validate request segments separately. Strict schemas and server-built queries replace generic mutation. Parser, body limit, field allowlist and normal routes were tested. |
| S07 | Medium · Account disclosure | Signup and recovery responses differed by account state. | Uniform signup and recovery responses and dummy bcrypt comparison for absent accounts. Signup parity passed. Timing at production load remains unmeasured. |
| S08 | Medium · Cookie Origin | Cookie-changing routes lacked an exact origin gate. | Validate Origin on login, refresh and logout. Tested denied Origin, CORS and Strict/HttpOnly cookie flags. Production HTTPS and Secure cookies need staging evidence. |
| S09 | Medium · Password policy | bcrypt truncated oversized accepted passwords at its byte limit. | UTF-8 byte-length validation for new passwords. Unit tests cover multibyte input. Legacy bcrypt credential inventory and migration remain open. |
| S10 | Medium · Email HTML | Direct name interpolation could insert unintended HTML in messages. | Escape names before markup and validate link origins. Synthetic transfer tested. Real mail-client rendering remains unverified. |

## Current security controls and limits

| Surface | Current controls | Remaining checks |
| --- | --- | --- |
| Authentication and rate limiting | bcrypt cost 12, 15-minute JWT, seven-day opaque refresh in production, TTLs, generic responses, DB account counters, local IP throttles | Multi-instance ingress limits, timing and lockout tuning. An address already registered but still unverified needs an approved self-service recovery path. |
| Authorization | Authenticated owner filters, generic 404, live plan authority, verified asset associations | Local isolation verified for invoices, PDFs, clients, files, session revocation and exports. Production transport and network perimeter remain unverified. |
| Injection and parsing | Strict Zod, server-built filters, escaped literal search, bounded request sizes and no compressed request bodies | Representative large-tenant query plans and abuse workload remain unmeasured. |
| Private files and rendering | Raster signatures, dimension and byte caps, re-encoding, owner checks, bounded renderer concurrency and output, local fonts only | Broader JPEG/native-decoder tests, load and script coverage. Track sharp and bundled libvips advisories. |
| Financial controls | Server totals, optimistic draft versions, Mongo transactions, unique counters and usage, immutable published API snapshots | Replica failover, backup restores and long-run concurrency remain unverified. |
| Privacy and monitoring | Redacted Winston/Sentry, account deactivation and scoped exports, finalized-record hold | Immutable security-event logs, alert delivery, retention and account erasure workflows, audit and legal review. |
| Dependencies | Complete and production-only npm audits reported zero advisories after the Jest dependency tree was removed | No Git history or production images were available. npm audit covers npm advisories for the lockfile. Keep OS, native codecs and Node patched independently. |

The initial lockfile had 18 moderate development entries and no high or critical findings. Newman ran only in a temporary directory on synthetic data and is absent from the application lockfile. [Glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) · [Minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249)

[Backend assessment and release gates](BACKEND_AUDIT.md)
