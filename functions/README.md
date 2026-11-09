# Grocery image search — Cloud Functions backend

Two callable functions:

- **`searchGroceryImages({ query })`** — searches Open Food Facts + Wikimedia Commons (+ Pexels if a key is set), caches results in Firestore (`imageSearchCache/{query}`, 7-day TTL) to avoid duplicate upstream requests.
- **`saveShoppingListItem({ listId, itemId?, productName, quantity, unit, estimatedPrice?, imageUrl?, imageStoragePath?, imageSource? })`** — validates and writes to `shoppingLists/{listId}/items/{itemId}`. Requires a signed-in caller; a list is only writable by its owner.

## Why this needs to exist

Open Food Facts blocks requests without a descriptive `User-Agent` header, which browsers won't let client-side `fetch()` set — so that source only works reliably from here, not from the page directly. This is also where a paid/licensed image provider's API key belongs: it's read from a Secret, never shipped to the browser.

## One-time setup (not something I can do for you — needs your Google account)

1. Create a Firebase project at https://console.firebase.google.com, or `firebase projects:create` via the CLI.
2. `npm install -g firebase-tools` (if you don't have it), then `firebase login`.
3. From the project root: `firebase use --add` and pick the project you just created.
4. Enable Firestore and Storage for that project in the console (Native mode).
5. Enable Authentication (whichever sign-in method you want) — `saveShoppingListItem` requires an authenticated caller.
6. `cd functions && pnpm install`.
7. Update the contact email in `searchOpenFoodFacts`'s User-Agent string in `src/index.ts` to your own, per Open Food Facts' API usage policy.
8. (Optional) Add a licensed provider: `firebase functions:secrets:set PEXELS_API_KEY` — get a free key at https://www.pexels.com/api/. Leave unset and that source is simply skipped.
9. Deploy: `pnpm run deploy` (from `functions/`), or `firebase deploy --only functions,firestore:rules,storage:rules` from the project root.

## Local testing without deploying

`pnpm run serve` starts the Firebase emulators (functions + Firestore + Storage) — nothing touches production.

## Wiring up the frontend

Once deployed, set these in the project root's `.env.local` (see `.env.local.example`) and the app automatically calls the Cloud Function instead of hitting the search APIs directly — no other code changes needed:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

All of these are public client config (safe to ship in the frontend bundle) — Firebase's real security boundary is `firestore.rules` / `storage.rules`, not keeping this config secret.
