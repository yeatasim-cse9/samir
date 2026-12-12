# docs/SCHEMA.md — Firestore & Object Storage Contracts

> **Rule:** Every Firestore read/write and Storage key MUST match this document and be validated at runtime via Zod schemas in `src/lib/validation/`. Never invent undocumented fields or collections.

---

## 1. Cloud Firestore Collections

### 1.1 `users/{uid}`
Stores the authenticated user's profile and login telemetry.
- **Read access:** Owner (`request.auth.uid == uid`) or Admin (`request.auth.token.admin == true`).
- **Write access:** Owner may create initial profile with `role == "student"` (via onboarding transaction) and update safe telemetry (`lastLoginAt`, `loginCount`, `displayName`), **never** `role` or `uid`. Admin claims are never managed here.

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `uid` | `string` | Must equal document ID and `request.auth.uid` |
| `username` | `string` | Unique handle; matches `usernames/{lowercase_username}` |
| `displayName` | `string` | Display name from provider or onboarding |
| `email` | `string` | Valid email address |
| `authProvider` | `"google" \| "password"` | Locked enum; NO `"phone"` |
| `role` | `"student" \| "admin"` | Informational mirror; authoritative admin check is Custom Claim `admin: true` |
| `createdAt` | `Timestamp` | Server timestamp at creation |
| `lastLoginAt` | `Timestamp` | Server timestamp updated on sign-in |
| `loginCount` | `number` | Integer `>= 1`, incremented on sign-in |

---

### 1.2 `usernames/{lowercase_username}`
Enforces atomic global uniqueness of usernames via Firestore Transaction alongside `users/{uid}`.

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `uid` | `string` | Owner UID (`request.auth.uid`) |
| `createdAt` | `Timestamp` | Server timestamp at reservation |

---

### 1.3 `courses/{courseId}`
Top-level educational courses.
- **Read access:** Published courses (`isPublished == true`) readable by authenticated students (or public if configured per spec); unpublished drafts readable by Admin only (`request.auth.token.admin == true`).
- **Write access:** Admin only (`request.auth.token.admin == true`).

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `title` | `string` | Non-empty course title |
| `slug` | `string` | URL-safe lowercase slug |
| `description` | `string` | Course overview |
| `thumbnailUrl` | `string` | Public URL (or empty string if unset) |
| `order` | `number` | Integer sort index (`>= 0`) |
| `isPublished` | `boolean` | `false` = draft, `true` = published |
| `topicCount` | `number` | Integer count of topics (`>= 0`) |
| `createdAt` | `Timestamp` | Server timestamp |
| `updatedAt` | `Timestamp` | Server timestamp |

---

### 1.4 `courses/{courseId}/topics/{topicId}`
Individual lesson / blog + optional interactive simulation inside a course.
- **Read access:** Published topics (`isPublished == true`) when parent course is published; drafts readable by Admin only.
- **Write access:** Admin only (`request.auth.token.admin == true`).

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `title` | `string` | Non-empty topic title |
| `slug` | `string` | URL-safe lowercase slug |
| `order` | `number` | Integer sort index (`>= 0`) |
| `summary` | `string` | Short topic summary |
| `readingTimeMin` | `number` | Estimated reading time in minutes (`>= 1`) |
| `contentMarkdown` | `string` | Markdown/MDX lesson body (KaTeX + blog image URLs; **NO raw simulation HTML**) |
| `isPublished` | `boolean` | `false` = draft, `true` = published |
| `simulation` | `object` | Embedded simulation metadata object (see below) |
| `createdAt` | `Timestamp` | Server timestamp |
| `updatedAt` | `Timestamp` | Server timestamp |

#### `simulation` Sub-Object Shape
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `enabled` | `boolean` | Whether **"Enter the Simulation"** is active for this topic |
| `storagePath` | `string` | Storage key (e.g. `simulations/{courseId}/{topicId}/v{timestamp}.html`) or `""` |
| `publicUrl` | `string` | Public HTTPS URL for sandboxed `<iframe>` `src` or `""` |
| `version` | `number` | Numeric timestamp version (e.g. `1765280000000`) or `0` |
| `updatedAt` | `Timestamp \| null` | Timestamp of last simulation upload or `null` |

---

### 1.5 `userProgress/{uid}_{courseId}`
Tracks per-student progress within a specific course. Document ID format is strictly `{uid}_{courseId}`.
- **Read/Write access:** Owner (`request.auth.uid == uid`) or Admin (`request.auth.token.admin == true`).

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `uid` | `string` | Student UID |
| `courseId` | `string` | Course document ID |
| `completedTopicIds` | `string[]` | Array of completed `topicId` strings |
| `lastTopicId` | `string` | Most recently opened `topicId` (or `""`) |
| `simulationLaunchCount` | `number` | Integer `>= 0` |
| `updatedAt` | `Timestamp` | Server timestamp |

---

### 1.6 `analytics/global`
Singleton aggregate telemetry document for the platform.
- **Read access:** Admin only (`request.auth.token.admin == true`).
- **Write access:** Server/Admin SDK or constrained atomic increments as permitted by Security Rules.

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `totalStudents` | `number` | Integer `>= 0` (supplemented by `getCountFromServer()` in Admin UI) |
| `totalSimulationsOpened` | `number` | Integer `>= 0` |
| `updatedAt` | `Timestamp` | Server timestamp |

---

### 1.7 `contactMessages/{messageId}`
Stores audience-to-admin messages submitted via `POST /api/contact`.
- **Read/Update/Delete access:** Admin only (`request.auth.token.admin == true`).
- **Create access:** Server/Admin SDK only via `/api/contact` (`create: if false` in client Firestore Security Rules to enforce honeypot and rate limiting).

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | `string` | Sender name (`2..100` chars) |
| `email` | `string` | Valid sender email (`3..254` chars) |
| `subject` | `string` | Message subject (`3..160` chars) |
| `message` | `string` | Plain-text message body (`10..4000` chars) |
| `status` | `"unread" \| "read" \| "archived"` | Triage status updated by Admin |
| `uid` | `string \| null` | Optional Firebase Auth UID if signed in, else `null` |
| `createdAt` | `Timestamp` | Server timestamp |

---

## 2. Object Storage Key Conventions (`StorageProvider`)

All files are stored in the active `StorageProvider` (Phase 1: **Supabase Storage**, swappable to Cloudflare R2). **NEVER Firebase Cloud Storage.**

### 2.1 HTML Simulations
- **Key Pattern:** `simulations/{courseId}/{topicId}/v{timestamp}.html`
- **Content-Type:** `text/html; charset=utf-8`
- **Cache-Control:** `public, max-age=31536000, immutable`
- **Max File Size:** `10 MB` (`10 * 1024 * 1024` bytes)

### 2.2 Blog Images
- **Key Pattern:** `blog-media/{courseId}/{topicId}/{assetId}.webp`
- **Content-Type:** `image/webp`
- **Cache-Control:** `public, max-age=31536000, immutable`
