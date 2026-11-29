import { initializeApp } from 'firebase/app';
import {
  getToken,
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck,
} from 'firebase/app-check';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const dbConfigId =
  'firestoreDatabaseId' in firebaseConfig && typeof firebaseConfig.firestoreDatabaseId === 'string'
    ? firebaseConfig.firestoreDatabaseId
    : undefined;

/**
 * Initialized Cloud Firestore client bound to the configured project database.
 */
export const db = dbConfigId ? getFirestore(app, dbConfigId) : getFirestore(app);

/**
 * Initialized Firebase Authentication client for guest and Google sign-in.
 */
export const auth = getAuth(app);

let appCheckInstance: AppCheck | null = null;
const recaptchaSiteKey = String(import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY ?? '').trim();

if (typeof window !== 'undefined' && recaptchaSiteKey) {
  appCheckInstance = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}

let cachedAccessToken: string | null = null;

/**
 * Returns a Firebase App Check token header value when App Check is enabled on the client,
 * or null in local/test mode.
 */
export async function getAppCheckToken(): Promise<string | null> {
  if (!appCheckInstance) return null;
  try {
    const result = await getToken(appCheckInstance, false);
    return result.token || null;
  } catch {
    return null;
  }
}

/**
 * Subscribes to Firebase Authentication state changes.
 */
export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Signs in with Google OAuth popup including Google Chat scopes and caches the Workspace access token.
 */
export async function signInWithGoogle(): Promise<{ user: User; accessToken: string }> {
  const provider = new GoogleAuthProvider();
  provider.addScope('https://www.googleapis.com/auth/chat.messages');
  provider.addScope('https://www.googleapis.com/auth/chat.spaces');
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedAccessToken = credential?.accessToken ?? null;
  return { user: result.user, accessToken: cachedAccessToken ?? '' };
}

/**
 * Returns the cached Google Workspace OAuth access token for the current session, if any.
 */
export function getAccessToken(): string | null {
  return cachedAccessToken;
}

/**
 * Signs in anonymously for silent cloud persistence without requiring a full account.
 */
export async function signInAsGuest(): Promise<User> {
  const result = await signInAnonymously(auth);
  return result.user;
}

/**
 * Signs out the current Firebase user and clears cached Google Workspace access tokens.
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
  cachedAccessToken = null;
}

async function warmFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch {
    // Non-fatal offline warm-up failure
  }
}

void warmFirestoreConnection();
