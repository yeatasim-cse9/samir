# docs/SPEC.md — Product & Technical Specification

> **Status:** Locked Baseline (Phase 1)
> **Rule:** Never invent features, fields, or routes outside this document and `docs/SCHEMA.md`.

---

## 1. System Overview & Locked Stack

We are building **Pangea Atlas**, a scalable, **100% card-free Interactive Earth & Science Labs (Educational Blog & HTML Simulation Platform)**:

- **Framework:** Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS + Zod (runtime validation)
- **Authentication:** Firebase Authentication (Spark free tier) — **Google Sign-In + Email/Password ONLY**
- **Database:** Cloud Firestore (Spark free tier)
- **Object Storage:** Abstracted behind `StorageProvider` (`src/lib/storage/provider.ts`)
  - **Phase 1 Provider:** Supabase Storage (100% card-free)
  - **Future Swap Target:** Cloudflare R2 (via adapter swap only; zero UI/API rewrite)

---

## 2. Authentication, Onboarding & Roles

### 2.1 Supported Auth Providers
- **Public Auth & Landing Routes:** `/`, `/login`, and `/register` are publicly accessible without authentication.
- **Google Sign-In**
- **Email/Password** (Sign Up + Sign In + Password Reset)
- **Excluded:** Phone OTP / SMS verification is permanently prohibited.

### 2.2 First-Login Unique Username Onboarding
- On first authentication, if a user does not yet have a `users/{uid}` profile with a reserved `username`, they are routed to onboarding (`/onboarding`).
- Users select a unique username (validated by Zod on client & server, normalized lowercase for uniqueness check).
- Username reservation and initial `users/{uid}` creation execute atomically via a **Cloud Firestore Transaction** writing both `usernames/{lowercase_username}` and `users/{uid}` (and updating `analytics/global` / server count as designed).
- Subsequent logins update `lastLoginAt` and increment `loginCount` without allowing modifications to `role` or `uid`.

### 2.3 Role Model & Admin Enforcement
- Roles: `"student"` | `"admin"`.
- **Authoritative Admin Source:** Firebase Auth Custom Claim `admin: true`.
- Initial admin provisioning uses a local-only CLI script (`scripts/set-admin-claim.ts`) with a gitignored service account key that sets Custom Claim `{ admin: true }` and mirrors `role: "admin"` on `users/{uid}`.
- Admin privileges are enforced at two mandatory layers:
  1. **Next.js Server Routes / Server Actions:** Verify Firebase ID token via `firebase-admin` and assert `decodedToken.admin === true`. All privileged counter updates (`analytics/global`) and admin mutations execute inside Next.js App Router API routes using `firebase-admin`.
  2. **Cloud Firestore Security Rules:** Enforce `request.auth.token.admin == true` for all admin write/read operations, and deny all client writes to `analytics/global`.
- Client code can **never** promote a user to `"admin"` or write `role: "admin"` to Firestore.

---

## 3. Student Portal (Auth-Gated)

All Student Portal routes (`/dashboard`, `/onboarding`, `/courses/[courseSlug]`, `/courses/[courseSlug]/[topicSlug]`, `/courses/[courseSlug]/[topicSlug]/simulation`) require authentication (`request.auth != null`). Unauthenticated visitors are directed to `/login` or `/register`.

### 3.1 Student Dashboard (`/dashboard`)
- Lists all **published** Courses (`isPublished == true`) ordered by `order` ascending.
- Displays per-course progress bars computed from `userProgress/{uid}_{courseId}.completedTopicIds` against `courses/{courseId}.topicCount`.
- Provides quick resume link to `lastTopicId` when progress exists.

### 3.2 Course View (`/courses/[courseSlug]`)
- Resolves the published course by `courseSlug` while using immutable `courseId` for `userProgress` and Storage lookups.
- Displays course metadata (`title`, `description`, `thumbnailUrl`) and the ordered list of **published** Topics (`isPublished == true`) inside the course.
- Indicates topic completion state and whether a topic includes an interactive simulation (`simulation.enabled == true`).

### 3.3 Topic Reader (`/courses/[courseSlug]/[topicSlug]`)
- Resolves the published topic by `topicSlug` within the parent course.
- Renders rich lesson content from `contentMarkdown`:
  - **Markdown / MDX** structured prose, headings, code blocks, callouts, and tables
  - **KaTeX math** rendering (inline `$...$` / `\(...\)` and display `$$...$$` / `\[...\]`)
  - **Blog images** served from Object Storage (`blog-media/{courseId}/{topicId}/{assetId}.webp`)
  - **Responsive Bengali / English typography** (clean line-height, readable font pairing supporting Bangla script + Latin/math cleanly on mobile and desktop)
- Tracks topic completion / progress (`userProgress/{uid}_{courseId}`).
- If `simulation.enabled === true`, displays a prominent **"Enter the Simulation"** button at the bottom of the lesson linking to `/courses/[courseSlug]/[topicSlug]/simulation`.

### 3.4 Full-Viewport Sandboxed Simulation Runner (`/courses/[courseSlug]/[topicSlug]/simulation`)
- Launches the topic's versioned `.html` simulation inside a **full-viewport sandboxed `<iframe>`** (`src` pointing to immutable Object Storage `simulation.publicUrl`) with `sandbox="allow-scripts allow-pointer-lock allow-forms"` (omitting `allow-same-origin` by default for strict isolation).
- **Strictly NO `dangerouslySetInnerHTML`** and **NO raw HTML stored in Firestore**.
- Simulation `<iframe>` / CSP policy permits external CDN scripts from `https://cdnjs.cloudflare.com` (e.g., Three.js) and stylesheets/fonts from `https://fonts.googleapis.com` (+ `https://fonts.gstatic.com` as needed by Google Fonts).
- Runner controls overlay / minimal top bar:
  - **Back to Lesson** (returns to `/courses/[courseSlug]/[topicSlug]`)
  - **Reset** (reloads/remounts the `<iframe>` cleanly)
  - **Fullscreen** (toggles Browser Fullscreen API with mobile-friendly fallback)
- Increments `simulationLaunchCount` in `userProgress/{uid}_{courseId}` and triggers a server-side `firebase-admin` update for `analytics/global.totalSimulationsOpened` when launched.

---

## 4. Admin Panel (`/admin`)

Protected strictly by Firebase Auth Custom Claim `admin: true` (redirecting non-admins and rejecting unauthorized API requests with `401`/`403`).

### 4.1 Course & Topic Management
- Create, edit, reorder (`order`), and delete Courses.
- Create, edit, reorder (`order`), and delete Topics inside a Course.
- **Draft / Published Toggle (`isPublished`):** Students only see published courses and published topics; Admins can preview and manage drafts.
- Automatic maintenance of `courses/{courseId}.topicCount` and `readingTimeMin` estimates.

### 4.2 Rich Blog Content & Image Upload
- Markdown/MDX editor with live KaTeX + Bengali/English typography preview.
- Image uploader that converts/uploads assets to Object Storage via `StorageProvider` under `blog-media/{courseId}/{topicId}/{assetId}.webp` and inserts the public URL into the markdown content.

### 4.3 Standalone `.html` Simulation Uploader, Pre-Flight Linter & Versioning
- Drag-and-drop `.html` uploader with **client-side pre-flight validation** before upload:
  - **File type check:** `.html` / `text/html` only.
  - **Max file size:** `10 MB` (`10 * 1024 * 1024` bytes) hard cap.
  - **Valid HTML check:** Confirms non-empty valid HTML document structure.
  - **Viewport trap warning:** Warns the admin if the uploaded HTML uses `100vw` / `100vh` CSS patterns that can cause overflow/scrollbars inside mobile iframes (non-blocking warning with clear guidance).
- **Live Preview:** Admin can preview the simulation in a sandboxed `<iframe>` before/after uploading.
- **Versioned Upload & Immutable Cache:** Server uploads via `StorageProvider` to `simulations/{courseId}/{topicId}/v{timestamp}.html` with `Cache-Control: public, max-age=31536000, immutable`.
- **Orphan Cleanup:** When replacing a topic's simulation with a new version (or deleting a topic/course), previous/unused storage objects are cleaned up via `StorageProvider.delete()` to protect free-tier storage quotas.

### 4.4 Student Analytics Dashboard (`/admin/students`) & Messages Inbox (`/admin/messages`)
- **Total Students:** Fetched efficiently via Firestore `getCountFromServer()` (plus `analytics/global` reference).
- **Active Today:** Count of students whose `lastLoginAt` falls within the current day window.
- **Paginated Student Table:** Displays `username`, `email`, `authProvider` (`"google"` | `"password"`), `loginCount`, and `lastLoginAt`.
- **Audience-to-Admin Messaging (`/api/contact` & `/admin/messages`):** Public visitors and students can submit contact inquiries from `/#contact` via `POST /api/contact` (protected by Zod validation, spam honeypot, and IP rate limiting). Admins view, filter (`all`/`unread`/`read`/`archived`), mark read/unread, archive, reply via email (`mailto:`), or delete messages at `/admin/messages` (`/api/admin/messages`).

---

## 5. Explicit Out-of-Scope & Non-Goals

The following are **explicitly excluded** from this system:
1. **Phone OTP / SMS Auth** (never implement or scaffold).
2. **Firebase Cloud Storage** (never install or configure Firebase Storage SDK/buckets).
3. **`dangerouslySetInnerHTML` or Raw HTML in Firestore** (never store or inline-inject untrusted/simulation HTML).
4. **Client-Writable `role` or Admin Escalation** (never allow client writes to `users/{uid}.role` or self-assigned admin claims).
5. **Paid-Only Infrastructure Dependencies** in Phase 1 (must operate 100% card-free on Spark + Supabase free tiers).
