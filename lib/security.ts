import type { SiteData } from "@/lib/data";

/** 管理API・認証API用のキャッシュ完全無効化ヘッダー */
export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
} as const;

/**
 * クライアントIPを取得（Vercel では x-forwarded-for / x-real-ip がエッジで安全に付与される）
 */
export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

/**
 * 同一オリジン（CSRF対策）チェック。
 * 通常のブラウザ・LINE内ブラウザ等からのクリック・送信は一切ブロックせず、
 * 外部の悪意あるサイトからのクロスサイトPOST（CSRF攻撃）のみを遮断します。
 */
export function isSameOriginRequest(req: Request): boolean {
  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return false;
  }

  const expectedHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "")
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!expectedHost) return true;

  const origin = req.headers.get("origin")?.trim();
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return originHost === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer")?.trim();
  if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      return refHost === expectedHost;
    } catch {
      return false;
    }
  }

  // ブラウザの POST には通常 Origin または Referer が付与される
  // 本番環境でどちらも完全に欠落している場合は外部スクリプトの可能性が高いため拒否
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return true;
}

/* ---------- インメモリ レート制限（スライディングウィンドウ） ---------- */

type WindowRecord = {
  timestamps: number[];
  lockedUntil?: number;
};

const buckets = new Map<string, Map<string, WindowRecord>>();
const MAX_KEYS_PER_BUCKET = 2000;

function getBucket(name: string): Map<string, WindowRecord> {
  let map = buckets.get(name);
  if (!map) {
    map = new Map();
    buckets.set(name, map);
  }
  // メモリ肥大化防止
  if (map.size > MAX_KEYS_PER_BUCKET) {
    const now = Date.now();
    for (const [k, rec] of map.entries()) {
      const latest = rec.timestamps[rec.timestamps.length - 1] ?? 0;
      if (now - latest > 60 * 60 * 1000 && (!rec.lockedUntil || rec.lockedUntil < now)) {
        map.delete(k);
      }
    }
  }
  return map;
}

export function checkRateLimit(
  bucketName: string,
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const map = getBucket(bucketName);
  const rec = map.get(key) ?? { timestamps: [] };
  rec.timestamps = rec.timestamps.filter((t) => now - t < windowMs);

  if (rec.timestamps.length >= maxRequests) {
    const oldest = rec.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    map.set(key, rec);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  rec.timestamps.push(now);
  map.set(key, rec);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - rec.timestamps.length),
    retryAfterSec: 0,
  };
}

/* ---------- 管理ログインの総当たり攻撃（ブルートフォース）対策 ---------- */

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15分
const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000; // 15分ロック

export function checkLoginLockout(ip: string): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const map = getBucket("admin_login_fail");
  const rec = map.get(ip);
  if (!rec) return { locked: false, retryAfterSec: 0 };
  if (rec.lockedUntil && rec.lockedUntil > now) {
    return { locked: true, retryAfterSec: Math.ceil((rec.lockedUntil - now) / 1000) };
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordLoginFailure(ip: string): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const map = getBucket("admin_login_fail");
  const rec = map.get(ip) ?? { timestamps: [] };
  rec.timestamps = rec.timestamps.filter((t) => now - t < LOGIN_WINDOW_MS);
  rec.timestamps.push(now);

  if (rec.timestamps.length >= LOGIN_MAX_FAILURES) {
    rec.lockedUntil = now + LOGIN_LOCKOUT_MS;
    map.set(ip, rec);
    return { locked: true, retryAfterSec: Math.ceil(LOGIN_LOCKOUT_MS / 1000) };
  }

  map.set(ip, rec);
  return { locked: false, retryAfterSec: 0 };
}

export function clearLoginFailures(ip: string): void {
  getBucket("admin_login_fail").delete(ip);
}

/* ---------- アップロード画像バイナリのマジックバイト検証 ---------- */

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 1枚あたり最大 4MB

export function validateUploadedImageBinary(publicPath: string, cleanBase64: string): void {
  if (!cleanBase64 || !/^[A-Za-z0-9+/=\s]+$/.test(cleanBase64)) {
    throw new Error(`画像データの形式が不正です: ${publicPath}`);
  }
  const buf = Buffer.from(cleanBase64, "base64");
  if (buf.length === 0) {
    throw new Error(`空の画像ファイルはアップロードできません: ${publicPath}`);
  }
  if (buf.length > MAX_IMAGE_BYTES) {
    throw new Error(`画像サイズが大きすぎます（1枚あたり4MB以下にしてください）: ${publicPath}`);
  }

  const lower = publicPath.toLowerCase();
  const isJpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;
  const isWebp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";

  if ((lower.endsWith(".jpg") || lower.endsWith(".jpeg")) && !isJpeg) {
    throw new Error(`JPEG画像として不正なファイルです: ${publicPath}`);
  }
  if (lower.endsWith(".png") && !isPng) {
    throw new Error(`PNG画像として不正なファイルです: ${publicPath}`);
  }
  if (lower.endsWith(".webp") && !isWebp) {
    throw new Error(`WebP画像として不正なファイルです: ${publicPath}`);
  }
}

/* ---------- 管理画面から保存されるURLのサニタイズ検証（XSS・不正iframe防止） ---------- */

function isSafeLinkUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  // サイト内相対パス（//evil.com のプロトコル相対URLは禁止）
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

function isSafeGoogleMapsEmbedUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "www.google.com" || parsed.hostname === "maps.google.com")
    );
  } catch {
    return false;
  }
}

function isSafeImageSrc(src?: string): boolean {
  if (!src) return true;
  const trimmed = src.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/images/") && !trimmed.includes("..")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * 公開データ内のすべてのリンク・地図URL・画像パスを検査し、
 * javascript: や不正な iframe URL などの混入を完全に防ぎます。
 */
export function validateSiteDataSafety(data: SiteData): string | null {
  if (!isSafeLinkUrl(data.site.instagram.main.url)) return "公式InstagramのURL形式が不正です。";
  if (!isSafeLinkUrl(data.site.instagram.shinkan.url)) return "新歓InstagramのURL形式が不正です。";
  if (!isSafeLinkUrl(data.site.boathouse.mapUrl)) return "GoogleマップのURL形式が不正です。";
  if (!isSafeGoogleMapsEmbedUrl(data.site.boathouse.mapEmbed)) {
    return "地図埋め込みURLは Google マップ（https://www.google.com または https://maps.google.com）のみ指定できます。";
  }

  for (const slide of data.site.hero.slides ?? []) {
    if (!isSafeImageSrc(slide.src)) return `スライド画像パスが不正です: ${slide.src}`;
  }
  if (data.layout) {
    if (!isSafeImageSrc(data.layout.home?.aboutImage?.src)) {
      return "トップページ「部について」画像のパスが不正です。";
    }
    if (!isSafeImageSrc(data.layout.home?.supportFundImage?.src)) {
      return "ご支援カード画像のパスが不正です。";
    }
    for (const p of data.layout.about?.introStripPhotos ?? []) {
      if (!isSafeImageSrc(p.src)) return `部紹介スライド画像のパスが不正です: ${p.src}`;
    }
    for (const [k, src] of Object.entries(data.layout.pageHeroes ?? {})) {
      if (!isSafeImageSrc(src)) return `ページヘッダー画像(${k})のパスが不正です。`;
    }
  }
  for (const link of data.support?.eight?.links ?? []) {
    if (!isSafeLinkUrl(link.href)) return `ご支援リンクのURL形式が不正です: ${link.href}`;
  }
  for (const m of data.members ?? []) {
    if (!isSafeImageSrc(m.image?.src)) return `部員写真のパスが不正です: ${m.name}`;
  }
  for (const n of data.news ?? []) {
    if (!/^[a-zA-Z0-9_-]{1,120}$/.test(n.id)) {
      return `お知らせ記事IDは半角英数字・ハイフン・アンダースコアのみ使用できます: ${n.id}`;
    }
    if (!isSafeImageSrc(n.image?.src)) return `お知らせ表紙画像のパスが不正です: ${n.title}`;
    for (const p of n.images ?? []) {
      if (!isSafeImageSrc(p.src)) return `お知らせギャラリー画像のパスが不正です: ${n.title}`;
    }
    for (const block of n.body ?? []) {
      if (block.type === "link" && !isSafeLinkUrl(block.href)) {
        return `記事内リンクのURL形式が不正です（https:// または / で始めてください）: ${block.href}`;
      }
      if (block.type === "images") {
        for (const p of block.images ?? []) {
          if (!isSafeImageSrc(p.src)) return `記事本文画像のパスが不正です: ${n.title}`;
        }
      }
    }
  }
  return null;
}
