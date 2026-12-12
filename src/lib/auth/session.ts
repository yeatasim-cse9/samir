import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { DecodedIdToken } from "firebase-admin/auth";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase/admin";
import {
  userProfileSchema,
  type AuthProviderType,
  type UserProfile,
} from "@/lib/validation/user";

export const SESSION_COOKIE_NAME = "__session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

export interface SessionUser {
  uid: string;
  email: string | null;
  isAdmin: boolean;
  authProvider: AuthProviderType;
}

/**
 * Normalizes Firebase's sign_in_provider string to the locked enum ("google" | "password").
 */
export function deriveAuthProvider(signInProvider?: string): AuthProviderType {
  return signInProvider === "google.com" ? "google" : "password";
}

function toSessionUser(decoded: DecodedIdToken): SessionUser {
  return {
    uid: decoded.uid,
    email: decoded.email ?? null,
    // Admin privilege is strictly determined by Firebase Auth Custom Claims (ADR-002).
    isAdmin: decoded.admin === true,
    authProvider: deriveAuthProvider(decoded.firebase?.sign_in_provider),
  };
}

/**
 * Reads and verifies the HttpOnly `__session` cookie on the server.
 * Returns null if unauthenticated, invalid, revoked, or Firebase Admin is unconfigured.
 */
export const getServerSession = cache(
  async (): Promise<SessionUser | null> => {
    if (!isFirebaseAdminConfigured()) {
      return null;
    }

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      return null;
    }

    try {
      await connection();
      const decoded = await getAdminAuth().verifySessionCookie(
        sessionCookie,
        true,
      );
      return toSessionUser(decoded);
    } catch {
      return null;
    }
  },
);

/**
 * Fetches and Zod-validates `users/{uid}` from Firestore via Admin SDK.
 */
export const getUserProfileByUid = cache(
  async (uid: string): Promise<UserProfile | null> => {
    if (!isFirebaseAdminConfigured()) {
      return null;
    }

    const snap = await getAdminDb().collection("users").doc(uid).get();
    if (!snap.exists) {
      return null;
    }

    const parsed = userProfileSchema.safeParse(snap.data());
    return parsed.success ? parsed.data : null;
  },
);

export type AdminApiAuthResult =
  | { ok: true; session: SessionUser }
  | { ok: false; status: 401 | 403; error: string };

/**
 * Shared guard for Admin App Router API routes (ADR-002 / ADR-009).
 */
export async function verifyAdminApiRequest(): Promise<AdminApiAuthResult> {
  const session = await getServerSession();
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (!session.isAdmin) {
    return { ok: false, status: 403, error: "Admin privileges required." };
  }
  return { ok: true, session };
}

export async function requireAdminApiContext(): Promise<
  | { ok: true; session: SessionUser; db: ReturnType<typeof getAdminDb> }
  | { ok: false; status: 401 | 403 | 503; error: string }
> {
  const auth = await verifyAdminApiRequest();
  if (!auth.ok) {
    return auth;
  }
  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Firebase Admin SDK is not configured.",
    };
  }
  return { ok: true, session: auth.session, db: getAdminDb() };
}

export async function requireAdminPageSession(): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.isAdmin) {
    redirect("/dashboard");
  }
  return session;
}

export async function requireStudentApiContext(): Promise<
  | { ok: true; session: SessionUser; db: ReturnType<typeof getAdminDb> }
  | { ok: false; status: 401 | 503; error: string }
> {
  const session = await getServerSession();
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Firebase Admin SDK is not configured.",
    };
  }
  return { ok: true, session, db: getAdminDb() };
}
