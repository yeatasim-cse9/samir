# docs/PROGRESS.md — 7-Part Master Checklist

---

## Resume Here

> **Next Task:** **Live Infrastructure Setup & First Course/Simulation Upload** (follow `docs/DEPLOYMENT.md`; optionally run `npm run test:rules` after installing Java JDK 11+).
>
> **Status:** Parts 1–7 (Zero-Amnesia Repo Memory, Next.js + TypeScript strict app, Firebase Auth/Onboarding + Custom Claims CLI, Zod validation contracts, Firestore Security Rules + Emulator test suite, Card-Free `StorageProvider` + HTML pre-flight linter + `/api/simulations/serve` CSP sandbox, Admin Panel CMS/Studio/Analytics, Student Portal, `docs/DEPLOYMENT.md`, `README.md`, and public-repo privacy audit) are complete with `test:unit`, `typecheck`, `lint`, and `build` passing. *(Note: `Task 3C` live Firestore Emulator execution remains pending local Java JDK 11+.)*

---

## 7-Part Master Checklist

### Part 1: Foundation, Repo Memory & Project Initialization
- [x] **Task 1A:** Create the 5 Zero-Amnesia Repo Memory files (`AGENTS.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `docs/SCHEMA.md`, `docs/PROGRESS.md`).
- [x] **Task 1B:** Install Node.js LTS & Git, verify CLI environment, initialize Git & Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS + ESLint, install `zod`, `firebase`, `firebase-admin`, create folder skeleton, and verify `typecheck` & `lint`.
- [x] **Task 1C:** Define project folder structure (`src/lib/validation/`, `src/lib/firebase/`, `src/lib/storage/`, `src/components/`, `src/app/`) and `.env.example` (zero secrets committed).

### Part 2: Authentication, Roles & Unique Username System
- [x] **Task 2A (User & Auth Contracts):** Implement Zod schemas in `src/lib/validation/user.ts` matching `docs/SCHEMA.md` (`users`, `usernames`, login/register/onboarding/session payloads). *(Remaining domain schemas for `courses`, `topics`, `userProgress`, `analytics` stay queued ahead of DB/Rules CRUD.)*
- [x] **Task 2B:** Configure Firebase Client SDK & Firebase Admin SDK (`src/lib/firebase/client.ts`, `src/lib/firebase/admin.ts`; Auth: Google Sign-In + Email/Password ONLY; NO Phone OTP; NO Firebase Storage; build-safe lazy guards).
- [x] **Task 2C:** Build Auth flows (`/login`, `/register`, `/onboarding` atomic username transaction via `usernames/{lowercase_username}` + `users/{uid}` + `analytics/global`, HttpOnly `__session` cookie + 6h-throttled login tracking, `scripts/set-admin-claim.ts` Admin Custom Claim CLI, `AuthProvider`, and protected `/dashboard` & `/admin` gates).

### Part 3: Domain Zod Contracts, Firestore Security Rules, Composite Indexes & Automated Emulator Tests
- [x] **Task 3A (Domain Zod Contracts):** Implement remaining Zod schemas in `src/lib/validation/course.ts`, `progress.ts`, and `index.ts` matching `docs/SCHEMA.md` (`courses`, `topics`, `userProgress`, `analytics`).
- [x] **Task 3B (Rules, Indexes & Test Suite Authored):** Author `firebase/firestore.rules` (via `firestore-rules-author`), `firebase/firestore.indexes.json`, `firebase.json`, and `tests/rules/firestore.rules.test.ts` (`vitest` + `@firebase/rules-unit-testing`).
- [ ] **Task 3C (Live Emulator Execution):** Run `npm run test:rules` against the Firebase Firestore Emulator *(written and ready; awaiting local **Java JDK 11+** installation on host)*.

### Part 4: HTML Simulation Storage Adapter, Pre-Flight Linter & Sandboxed Runner
- [x] **Task 4-Storage:** Implement `StorageProvider` interface (`src/lib/storage/provider.ts`), Phase 1 **Supabase Storage** adapter (`src/lib/storage/supabase-adapter.ts`) with immutable cache headers (`31536000` / `public, max-age=31536000, immutable`), `R2StorageAdapter` stub (`src/lib/storage/r2-adapter.ts`), factory (`src/lib/storage/index.ts`), and `.env.example` storage vars.
- [x] **Task 4-Preflight:** Implement isomorphic `.html` Pre-Flight Linter (`src/lib/simulation/preflight.ts`) and Vitest unit tests (`tests/unit/preflight.test.ts`; 5/5 passing).
- [x] **Task 4-Uploads:** Implement Admin upload & orphan-cleanup endpoints (`/api/admin/simulations/upload` and `/api/admin/media/upload`).
- [x] **Task 4-Runner:** Implement `postMessage` bridge (`src/lib/simulation/bridge.ts`) and full-viewport `SimulationRunner` (`src/components/simulation/SimulationRunner.tsx`) with `sandbox="allow-scripts allow-pointer-lock allow-forms"`.

### Part 5: Sandboxed Serve Route & Admin Panel (`/admin`)
- [x] **Task 5-Serve (ADR-012):** Implement `GET /api/simulations/serve` (`StorageProvider.downloadAsset`, auth + draft protection, `text/html; charset=utf-8`, strict HTTP CSP `sandbox` header) and update `SimulationRunner` to support serve route & R2 CDN fallback.
- [x] **Task 5A:** Build Admin route guard & layout (`/admin/layout.tsx`) verified via Firebase Auth Custom Claim `admin: true` and overview metrics (`/admin`).
- [x] **Task 5B:** Build Course & Topic CRUD APIs (`/api/admin/courses/**`) and UI (`/admin/courses`, `/admin/courses/[courseId]`) with ordering, Draft/Published toggles, automatic `topicCount` & `readingTimeMin`, and orphan simulation cleanup on delete.
- [x] **Task 5C:** Build shared `MarkdownRenderer` (`react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex`) and Topic & Simulation Studio (`/admin/courses/[courseId]/topics/[topicId]`) with image upload, client-side `.html` pre-flight linter, versioned upload, and live sandboxed preview modal.
- [x] **Task 5D:** Build Student Analytics API (`/api/admin/students`) & Dashboard (`/admin/students`) using `getCountFromServer()` (`totalStudents`, `activeToday`) and cursor-paginated student table.

### Part 6: Student Portal & Learning Experience
- [x] **Task 6A (Landing, Layout, Dashboard & Course View):** Build public landing `/`, protected `(student)` layout navbar, `student-queries.ts`, `(isPublished, slug)` composite index, `/dashboard` course cards with progress bars, and `/courses/[courseSlug]` syllabus.
- [x] **Task 6B (Topic Reader):** Build `/courses/[courseSlug]/[topicSlug]` with shared `MarkdownRenderer` (Markdown/GFM + KaTeX + Bengali/English typography), `/api/student/progress/complete` + `TopicCompletionToggle`, prev/next links, and **"Enter the Simulation"** CTA.
- [x] **Task 6C (Simulation Runner Route):** Wire full-viewport `(sim)/courses/[courseSlug]/[topicSlug]/simulation` to `SimulationRunner` via `/api/simulations/serve`, `StudentSimulationView`, and server-side launch telemetry (`/api/student/simulations/launch` updating `userProgress` + `analytics/global`).

### Part 7: Production Runbook, Public-Repo Privacy Audit & Initial GitHub Push
- [x] **Task 7A (Runbook & README):** Create `docs/DEPLOYMENT.md` (Firebase Spark, Supabase Storage, Admin Bootstrap, Vercel Hobby, Spark guardrails & R2 scale path) and project `README.md`.
- [x] **Task 7B (Verification & Privacy Audit):** Audit repo for secrets/local paths/personal emails (0 leaks), verify `.gitignore` (`!.env.example` included), and pass `test:unit`, `typecheck`, `lint`, and `build`.
- [x] **Task 7C (Initial Git Commit & Push Prep):** Stage clean repository files, commit, and push `main` to `https://github.com/yeatasim-cse9/samir.git` (with explicit Principal Architect approval).

### Part 8: Live Infrastructure Handover (MCP / Console Safety-Gated)
- [ ] **Task 8A:** *(User Action / Explicit Approval)* Create Firebase Spark + Supabase projects, configure `.env.local` & Vercel env vars, and deploy Firestore Security Rules & Indexes (`docs/DEPLOYMENT.md`).
- [ ] **Task 8B:** *(User Action / Explicit Approval)* Run `npm run admin:promote`, publish first Course + Topic + Three.js simulation, and verify live Student Portal + Admin Panel.
