# docs/DECISIONS.md — Architecture Decision Records (Append-Only)

> **Rule:** This log is append-only. Never delete or silently rewrite past ADRs; supersede with a new ADR if an architectural decision changes.

---

## ADR-001: Exclude Phone OTP; Use Google Sign-In + Email/Password Only
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** The platform targets a 100% card-free deployment on Firebase Spark free tier. Firebase Phone Authentication carries strict SMS quota limits, requires billing/Blaze beyond trivial limits, and introduces SMS pumping / bot abuse risk.
- **Decision:** Permanently exclude Phone OTP. Support only **Google Sign-In** and **Email/Password** via Firebase Authentication (Spark free tier).
- **Consequences:**
  - Zero SMS billing exposure and zero Blaze plan dependency for auth.
  - All user creation flows must map cleanly to `authProvider: "google" | "password"`.

---

## ADR-002: Admin Authorization Strictly via Firebase Auth Custom Claims (`admin: true`)
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Relying solely on a client-writable Firestore `users/{uid}.role` field creates privilege-escalation vulnerabilities if security rules are misconfigured or bypassed.
- **Decision:** Admin privileges are granted exclusively via Firebase Auth Custom Claims (`admin: true`) set out-of-band or through privileged Admin SDK scripts. Both Next.js server routes/actions and Cloud Firestore Security Rules must enforce `admin: true` (`request.auth.token.admin == true`). Client writes to `role` are strictly denied.
- **Consequences:**
  - Requires Firebase Admin SDK on server routes for verifying ID tokens and claims.
  - Eliminates client-side admin promotion vectors.

---

## ADR-003: Card-Free `StorageProvider` Adapter Pattern (Supabase Storage in Phase 1, R2-Ready)
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Firebase Cloud Storage now requires upgrading to the paid Blaze plan with a credit card on file. The platform requires a 100% card-free Phase 1 object store for `.html` simulations and `.webp` blog images, while preserving an easy migration path to Cloudflare R2 later.
- **Decision:** Abstract all object storage operations (upload, delete, public URL resolution) behind a strict `StorageProvider` TypeScript interface in `src/lib/storage/provider.ts`. Implement Phase 1 using **Supabase Storage** (card-free tier). Keep all business logic decoupled from provider SDKs so swapping to Cloudflare R2 requires only a new adapter implementation.
- **Consequences:**
  - Zero Firebase Storage dependency or Blaze requirement.
  - Clean separation between domain logic and storage vendor APIs.

---

## ADR-004: Sandboxed `<iframe>` + Versioned Storage Paths + Immutable CDN Cache
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Interactive simulations are standalone `.html` files (e.g., Three.js 3D labs) that execute arbitrary JavaScript. Storing raw HTML in Firestore bloats document sizes and risks XSS if rendered via `dangerouslySetInnerHTML`. Mutable storage paths also suffer from stale CDN/browser caching when admins update simulations.
- **Decision:**
  1. Never store raw HTML in Firestore and never use `dangerouslySetInnerHTML`.
  2. Upload `.html` files to Object Storage at immutable versioned paths: `simulations/{courseId}/{topicId}/v{timestamp}.html` with `Cache-Control: public, max-age=31536000, immutable`.
  3. Render simulations exclusively inside a sandboxed `<iframe>` pointing to `simulation.publicUrl`, permitting scripts/styles/fonts from `cdnjs.cloudflare.com` and `fonts.googleapis.com`.
- **Consequences:**
  - Instant cache busting on every simulation update (`v{timestamp}.html`).
  - Strong origin/DOM isolation between simulations and the host Next.js app (protecting auth tokens and cookies).

---

## ADR-005: Pre-Upload HTML Pre-Flight Linter & Storage Orphan Cleanup
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Free-tier object storage quotas are finite, and malformed or unoptimized `.html` files (or mobile `100vw`/`100vh` CSS traps) degrade student UX and waste storage.
- **Decision:**
  1. Run a client-side pre-flight validator before uploading `.html` simulations: enforce `.html` file type, `<= 10 MB` size limit, valid HTML document structure, and surface non-blocking warnings when `100vw`/`100vh` viewport traps are detected.
  2. Execute automatic orphan cleanup via `StorageProvider.delete()` whenever a simulation is replaced by a newer version or a topic/course is deleted.
- **Consequences:**
  - Prevents oversized/invalid uploads before hitting the server.
  - Keeps free-tier storage footprint minimal across simulation iterations.

---

## ADR-006: Zero-Amnesia Repo Memory + Zod Runtime Validation + Firebase Emulator Rules Gate
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Multi-session AI-assisted engineering risks context drift, schema hallucination, and silent security rule regressions.
- **Decision:**
  1. Maintain `AGENTS.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `docs/SCHEMA.md`, and `docs/PROGRESS.md` as the single source of truth read at the start of every session.
  2. Validate all Firestore documents, storage metadata, and API payloads at runtime using Zod schemas in `src/lib/validation/`.
  3. Gate security-sensitive milestones with automated **Firebase Emulator Security Rules tests** alongside `tsc --noEmit` and `eslint`.
- **Consequences:**
  - Eliminates schema drift and unvalidated boundary data.
  - Guarantees security rules are tested deterministically before production deployment.

---

## ADR-007: Slug URLs vs. Immutable IDs
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Human-readable URLs improve student navigation and readability, whereas database relations and immutable object storage keys must never break if a course or topic title/slug is edited.
- **Decision:** Student-facing URLs use human-readable slugs (`/courses/[courseSlug]`, `/courses/[courseSlug]/[topicSlug]`, `/courses/[courseSlug]/[topicSlug]/simulation`). Internal relations (`userProgress/{uid}_{courseId}`) and Object Storage paths (`simulations/{courseId}/{topicId}/v{timestamp}.html`, `blog-media/{courseId}/{topicId}/{assetId}.webp`) strictly use immutable Firestore IDs.
- **Consequences:**
  - Renaming a course or topic `slug` never orphans student progress or storage objects.
  - Course and topic lookups by slug require clean indexed Firestore queries on `slug` (and uniqueness per scope).

---

## ADR-008: Auth-Gated Learning Portal
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** The platform tracks per-student progress and serves interactive simulations exclusively to enrolled/authenticated learners while keeping landing and auth entry pages accessible.
- **Decision:** Published courses, topics, blog content, and simulations require authentication (`request.auth != null`). Only `/`, `/login`, and `/register` are public.
- **Consequences:**
  - Cloud Firestore Security Rules require `request.auth != null` for reading published `courses` and `topics`.
  - Unauthenticated requests to `/dashboard`, `/courses/*`, or `/admin/*` are redirected to `/login`.

---

## ADR-009: Spark-Safe Server Analytics
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Cloud Functions require the paid Blaze plan, violating the 100% card-free Spark requirement, while client-writable global counters risk tampering.
- **Decision:** All privileged counter updates (`analytics/global`) and admin mutations execute inside Next.js App Router API routes using `firebase-admin` (zero client writes to `analytics/global`).
- **Consequences:**
  - Zero Cloud Functions or Blaze plan dependency.
  - Firestore Security Rules explicitly deny all client writes to `analytics/global`.

---

## ADR-010: Local Admin Bootstrap CLI
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** An initial admin must be provisioned securely without exposing any client-side escalation path or public admin signup route.
- **Decision:** Initial admin promotion uses a local-only script (`scripts/set-admin-claim.ts`) with a gitignored service account key that sets Firebase Auth Custom Claim `{ admin: true }` AND mirrors `role: "admin"` on `users/{uid}`.
- **Consequences:**
  - Service account JSON files must remain strictly gitignored (`*firebase-adminsdk*.json`, `service-account*.json`).
  - Admin privilege checks remain anchored to Custom Claim `admin: true` while `users/{uid}.role` stays synchronized for display/analytics.

---

## ADR-011: Sandboxed Iframe Flags
- **Date:** 2026-12-09
- **Status:** Accepted (Locked)
- **Context:** Uploaded `.html` simulations execute arbitrary JavaScript (including Three.js/WebGL and Google Fonts) and must remain strongly isolated from the host Next.js app.
- **Decision:** Simulations load from a separate Object Storage origin with `sandbox="allow-scripts allow-pointer-lock allow-forms"` (omitting `allow-same-origin` by default for strict isolation while allowing Three.js/WebGL and Google Fonts).
- **Consequences:**
  - Opaque origin sandbox isolation prevents simulations from accessing host storage, cookies, or parent DOM.
  - Any simulation asset relying on external CDNs (`cdnjs.cloudflare.com`, `fonts.googleapis.com`) works within the sandboxed iframe.

---

## ADR-012: Sandboxed Simulation Delivery Route for Card-Free Storage
- **Date:** 2026-12-11
- **Status:** Accepted (Locked)
- **Context:** Supabase Storage rewrites public `.html` object responses to `Content-Type: text/plain`, which causes browsers/iframes to render raw HTML source instead of executing interactive Three.js/Canvas labs.
- **Decision:**
  1. Serve simulation HTML files through an authenticated Next.js route: `GET /api/simulations/serve?courseId=<id>&topicId=<id>&v=<version>`.
  2. Enforce `getServerSession()` (`401` if unauthenticated) and draft protection (unpublished courses or topics require `session.isAdmin === true`).
  3. Fetch the `.html` asset from Object Storage server-side via `StorageProvider.downloadAsset()` and return `Content-Type: text/html; charset=utf-8`, `Cache-Control: private, max-age=31536000, immutable`, and strict HTTP CSP:
     `sandbox allow-scripts allow-pointer-lock allow-forms; default-src 'none'; script-src 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src data: blob: https:; connect-src 'none';`
  4. Maintain double-layer isolation: both the HTTP `Content-Security-Policy` `sandbox` directive (no `allow-same-origin`) and `<iframe sandbox="allow-scripts allow-pointer-lock allow-forms">` guarantee an opaque origin even if opened directly in a new tab.
  5. Keep `SimulationRunner` compatible with both `/api/simulations/serve` and direct CDN URLs when `STORAGE_PROVIDER=r2` is used later.
- **Consequences:**
  - Interactive `.html` simulations render with `text/html; charset=utf-8` on 100% card-free Supabase Storage without sacrificing origin isolation.
  - Draft simulations stay strictly inaccessible to unauthenticated users and non-admin students.

---

## ADR-013: Server-Mediated Contact Messaging & Anti-Spam Gate
- **Date:** 2026-12-13
- **Status:** Accepted (Locked)
- **Context:** The public landing page includes an Audience-to-Admin messaging form (`/#contact`). Allowing direct unauthenticated Firestore writes to `contactMessages` would expose Spark write quotas to automated spam abuse.
- **Decision:** Deny all client-side `create` operations on `contactMessages/{messageId}` in `firebase/firestore.rules`, and route submissions strictly through `POST /api/contact` (Admin SDK write with Zod validation, hidden honeypot check, and per-IP rate limiting of 5 requests per 15 minutes). Admin read/triage/delete access executes via `/api/admin/messages` and custom-claim-protected Security Rules.
- **Consequences:**
  - Spark write quotas remain protected from unauthenticated abuse.
  - Admins manage incoming messages cleanly at `/admin/messages`.
