// Optional Firebase wiring. The app works fully without any of this configured —
// image search falls back to direct browser calls (see imageSearchApi.ts), and
// every other screen already runs on local React state, same as before.
//
// Set VITE_FIREBASE_* in .env.local (see .env.local.example) to activate the
// Cloud Functions-backed search + Firestore persistence described in functions/README.md.

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId);

let appPromise: Promise<import("firebase/app").FirebaseApp> | null = null;

async function getApp() {
  if (!isFirebaseConfigured) return null;
  if (!appPromise) {
    appPromise = import("firebase/app").then(({ initializeApp }) => initializeApp(config));
  }
  return appPromise;
}

export async function callSearchGroceryImages(query: string) {
  const app = await getApp();
  if (!app) return null;
  const { getFunctions, httpsCallable } = await import("firebase/functions");
  const fn = httpsCallable(getFunctions(app), "searchGroceryImages");
  const res = await fn({ query });
  return (res.data as { results: unknown[] }).results;
}
