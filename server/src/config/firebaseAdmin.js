import admin from 'firebase-admin';
import 'dotenv/config';
import logger from '../utils/logger.js';

// S11: initialization must never take the whole API down. Previously a
// failed init called process.exit(1); now we record readiness and let the
// rest of the server run — Google sign-in checks `firebaseAdminReady` and
// answers 503 while everything else keeps working. The service-account
// JSON is no longer kept in the repo (S1); credentials come from the
// GOOGLE_APPLICATION_CREDENTIALS environment variable.
export let firebaseAdminReady = false;

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  logger.warn(
    'WARNING: GOOGLE_APPLICATION_CREDENTIALS is not set — Google sign-in will be unavailable.'
  );
}

try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
  firebaseAdminReady = true;
  logger.debug('Firebase Admin SDK Initialized Successfully.');
} catch (error) {
  logger.error(
    'Firebase Admin SDK Initialization Failed — Google sign-in disabled, server continues without it:',
    error.message
  );
}

export default admin;
