# Production Deployment Runbook (100% Card-Free Phase 1)

This runbook deploys the **Interactive Educational Blog & HTML Simulation Platform** on 100% card-free tiers (**Firebase Spark + Supabase Storage Free + Vercel Hobby**).

---

## 1. Firebase Spark Project Setup

1. Open the [Firebase Console](https://console.firebase.google.com/) and create a new project on the **Spark (Free)** plan. (Do **not** upgrade to Blaze.)
2. **Enable Authentication Providers:**
   - Go to **Build -> Authentication -> Sign-in method**.
   - Enable **Email/Password**.
   - Enable **Google** (select a project support email).
   - **NEVER enable Phone Auth / SMS OTP** (ADR-001).
   - Under **Authentication -> Settings -> User account linking**, verify **"Link accounts that use the same email"** / **"One account per email address"** is enabled so Google and Email/Password logins map cleanly to one UID.
3. **Register Web App Credentials:**
   - Go to **Project Settings -> General -> Your apps -> Web (`</>`)**.
   - Copy the config values into `.env.local` (and later Vercel) for:
     - `NEXT_PUBLIC_FIREBASE_API_KEY`
     - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
     - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
     - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
     - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - Do **not** set `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` (Firebase Cloud Storage is excluded per ADR-003).
4. **Create Cloud Firestore Database:**
   - Go to **Build -> Firestore Database -> Create database**.
   - Choose **Production mode** and select your preferred region.
5. **Generate Local Service Account Key (Keep Gitignored!):**
   - Go to **Project Settings -> Service accounts -> Generate new private key**.
   - Keep the downloaded JSON local and **never** commit it (covered by `*firebase-adminsdk*.json` and `service-account*.json` in `.gitignore`).
   - Extract `project_id`, `client_email`, and `private_key` into `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` (preserving `\n` inside quotes).
6. **Deploy Firestore Security Rules & Composite Indexes:**
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest use --add
   npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes
   ```

---

## 2. Supabase Storage Setup (100% Card-Free)

1. Create a free project at [Supabase](https://supabase.com/).
2. Go to **Storage -> New bucket**:
   - Bucket name: `edu-assets`
   - Enable **Public bucket** (for `.webp`/`.png`/`.jpg` blog images; HTML simulations are delivered securely via `/api/simulations/serve` per ADR-012 so Supabase's `text/plain` rewrite never blocks simulation rendering).
3. Go to **Project Settings -> API** and copy into `.env.local` / Vercel:
   - `STORAGE_PROVIDER=supabase`
   - `SUPABASE_URL=https://<your-project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>` *(server-only — never expose with `NEXT_PUBLIC_`)*
   - `SUPABASE_STORAGE_BUCKET=edu-assets`
   - `NEXT_PUBLIC_STORAGE_ORIGIN=https://<your-project-ref>.supabase.co`

---

## 3. Admin Bootstrap (Custom Claim `admin: true`)

Admin privileges are governed exclusively by Firebase Auth Custom Claims (`admin: true`, ADR-002 / ADR-010).

1. Sign up once via `/register` or `/login` on the app (or create the user in Firebase Auth Console) using your admin email.
2. With `.env.local` populated (or `GOOGLE_APPLICATION_CREDENTIALS` set), run the local promotion CLI:
   ```bash
   npm run admin:promote -- your-admin-email@example.com
   ```
3. **Refresh Session:** If you are already signed in, **sign out and sign back in** so Firebase refreshes the ID token and `/api/auth/session` mints a new `__session` cookie containing `{ admin: true }`.
4. Navigate to `/admin` to access Course/Topic CRUD, the Markdown + KaTeX Blog Editor, HTML Simulation Uploader, and Student Analytics.

---

## 4. Vercel Hobby Deployment

1. Import the GitHub repository (`yeatasim-cse9/samir`) into [Vercel](https://vercel.com/) on the **Hobby (Free)** tier.
2. Under **Project Settings -> Environment Variables**, add every key from `.env.example`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `FIREBASE_ADMIN_PROJECT_ID`
   - `FIREBASE_ADMIN_CLIENT_EMAIL`
   - `FIREBASE_ADMIN_PRIVATE_KEY`
   - `STORAGE_PROVIDER=supabase`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET=edu-assets`
   - `NEXT_PUBLIC_STORAGE_ORIGIN`
3. Deploy the project.
4. **Authorize Production Domain in Firebase Auth:**
   - Copy your deployed Vercel domain (e.g., `your-app.vercel.app` and any custom domain).
   - Open **Firebase Console -> Authentication -> Settings -> Authorized domains -> Add domain** and add the Vercel domain so Google Sign-In and Email auth redirects succeed.

---

## 5. Zero-Cost Guardrails & Future R2 Scale Path

### Firebase Spark Free-Tier Watchpoints
- **Daily Spark Quotas:** `50,000` Firestore reads/day, `20,000` writes/day, `20,000` deletes/day.
- **Built-In Protections Already Active:**
  - `/api/auth/session` throttles `lastLoginAt` / `loginCount` writes to once every **6 hours** per user.
  - `/api/admin/students` and `/admin` use Firestore `getCountFromServer()` (`count()`) and cursor pagination (`limit=20`) instead of full collection scans.
  - Replaced or deleted simulations automatically trigger best-effort orphan cleanup via `StorageProvider.deleteAsset()` (ADR-005).

### Scaling to Cloudflare R2 Later (Zero App Rewrite)
When traffic outgrows Supabase free egress/storage:
1. Implement the Cloudflare R2 S3-compatible upload/download/delete calls inside `src/lib/storage/r2-adapter.ts` (`R2StorageAdapter`).
2. Configure `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_URL` in environment variables.
3. Set `STORAGE_PROVIDER=r2` (and `NEXT_PUBLIC_STORAGE_ORIGIN=<your-r2-custom-domain>`). Because R2 serves `.html` with `Content-Type: text/html; charset=utf-8` directly from custom domains, `SimulationRunner` automatically supports direct CDN URLs when `STORAGE_PROVIDER=r2` (ADR-003 / ADR-012).
