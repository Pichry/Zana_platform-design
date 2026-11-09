import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

initializeApp();
const db = getFirestore();

// Set with: firebase functions:secrets:set PEXELS_API_KEY
// Leave unset and this source is silently skipped — search still works with
// Open Food Facts + Wikimedia Commons, which need no key.
const pexelsApiKey = defineSecret("PEXELS_API_KEY");

const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RASTER_EXT = /\.(jpe?g|png|webp)$/i;

type ImageResult = {
  id: string;
  url: string;
  thumbUrl: string;
  label: string;
  source: "Open Food Facts" | "Wikimedia Commons" | "Pexels";
  attribution?: string;
};

function normalizeQuery(raw: unknown): string {
  if (typeof raw !== "string") throw new HttpsError("invalid-argument", "query must be a string");
  const q = raw.trim().toLowerCase().slice(0, 80);
  if (q.length < 2) throw new HttpsError("invalid-argument", "query must be at least 2 characters");
  return q;
}

async function searchOpenFoodFacts(query: string): Promise<ImageResult[]> {
  const url =
    "https://world.openfoodfacts.org/cgi/search.pl?" +
    new URLSearchParams({
      search_terms: query,
      search_simple: "1",
      action: "process",
      json: "1",
      page_size: "6",
      fields: "product_name,image_front_small_url,image_url,brands,code",
    });
  // Open Food Facts' API policy requires a descriptive User-Agent identifying
  // the app and a contact — requests without one are blocked. Update the
  // contact email below to your own before deploying to production.
  const res = await fetch(url, {
    headers: { "User-Agent": "MotariWawe/1.0 (+contact: support@motariwawe.app)" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const products = (data?.products ?? []) as any[];
  return products
    .map((p): ImageResult | null => {
      const img = p.image_front_small_url || p.image_url;
      if (!img) return null;
      return {
        id: `off-${p.code ?? img}`,
        url: p.image_url || img,
        thumbUrl: img,
        label: [p.product_name, p.brands].filter(Boolean).join(" — ") || query,
        source: "Open Food Facts",
        attribution: "openfoodfacts.org (CC BY-SA)",
      };
    })
    .filter((x): x is ImageResult => x !== null)
    .slice(0, 5);
}

async function searchWikimedia(query: string): Promise<ImageResult[]> {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `${query} filetype:bitmap`,
      gsrlimit: "10",
      gsrnamespace: "6",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "300",
      format: "json",
      origin: "*",
    });
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const pages = Object.values(data?.query?.pages ?? {}) as any[];
  return pages
    .map((p): ImageResult | null => {
      const info = p.imageinfo?.[0];
      if (!info) return null;
      const fileUrl: string = info.thumburl || info.url;
      if (!RASTER_EXT.test(fileUrl)) return null;
      const artist = info.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, "").trim();
      const license = info.extmetadata?.LicenseShortName?.value;
      return {
        id: `wm-${p.pageid}`,
        url: info.url,
        thumbUrl: fileUrl,
        label: (p.title as string).replace(/^File:/, "").replace(RASTER_EXT, ""),
        source: "Wikimedia Commons",
        attribution: [artist, license].filter(Boolean).join(" · ") || "Wikimedia Commons",
      };
    })
    .filter((x): x is ImageResult => x !== null)
    .slice(0, 5);
}

async function searchPexels(query: string, apiKey: string): Promise<ImageResult[]> {
  const url = `https://api.pexels.com/v1/search?${new URLSearchParams({
    query: `${query} food grocery`,
    per_page: "5",
  })}`;
  const res = await fetch(url, { headers: { Authorization: apiKey } });
  if (!res.ok) return [];
  const data = (await res.json()) as any;
  const photos = (data?.photos ?? []) as any[];
  return photos.map(
    (p): ImageResult => ({
      id: `pexels-${p.id}`,
      url: p.src?.large ?? p.src?.original,
      thumbUrl: p.src?.medium ?? p.src?.small,
      label: p.alt || query,
      source: "Pexels",
      attribution: `Photo by ${p.photographer} on Pexels`,
    }),
  );
}

export const searchGroceryImages = onCall(
  { secrets: [pexelsApiKey], cors: true },
  async (request) => {
    const query = normalizeQuery(request.data?.query);

    const cacheRef = db.collection("imageSearchCache").doc(query);
    const cached = await cacheRef.get();
    if (cached.exists) {
      const data = cached.data()!;
      if (Date.now() - (data.cachedAt?.toMillis?.() ?? 0) < CACHE_TTL_MS) {
        return { results: data.results as ImageResult[], cached: true };
      }
    }

    const key = pexelsApiKey.value();
    const [off, wikimedia, pexels] = await Promise.allSettled([
      searchOpenFoodFacts(query),
      searchWikimedia(query),
      key ? searchPexels(query, key) : Promise.resolve([]),
    ]);

    const results: ImageResult[] = [
      ...(off.status === "fulfilled" ? off.value : []),
      ...(pexels.status === "fulfilled" ? pexels.value : []),
      ...(wikimedia.status === "fulfilled" ? wikimedia.value : []),
    ].slice(0, 5);

    await cacheRef.set({ results, cachedAt: FieldValue.serverTimestamp(), query });

    return { results, cached: false };
  },
);

export const saveShoppingListItem = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in to save shopping list items.");
  }
  const { listId, itemId, productName, quantity, unit, estimatedPrice, imageUrl, imageStoragePath, imageSource } =
    request.data ?? {};

  if (typeof listId !== "string" || !listId) {
    throw new HttpsError("invalid-argument", "listId is required");
  }
  if (typeof productName !== "string" || !productName.trim()) {
    throw new HttpsError("invalid-argument", "productName is required");
  }
  if (typeof quantity !== "number" || quantity <= 0) {
    throw new HttpsError("invalid-argument", "quantity must be a positive number");
  }
  if (typeof unit !== "string" || !unit) {
    throw new HttpsError("invalid-argument", "unit is required");
  }

  const listRef = db.collection("shoppingLists").doc(listId);
  const list = await listRef.get();
  if (list.exists && list.data()?.ownerUid !== request.auth.uid) {
    throw new HttpsError("permission-denied", "You don't own this shopping list.");
  }
  if (!list.exists) {
    await listRef.set({ ownerUid: request.auth.uid, createdAt: FieldValue.serverTimestamp() });
  }

  const itemRef = itemId
    ? listRef.collection("items").doc(itemId)
    : listRef.collection("items").doc();
  const existing = await itemRef.get();

  const item = {
    productName: productName.trim().slice(0, 120),
    quantity,
    unit,
    estimatedPrice: typeof estimatedPrice === "number" ? estimatedPrice : null,
    imageUrl: typeof imageUrl === "string" ? imageUrl : null,
    imageStoragePath: typeof imageStoragePath === "string" ? imageStoragePath : null,
    imageSource: typeof imageSource === "string" ? imageSource : null,
    updatedAt: FieldValue.serverTimestamp(),
    ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
  };

  await itemRef.set(item, { merge: true });
  return { itemId: itemRef.id };
});
