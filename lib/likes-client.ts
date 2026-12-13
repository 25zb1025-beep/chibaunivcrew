"use client";

export const LIKES_STORAGE_KEY = "chiba_rowing_liked_news_v1";
export const LIKES_SYNC_EVENT = "chiba-news-like-sync";

export type LikeSyncDetail = {
  id: string;
  count: number;
  liked: boolean;
};

let countsCache: Record<string, number> | null = null;
let inflightFetch: Promise<Record<string, number>> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 15_000;

export function getLikedSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return new Set();
    return new Set(arr.filter((v): v is string => typeof v === "string"));
  } catch {
    return new Set();
  }
}

export function setArticleLikedLocally(id: string, liked: boolean): void {
  if (typeof window === "undefined") return;
  try {
    const set = getLikedSet();
    if (liked) set.add(id);
    else set.delete(id);
    window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // プライベートブラウジング等で localStorage が使えない場合は無視
  }
}

export function updateCachedCount(id: string, count: number): void {
  if (!countsCache) countsCache = {};
  countsCache[id] = count;
  cacheTimestamp = Date.now();
}

export function broadcastLikeSync(detail: LikeSyncDetail): void {
  updateCachedCount(detail.id, detail.count);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<LikeSyncDetail>(LIKES_SYNC_EVENT, { detail }));
  }
}

export async function fetchAllLikeCounts(force = false): Promise<Record<string, number>> {
  const now = Date.now();
  if (!force && countsCache && now - cacheTimestamp < CACHE_TTL_MS) {
    return countsCache;
  }
  if (!force && inflightFetch) {
    return inflightFetch;
  }

  inflightFetch = fetch("/api/news/likes", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) throw new Error("Failed to fetch like counts");
      const data = (await res.json()) as { counts?: Record<string, number> };
      countsCache = data.counts ?? {};
      cacheTimestamp = Date.now();
      return countsCache;
    })
    .catch(() => countsCache ?? {})
    .finally(() => {
      inflightFetch = null;
    });

  return inflightFetch;
}

export async function fetchSingleLikeCount(id: string): Promise<number> {
  try {
    const res = await fetch(`/api/news/likes?id=${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!res.ok) return countsCache?.[id] ?? 0;
    const data = (await res.json()) as { count?: number };
    const count = typeof data.count === "number" ? data.count : 0;
    updateCachedCount(id, count);
    return count;
  } catch {
    return countsCache?.[id] ?? 0;
  }
}

export async function sendLikeAction(id: string, action: "like" | "unlike"): Promise<number> {
  const res = await fetch("/api/news/likes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({ id, action }),
  });
  if (!res.ok) {
    throw new Error(`Like action failed: ${res.status}`);
  }
  const data = (await res.json()) as { count?: number };
  if (typeof data.count !== "number") {
    throw new Error("Invalid response from likes API");
  }
  return data.count;
}
