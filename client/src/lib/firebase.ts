import { logger } from '@/lib/logger';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let cachedAuth: Auth | null = null;
let initAttempted = false;

/**
 * S10: Firebase used to be initialized at module import time —
 * `getAuth()` threw `auth/invalid-api-key` during render whenever the
 * NEXT_PUBLIC_FIREBASE_* variables were unset, crashing the login and
 * signup pages entirely. Initialization is now lazy and guarded: callers
 * get `null` when Firebase is not configured and can disable the Google
 * button instead of crashing.
 */
export function getFirebaseAuth(): Auth | null {
  if (cachedAuth) return cachedAuth;
  if (initAttempted) return null;
  initAttempted = true;

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    if (process.env.NODE_ENV !== 'production') {
      logger.warn(
        'Firebase is not configured (NEXT_PUBLIC_FIREBASE_* missing); Google sign-in is disabled.'
      );
    }
    return null;
  }

  try {
    const app: FirebaseApp = !getApps().length
      ? initializeApp(firebaseConfig)
      : getApp();
    cachedAuth = getAuth(app);
    return cachedAuth;
  } catch {
    return null;
  }
}
