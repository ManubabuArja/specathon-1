import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const apiKey = process.env.REACT_APP_FIREBASE_API_KEY;
const authDomain = process.env.REACT_APP_FIREBASE_AUTH_DOMAIN;
const projectId = process.env.REACT_APP_FIREBASE_PROJECT_ID;
const appId = process.env.REACT_APP_FIREBASE_APP_ID;

export const AUTH_ENABLED = Boolean(apiKey && authDomain && projectId && appId);

let authInstance = null;
if (AUTH_ENABLED) {
  const firebaseConfig = { apiKey, authDomain, projectId, appId };
  const app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
} else {
  // In dev without config, keep auth disabled to prevent runtime errors
  // Consumers should check AUTH_ENABLED before using auth features
  // eslint-disable-next-line no-console
  console.warn('Firebase auth disabled: missing REACT_APP_FIREBASE_* env vars');
}

export const auth = authInstance;



