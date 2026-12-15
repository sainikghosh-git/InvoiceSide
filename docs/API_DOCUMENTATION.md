# InvoiceSide backend API

[OpenAPI specification](openapi.json) defines the 58 implemented operations, authentication, parameters, and request and response schemas. The [Postman collection](<../backend/postman/InvoiceSide API>) includes request examples, status assertions, and ID extraction. Import the [local environment](../backend/postman/environment.json) with it.

## Protocol

- API routes start with `/api/v1`. Liveness and database readiness are `GET /health` and `GET /ready`.
- Private requests require `Authorization: Bearer <accessToken>`. Login, refresh, and logout require an exact allowed `Origin`. Refresh and logout use the `refreshToken` cookie. Serialize refresh requests. Rotating a session revokes the old access token, and reuse revokes the account's active sessions.
- Use `application/json` for JSON requests, with a 10 KiB body cap. Uploads take raw `image/png` or `image/jpeg` bytes with a separate 2 MiB cap. The server checks the raster format, limits decoded dimensions to 2048 × 2048, re-encodes raster data, and drops image metadata.
- JSON success responses use `{"success":true,"data":...}`. Paged responses include `pagination` with `page`, `limit`, `total`, and `totalPages`. Errors use `{"success":false,"error":{"code":"...","message":"...","fields":{...}}}`. The `fields` map is optional. PDFs and private raster reads return binary data. The API includes `X-Request-Id` and sets `Cache-Control: no-store`.
- Account IDs, invoice IDs, client IDs, and asset IDs are MongoDB ObjectId strings. Cross-account lookups return 404. Client-supplied totals, state, sequence, or owner fields are rejected by input schemas.

## Email verification

Registration returns a generic 202. For a new or still-unverified address, each signup requests an email. Use the password from the signup that produced the link. Repeating signup never replaces the stored credentials until the corresponding link and password are confirmed. Already verified accounts are unchanged.

Login with valid credentials for an unverified account requests another email and returns `EMAIL_NOT_VERIFIED`. Manual resend uses the latest unexpired attempt. Verification links expire after 24 hours and successful verification invalidates all outstanding links. A wrong password can be corrected on the same link. A temporary SMTP failure gets one automatic retry. Acceptance of a request does not guarantee inbox delivery.

## Operations

| Area | Endpoints relative to `/api/v1` |
| --- | --- |
| Authentication | `POST /auth/{register,login,refresh,logout,verify-email,resend-verification,forgot-password,reset-password}` |
| Account | `GET`, `PATCH`, and `DELETE /users/me`, `PATCH /users/me/preferences`, `POST /users/me/change-password`, `GET /users/me/{export,plan-limits}` |
| Sessions | `GET` or `DELETE /users/me/sessions`, `DELETE /users/me/sessions/:id`. The same operations are available under `/sessions`. Collection `DELETE` revokes other sessions. |
| Profiles | `GET` and `PATCH /business`, `GET` and `POST /clients`, `GET`, `PATCH`, and `DELETE /clients/:id` |
| Invoices | `GET` and `POST /invoices`, `GET`, `PATCH`, and `DELETE /invoices/:id`, `POST /invoices/:id/{publish,duplicate,archive,unarchive}`, `GET /invoices/:id/pdf` |
| Trash | `GET /trash/invoices`, `POST /trash/invoices/:id/restore`, `DELETE /trash/invoices/:id` with `{"confirm":true}` |
| Assets | `POST /uploads?purpose=logo\|signature`, `GET` and `DELETE /uploads/:id`, `GET` and `POST /signatures`, `GET` and `DELETE /signatures/:id` |
| Catalogue | `GET /currencies`, `GET /plans`, `GET /templates`, and `GET /templates/:id` |
| Account activity | `GET /billing/usage`, `GET /billing/subscription`, `GET /dashboard/summary` |
| Contact | `POST /contact` with a configured support mailbox |

Signup returns 202 with a generic acceptance. Verification requires the emailed token and the original signup password. Reset tokens are single-use and expire after an hour. Export defaults to profile information. Set `section` to `business`, `clients`, `invoices`, `signatures`, `assets`, `sessions`, or `usage` for the corresponding account data. List sections accept `page` and `limit`. Download active asset bytes separately by ID. Account deletion marks the account pending, blocks access, and revokes sessions. Completion of account erasure awaits an approved retention policy.

## Invoice requests

Creating a draft can copy saved business defaults and an owner-scoped client into the draft when the snapshots are omitted. Change a draft with a versioned `PATCH`. Supplied nested sections replace their matching draft section and omitted fields are preserved. A stale version returns `VERSION_CONFLICT`. Supply `Idempotency-Key` on draft creation and duplication to make retries safe. Reuse the same key and input. A finalized invoice can be copied as a new draft with a fresh sequence allocated only after its own publication.

Publish recalculates totals, enforces the stored account plan, assigns an account-local number, and stores an immutable snapshot in a single transaction. Publication is idempotent per invoice, and supplied publication keys are scoped to the owner. The current backend plan configuration measures published invoices by UTC calendar month. Archiving, downloading, duplicating, restoring, or deleting does not refund or add publication usage.

Amounts are integer strings in the selected currency's smallest unit. Quantities and percentage rates are decimal strings with up to six fractional digits. Each line, then the invoice discount, then the tax is rounded half-up to the nearest minor unit. The tax is computed on the discounted subtotal. A fixed discount is in minor units. Currency selection never converts price values. A draft response contains totals under `data.totals`.

Invoice lists accept `status`, `currency`, `search` (client name or invoice number), `from`, `to`, `sort`, `page`, and `limit`. Dates are inclusive issue dates in `YYYY-MM-DD` form. Amount sorting requires one currency. Invoice pages are capped at 50 rows and page 1000. Lists omit the extra finalized snapshot copy. `GET /invoices/:id` returns it for finalized invoices.

Trash holds recoverable invoices for 30 days and restores the previous lifecycle state. Expired items return `TRASH_RECOVERY_EXPIRED` even before cleanup. Automatic and explicit permanent deletion apply to drafts. Finalized invoices are held pending retention approval. Archival and trash preserve the original number and snapshot.

## Common error codes

| Status | Codes and behavior |
| --- | --- |
| 400 | `VALIDATION_ERROR`, `INVALID_REQUEST` |
| 401 | `UNAUTHORIZED`, `TOKEN_EXPIRED`, `REFRESH_TOKEN_INVALID` |
| 403 | `ORIGIN_FORBIDDEN`, `EMAIL_NOT_VERIFIED`, `FEATURE_NOT_AVAILABLE`, `PLAN_LIMIT_REACHED`, `RETENTION_HOLD` |
| 404 | `NOT_FOUND` for unavailable, foreign-owned, or unmounted resources |
| 409 | `CONFLICT`, `VERSION_CONFLICT`, `INVOICE_ALREADY_PUBLISHED` |
| 410 | `TRASH_RECOVERY_EXPIRED` |
| 413 | `PAYLOAD_TOO_LARGE` |
| 415 | `UNSUPPORTED_FILE_TYPE`, `UNSUPPORTED_MEDIA_TYPE` |
| 429 | `RATE_LIMIT_EXCEEDED`. Respect any `Retry-After` header. |
| 500 / 503 | `INTERNAL_ERROR` or `SERVICE_UNAVAILABLE`. Use the request ID when investigating. |

Billing checkout, billing management portal, billing webhooks, invoice email delivery, federated login, and recipient signing have no live routes. The public plan route exposes configuration and explicitly reports disabled billing.

For `PATCH /business`, send `null` to clear a saved email or website. For `PATCH /clients/:id`, send `null` to clear the email. Omitting a field preserves it. Existing invoice snapshots stay unchanged.
