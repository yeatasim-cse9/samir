import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId,
  );
}

interface FirebaseAuthBundle {
  app: FirebaseApp;
  auth: Auth;
  googleProvider: GoogleAuthProvider;
}

let cachedAuthBundle: FirebaseAuthBundle | null = null;
let cachedDb: Firestore | null = null;

function getOrInitApp(): FirebaseApp {
  if (!isFirebaseClientConfigured()) {
    throw new Error(
      "Firebase client environment variables are missing. Check NEXT_PUBLIC_FIREBASE_* in your .env.local file.",
    );
  }
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

/**
 * Lazily initializes and returns ONLY Firebase App + Auth singletons.
 * Separated from Firestore so auth pages never bundle `@firebase/firestore` (~267 KiB+).
 * Note: Firebase Cloud Storage is permanently excluded (ADR-003).
 */
export function getFirebaseAuth(): FirebaseAuthBundle {
  if (cachedAuthBundle) {
    return cachedAuthBundle;
  }

  const app = getOrInitApp();
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  cachedAuthBundle = { app, auth, googleProvider };
  return cachedAuthBundle;
}

/**
 * Lazily imports and initializes Firestore only if a client component explicitly needs it.
 */
export async function getFirebaseDb(): Promise<Firestore> {
  if (cachedDb) {
    return cachedDb;
  }

  const app = getOrInitApp();
  const { getFirestore } = await import("firebase/firestore");
  cachedDb = getFirestore(app);
  return cachedDb;
}
