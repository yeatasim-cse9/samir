import fs from "node:fs";
import path from "node:path";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type UserRecord } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function loadLocalEnv(): void {
  const envCandidates = [".env.local", ".env"];
  for (const file of envCandidates) {
    const fullPath = path.resolve(process.cwd(), file);
    if (fs.existsSync(fullPath) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(fullPath);
    }
  }
}

function initAdmin(): void {
  if (getApps().length > 0) {
    return;
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();

  if (projectId && clientEmail && privateKey) {
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    return;
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp({
      credential: applicationDefault(),
    });
    return;
  }

  throw new Error(
    "Missing Firebase Admin credentials. Set FIREBASE_ADMIN_* in .env.local or GOOGLE_APPLICATION_CREDENTIALS.",
  );
}

async function resolveUser(identifier: string): Promise<UserRecord> {
  const auth = getAuth();
  if (identifier.includes("@")) {
    return auth.getUserByEmail(identifier);
  }
  return auth.getUser(identifier);
}

async function main(): Promise<void> {
  const identifier = process.argv[2]?.trim();
  if (!identifier) {
    console.error("Usage: npm run admin:promote -- <uid-or-email>");
    process.exit(1);
  }

  loadLocalEnv();
  initAdmin();

  const auth = getAuth();
  const db = getFirestore();

  const user = await resolveUser(identifier);
  const existingClaims = user.customClaims ?? {};

  // Set authoritative Firebase Auth Custom Claim (ADR-002 / ADR-010)
  await auth.setCustomUserClaims(user.uid, {
    ...existingClaims,
    admin: true,
  });

  // Mirror role: "admin" in users/{uid} if profile already exists
  const userRef = db.collection("users").doc(user.uid);
  const userSnap = await userRef.get();
  if (userSnap.exists) {
    await userRef.update({ role: "admin" });
  }

  console.log(
    `Promoted user ${user.uid} (${user.email ?? "no-email"}) with Custom Claim { admin: true }${
      userSnap.exists ? ' and mirrored role: "admin" in users/' + user.uid : " (no users/{uid} doc yet)"
    }.`,
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error("Admin promotion failed:", message);
  process.exit(1);
});
