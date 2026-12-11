import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { getServerSession } from "@/lib/auth/session";
import { onboardingInputSchema } from "@/lib/validation/user";

class ConflictError extends Error {
  readonly code: "USERNAME_TAKEN" | "PROFILE_EXISTS";

  constructor(code: "USERNAME_TAKEN" | "PROFILE_EXISTS", message: string) {
    super(message);
    this.code = code;
  }
}

export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Server authentication is not configured." },
      { status: 503 },
    );
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (!session.email) {
    return NextResponse.json(
      { error: "Authenticated account must include an email address." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = onboardingInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { username, displayName } = parsed.data;
  const adminDb = getAdminDb();

  try {
    await adminDb.runTransaction(async (tx) => {
      const usernameRef = adminDb.collection("usernames").doc(username);
      const userRef = adminDb.collection("users").doc(session.uid);
      const analyticsRef = adminDb.collection("analytics").doc("global");

      const [usernameSnap, userSnap, analyticsSnap] = await Promise.all([
        tx.get(usernameRef),
        tx.get(userRef),
        tx.get(analyticsRef),
      ]);

      if (usernameSnap.exists) {
        throw new ConflictError(
          "USERNAME_TAKEN",
          "That username is already taken. Please choose another.",
        );
      }

      if (userSnap.exists) {
        throw new ConflictError(
          "PROFILE_EXISTS",
          "User profile has already been created.",
        );
      }

      const now = FieldValue.serverTimestamp();

      tx.set(usernameRef, {
        uid: session.uid,
        createdAt: now,
      });

      // Role is always hardcoded server-side to "student" on onboarding (ADR-002).
      tx.set(userRef, {
        uid: session.uid,
        username,
        displayName,
        email: session.email,
        authProvider: session.authProvider,
        role: "student",
        createdAt: now,
        lastLoginAt: now,
        loginCount: 1,
      });

      if (!analyticsSnap.exists) {
        tx.set(analyticsRef, {
          totalStudents: 1,
          totalSimulationsOpened: 0,
          updatedAt: now,
        });
      } else {
        tx.update(analyticsRef, {
          totalStudents: FieldValue.increment(1),
          updatedAt: now,
        });
      }
    });

    return NextResponse.json({ ok: true, username }, { status: 201 });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Unable to complete onboarding. Please try again." },
      { status: 500 },
    );
  }
}
