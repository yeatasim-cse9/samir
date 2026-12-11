"use client";

import type { User } from "firebase/auth";

export interface SyncSessionResult {
  hasProfile: boolean;
  isAdmin: boolean;
}

/**
 * Exchanges a Firebase client ID token for the server-side HttpOnly `__session` cookie
 * and returns onboarding/admin routing metadata.
 */
export async function syncServerSession(user: User): Promise<SyncSessionResult> {
  const idToken = await user.getIdToken(true);
  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });

  const payload = (await response.json().catch(() => ({}))) as Partial<SyncSessionResult> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(payload.error ?? "Failed to establish authenticated session.");
  }

  return {
    hasProfile: Boolean(payload.hasProfile),
    isAdmin: Boolean(payload.isAdmin),
  };
}

export function getPostAuthRedirectPath(result: SyncSessionResult): string {
  if (!result.hasProfile) {
    return "/onboarding";
  }
  return result.isAdmin ? "/admin" : "/dashboard";
}

/**
 * Maps common Firebase Auth client error codes to user-friendly messages.
 */
export function formatFirebaseAuthError(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Invalid email or password.";
      case "auth/email-already-in-use":
        return "An account with this email already exists.";
      case "auth/weak-password":
        return "Password is too weak. Use at least 8 characters.";
      case "auth/popup-closed-by-user":
        return "Google sign-in popup was closed before completing.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      default:
        break;
    }
  }

  return error instanceof Error ? error.message : "Authentication failed. Please try again.";
}
