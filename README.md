# Pangea Atlas — Interactive Earth & Science Labs

A scalable, 100% card-free interactive educational blog & HTML simulation platform built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, **Zod**, **Firebase Auth & Cloud Firestore (Spark free tier)**, and an abstracted **Object Storage adapter** (`StorageProvider` using **Supabase Storage** in Phase 1, ready to swap to **Cloudflare R2**).

Students read structured courses and technical blog lessons (Markdown/GFM + KaTeX math + bilingual Bengali/English typography) and launch interactive standalone `.html` / Three.js labs inside a double-isolated sandboxed `<iframe>` runner.

---

## Architecture Highlights

- **Auth & Roles:** Firebase Authentication with **Google Sign-In + Email/Password ONLY** (no Phone OTP). Unique usernames are reserved atomically via Firestore transactions (`usernames/{lowercase_username}` + `users/{uid}`). Admin privileges are enforced strictly via Firebase Auth Custom Claims (`admin: true`) in both Next.js server routes and `firebase/firestore.rules`.
- **Sandboxed Simulation Delivery (ADR-011 & ADR-012):** Standalone `.html` files (up to `10 MB`) are checked by an isomorphic pre-flight linter before upload, stored at versioned paths (`simulations/{courseId}/{topicId}/v{timestamp}.html`) with automatic orphan cleanup, and served via `GET /api/simulations/serve` with strict HTTP CSP `sandbox` headers and `<iframe sandbox="allow-scripts allow-pointer-lock allow-forms">` isolation.
- **Admin Panel (`/admin`):** Course & Topic CRUD with Draft/Published controls, split-pane Markdown/KaTeX editor with image uploads, drag-and-drop `.html` simulation uploader + live preview modal, and cursor-paginated Student Analytics (`getCountFromServer()`).
- **Student Portal (`/dashboard`, `/courses/[courseSlug]`):** Progress tracking across published courses, distraction-free lesson reader, completion toggles, and full-viewport simulation runner with launch telemetry.

---

## Tech Stack

- **Frontend / Server:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (`strict: true`), Tailwind CSS v4
- **Validation:** Zod (`src/lib/validation/`)
- **Markdown & Math:** `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex`
- **Backend / Auth / DB:** Firebase Client SDK (`firebase`) & Firebase Admin SDK (`firebase-admin`)
- **Object Storage:** `StorageProvider` (`src/lib/storage/`) — `@supabase/supabase-js` in Phase 1, R2-ready stub included
- **Testing:** Vitest (`tests/unit/`, `tests/rules/` with `@firebase/rules-unit-testing`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Firebase client, Firebase Admin, and Supabase Storage credentials (see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for step-by-step setup).
3. **Run development server:**
   ```bash
   npm run dev
   ```

---

## Verification Commands

```bash
npm run test:unit    # Run pre-flight linter unit tests (Vitest)
npm run typecheck    # Run tsc --noEmit (strict mode)
npm run lint         # Run ESLint
npm run build        # Run Next.js production build
npm run test:rules   # Run Firestore Security Rules suite (requires Java JDK 11+ & Firebase Emulator)
```

---

## Repo Memory & Contributor Contract

All architectural decisions, schemas, and engineering invariants live in the repository documentation:

- [`AGENTS.md`](AGENTS.md) — Mandatory startup protocol, 7 non-negotiable rules, and Definition of Done
- [`docs/SPEC.md`](docs/SPEC.md) — Locked product specification and route map
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Append-only Architecture Decision Records (`ADR-001`–`ADR-012`)
- [`docs/SCHEMA.md`](docs/SCHEMA.md) — Exact Firestore collections, fields, and Object Storage key contracts
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — Current "Resume Here" pointer and master checklist
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Card-free production deployment & operations runbook
