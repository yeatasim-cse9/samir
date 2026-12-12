import { NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase/admin";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";
import { sessionTokenInputSchema } from "@/lib/validation/user";

const LOGIN_THROTTLE_MS = 6 * 60 * 60 * 1000; // 6 hours

function extractMillis(value: unknown): number | null {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (value instanceof Date) {
    return value.getTime();
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toMillis" in value &&
    typeof (value as { toMillis: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return null;
}

export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Server authentication is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = sessionTokenInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid session payload.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const adminAuth = getAdminAuth();
    const decodedToken = await adminAuth.verifyIdToken(parsed.data.idToken, true);
    const isAdmin = decodedToken.admin === true;

    const sessionCookie = await adminAuth.createSessionCookie(
      parsed.data.idToken,
      { expiresIn: SESSION_MAX_AGE_SECONDS * 1000 },
    );

    const adminDb = getAdminDb();
    const userRef = adminDb.collection("users").doc(decodedToken.uid);
    const userSnap = await userRef.get();
    const hasProfile = userSnap.exists;

    if (hasProfile) {
      const data = userSnap.data();
      const lastLoginMs = extractMillis(data?.lastLoginAt);
      const nowMs = Date.now();

      if (lastLoginMs === null || nowMs - lastLoginMs >= LOGIN_THROTTLE_MS) {
        await userRef.update({
          lastLoginAt: FieldValue.serverTimestamp(),
          loginCount: FieldValue.increment(1),
        });
      }
    }

    const response = NextResponse.json(
      { hasProfile, isAdmin },
      { status: 200 },
    );

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    console.error(
      "[api/auth/session] failed:",
      error instanceof Error ? error.message : String(error),
    );
    return NextResponse.json(
      { error: "Invalid or expired Firebase ID token." },
      { status: 401 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
