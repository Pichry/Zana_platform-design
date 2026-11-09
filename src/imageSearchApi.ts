import { useEffect, useState } from "react";
import { callSearchGroceryImages } from "./firebase";

export type ImageResult = {
  id: string;
  url: string;
  thumbUrl: string;
  label: string;
  source: "Open Food Facts" | "Wikimedia Commons" | "Pexels";
  attribution?: string;
};

const CACHE_PREFIX = "motari-image-search:";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24h client-side cache
const inFlight = new Map<string, Promise<ImageResult[]>>();

function readCache(key: string): ImageResult[] | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const { at, results } = JSON.parse(raw);
    if (Date.now() - at > CACHE_TTL_MS) return null;
    return results;
  } catch {
    return null;
  }
}

function writeCache(key: string, results: ImageResult[]) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), results }));
  } catch {
    // storage full or unavailable — caching is a nice-to-have, never fatal
  }
}

const RASTER_EXT = /\.(jpe?g|png|webp)$/i;

async function searchWikimedia(query: string): Promise<ImageResult[]> {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `${query} filetype:bitmap`,
      gsrlimit: "12",
      gsrnamespace: "6",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "300",
      format: "json",
      origin: "*",
    });
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikimedia ${res.status}`);
  const data = await res.json();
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

async function searchOpenFoodFacts(query: string): Promise<ImageResult[]> {
  // Open Food Facts' anti-bot policy blocks requests without a descriptive
  // User-Agent. Browsers cannot set that header via fetch(), so this call is
  // best-effort from the client — it reliably works once routed through the
  // Cloud Function proxy (see functions/), which sets the header server-side.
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
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OpenFoodFacts ${res.status}`);
  const data = await res.json();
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

export async function searchGroceryImages(query: string): Promise<ImageResult[]> {
  const key = query.trim().toLowerCase();
  if (key.length < 2) return [];

  const cached = readCache(key);
  if (cached) return cached;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    // Prefer the Cloud Function when Firebase is configured: it proxies Open
    // Food Facts reliably (sets the User-Agent it requires) and can include a
    // licensed provider's results without exposing any key to the browser.
    try {
      const fromFunction = await callSearchGroceryImages(key);
      if (fromFunction) {
        const results = fromFunction as ImageResult[];
        writeCache(key, results);
        return results;
      }
    } catch {
      // Cloud Function unreachable/not deployed — fall through to direct calls.
    }

    const [wikimedia, openFoodFacts] = await Promise.allSettled([
      searchWikimedia(key),
      searchOpenFoodFacts(key),
    ]);
    const results: ImageResult[] = [
      ...(openFoodFacts.status === "fulfilled" ? openFoodFacts.value : []),
      ...(wikimedia.status === "fulfilled" ? wikimedia.value : []),
    ].slice(0, 5);
    writeCache(key, results);
    return results;
  })();

  inFlight.set(key, promise);
  try {
    return await promise;
  } finally {
    inFlight.delete(key);
  }
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
