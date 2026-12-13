import { promises as fs } from "fs";
import path from "path";
import { BlobNotFoundError, BlobPreconditionFailedError, get, put } from "@vercel/blob";

const BLOB_PATHNAME = "likes/counts.json";
const LOCAL_FILE = path.join(process.cwd(), ".local-likes.json");

export type LikeCountsMap = Record<string, number>;

type StoredLikesPayload = {
  counts: LikeCountsMap;
  updatedAt: string;
};

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,120}$/;

export function isValidArticleId(id: string): boolean {
  return ID_PATTERN.test(id);
}

function sanitizeCounts(raw: unknown): LikeCountsMap {
  if (!raw || typeof raw !== "object") return {};
  const source =
    "counts" in raw && raw.counts && typeof raw.counts === "object"
      ? (raw.counts as Record<string, unknown>)
      : (raw as Record<string, unknown>);
  const out: LikeCountsMap = {};
  for (const [k, v] of Object.entries(source)) {
    if (isValidArticleId(k) && typeof v === "number" && Number.isFinite(v) && v >= 0) {
      out[k] = Math.floor(v);
    }
  }
  return out;
}

function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function readStreamText(stream: ReadableStream<Uint8Array>): Promise<string> {
  const response = new Response(stream);
  return response.text();
}

async function readBlobState(): Promise<{ counts: LikeCountsMap; etag: string | null }> {
  try {
    const res = await get(BLOB_PATHNAME, { access: "public", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) {
      return { counts: {}, etag: null };
    }
    const text = await readStreamText(res.stream);
    const parsed: unknown = JSON.parse(text);
    return { counts: sanitizeCounts(parsed), etag: res.blob.etag };
  } catch (err) {
    if (err instanceof BlobNotFoundError) {
      return { counts: {}, etag: null };
    }
    throw err;
  }
}

async function readLocalCounts(): Promise<LikeCountsMap> {
  try {
    const text = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed: unknown = JSON.parse(text);
    return sanitizeCounts(parsed);
  } catch {
    return {};
  }
}

async function writeLocalCounts(counts: LikeCountsMap): Promise<void> {
  const payload: StoredLikesPayload = { counts, updatedAt: new Date().toISOString() };
  await fs.writeFile(LOCAL_FILE, JSON.stringify(payload, null, 2), "utf8");
}

export async function getAllLikeCounts(): Promise<LikeCountsMap> {
  if (hasBlobStorage()) {
    const { counts } = await readBlobState();
    return counts;
  }
  return readLocalCounts();
}

export async function getArticleLikeCount(id: string): Promise<number> {
  const counts = await getAllLikeCounts();
  return counts[id] ?? 0;
}

export async function mutateArticleLikeCount(id: string, delta: 1 | -1): Promise<number> {
  if (!hasBlobStorage()) {
    const counts = await readLocalCounts();
    const next = Math.max(0, (counts[id] ?? 0) + delta);
    counts[id] = next;
    await writeLocalCounts(counts);
    return next;
  }

  const maxAttempts = 5;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { counts, etag } = await readBlobState();
    const next = Math.max(0, (counts[id] ?? 0) + delta);
    const nextCounts: LikeCountsMap = { ...counts, [id]: next };
    const payload: StoredLikesPayload = {
      counts: nextCounts,
      updatedAt: new Date().toISOString(),
    };

    try {
      await put(BLOB_PATHNAME, JSON.stringify(payload), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: Boolean(etag),
        cacheControlMaxAge: 60,
        contentType: "application/json",
        ...(etag ? { ifMatch: etag } : {}),
      });
      return next;
    } catch (err) {
      const isConflict =
        err instanceof BlobPreconditionFailedError ||
        (err instanceof Error && /already exists|precondition|412/i.test(err.message));
      if (isConflict && attempt < maxAttempts - 1) {
        continue;
      }
      throw err;
    }
  }

  const fallback = await getArticleLikeCount(id);
  return fallback;
}
