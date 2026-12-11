# AGENTS.md — Zero-Amnesia Engineering Contract

This repository implements an **Interactive Educational Blog & HTML Simulation Platform**.
Every AI agent and human contributor operating in this workspace MUST follow this contract without exception.

---

## Mandatory Startup Protocol

Before proposing architecture, editing files, installing packages, or writing any code, every agent session **MUST** read all 5 Repo Memory files in full:

1. `AGENTS.md` (this file — invariants, safety gates, Definition of Done)
2. `docs/SPEC.md` (locked product specification, routes, and boundaries)
3. `docs/DECISIONS.md` (append-only Architecture Decision Records)
4. `docs/SCHEMA.md` (exact Firestore collections, fields, and Storage key contracts)
5. `docs/PROGRESS.md` (current "Resume Here" pointer and 7-Part Master Checklist)

---

## The 7 Non-Negotiable Rules

1. **NO Phone OTP:**
   Phone authentication is permanently excluded. Use **Firebase Authentication (Spark free tier)** with **Google Sign-In + Email/Password ONLY**. Never suggest, configure, or scaffold Phone Auth.

2. **NO Firebase Cloud Storage:**
   Firebase Storage requires the paid Blaze plan and is permanently excluded. All uploaded HTML simulations and blog images MUST go through the `StorageProvider` adapter interface at `src/lib/storage/provider.ts`. Phase 1 uses **100% card-free Supabase Storage**, designed to swap cleanly to Cloudflare R2 later with zero application-code rewrites.

3. **NO Raw HTML in Firestore & NO `dangerouslySetInnerHTML`:**
   Never store raw `.html` simulation payloads in Firestore documents and never render HTML via `dangerouslySetInnerHTML`. Uploaded `.html` files live in Object Storage under immutable, versioned paths (`v{timestamp}.html`) and render strictly inside a sandboxed `<iframe>`. Simulation CSP/sandbox configuration must permit external libraries from `cdnjs.cloudflare.com` (e.g., Three.js) and fonts from `fonts.googleapis.com`.

4. **NO Client-Side Admin Promotion:**
   Admin access is governed strictly by **Firebase Auth Custom Claims (`admin: true`)** assigned via privileged server/Admin SDK tooling only. Admin privileges MUST be verified in both Next.js server routes/actions and Cloud Firestore Security Rules. Client code must never be permitted to set or escalate `role` or admin claims.

5. **Zero Invented Fields or Routes & Mandatory Zod Validation:**
   Never invent Firestore fields, collection names, storage keys, or application routes outside `docs/SPEC.md` and `docs/SCHEMA.md`. If a schema or spec change is required, propose and record it in `docs/SPEC.md`, `docs/SCHEMA.md`, and `docs/DECISIONS.md` first. Every database read/write boundary and API request/response payload MUST be validated at runtime with **Zod** (`src/lib/validation/`).

6. **Strict MCP Safety Gate:**
   Never invoke write, mutating, deploy, push, or delete MCP calls (including GitHub repo creation, branch push, PR creation, Firebase deployment, Firestore rules deployment, or Auth/DB mutations) without explicit approval from the Principal Architect for that specific step.

7. **Definition of Done:**
   A task in `docs/PROGRESS.md` may ONLY be marked `[x]` after:
   - `tsc --noEmit` passes with zero errors (TypeScript strict mode),
   - `eslint` passes with zero errors,
   - All relevant unit/integration/Firebase Emulator Security Rules tests pass, and
   - `docs/PROGRESS.md` is updated with `[x]` for the completed task and the exact next **"Resume Here"** pointer.

---

## Working Discipline

- **No Unapproved Coding:** Never create, edit, install, commit, or deploy outside the explicitly approved task scope.
- **Documentation Integrity:** Keep `docs/DECISIONS.md` append-only. Keep `docs/PROGRESS.md` accurate at the end of every completed task.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
