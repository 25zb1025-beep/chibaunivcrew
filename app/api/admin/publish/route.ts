import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { syncEnglishSiteData, type AutoTranslateSummary } from "@/lib/auto-translate-en";
import { resolveCaptainName, type SiteData } from "@/lib/data";
import {
  loadLatestEnglishSiteData,
  loadLatestSiteData,
  publishSiteChanges,
  type StagedImage,
} from "@/lib/github-store";
import {
  NO_STORE_HEADERS,
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
  validateSiteDataSafety,
} from "@/lib/security";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "不正な送信元からのリクエストです。" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "ログインが必要です。" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  // 短時間での連続公開スパムを防止（10分あたり最大10回）
  const ip = getClientIp(req);
  const rl = checkRateLimit("admin_publish", ip, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "公開リクエストが短時間に集中しています。少し時間をあけて再度お試しください。" },
      {
        status: 429,
        headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) },
      },
    );
  }

  let body: { data?: SiteData; images?: StagedImage[]; message?: string };
  try {
    body = (await req.json()) as { data?: SiteData; images?: StagedImage[]; message?: string };
  } catch {
    return NextResponse.json(
      { error: "送信データの形式が不正です。" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (!body.data || !body.data.site || !Array.isArray(body.data.members) || !Array.isArray(body.data.news)) {
    return NextResponse.json(
      { error: "サイトデータの構造が不正です。" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const safetyError = validateSiteDataSafety(body.data);
  if (safetyError) {
    return NextResponse.json(
      { error: safetyError },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  // 主将名は部員紹介の「主将」役職メンバーから常に自動同期
  body.data = {
    ...body.data,
    clubProfile: {
      ...body.data.clubProfile,
      captain: resolveCaptainName(body.data.members, body.data.clubProfile.captain),
    },
  };

  const images = Array.isArray(body.images) ? body.images : [];
  if (images.length > 20) {
    return NextResponse.json(
      { error: "1回にアップロードできる画像は20枚までです。分けて公開してください。" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  // 日本語の差分だけを自動英訳して site-data-en.json を同時生成（万一失敗しても日本語公開は止めない）
  let syncedEn: SiteData | undefined;
  let translation: AutoTranslateSummary = {
    provider: "none",
    translatedCount: 0,
    reusedCount: 0,
  };

  try {
    const [prevJaRes, prevEnRes] = await Promise.all([
      loadLatestSiteData(),
      loadLatestEnglishSiteData(),
    ]);
    const synced = await syncEnglishSiteData(prevJaRes.data, body.data, prevEnRes.data);
    syncedEn = synced.dataEn;
    translation = synced.summary;
  } catch (err) {
    console.error("[POST /api/admin/publish] auto-translate error:", err);
    translation = {
      provider: "none",
      translatedCount: 0,
      reusedCount: 0,
      warning: "英語版の自動同期を一時スキップしました",
    };
  }

  try {
    const result = await publishSiteChanges(body.data, images, body.message, syncedEn);
    return NextResponse.json({ ok: true, result, translation }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[POST /api/admin/publish] publish error:", err);
    const msg =
      err instanceof Error &&
      (err.message.includes("画像") || err.message.includes("GITHUB_TOKEN"))
        ? err.message
        : "公開処理に失敗しました。時間をおいて再度お試しください。";
    return NextResponse.json({ error: msg }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
