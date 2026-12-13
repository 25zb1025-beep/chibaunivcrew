import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { syncEnglishSiteData, type AutoTranslateSummary } from "@/lib/auto-translate-en";
import type { SiteData } from "@/lib/data";
import {
  loadLatestEnglishSiteData,
  loadLatestSiteData,
  publishSiteChanges,
  type StagedImage,
} from "@/lib/github-store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  }

  let body: { data?: SiteData; images?: StagedImage[]; message?: string };
  try {
    body = (await req.json()) as { data?: SiteData; images?: StagedImage[]; message?: string };
  } catch {
    return NextResponse.json({ error: "送信データの形式が不正です。" }, { status: 400 });
  }

  if (!body.data || !body.data.site || !Array.isArray(body.data.members) || !Array.isArray(body.data.news)) {
    return NextResponse.json({ error: "サイトデータの構造が不正です。" }, { status: 400 });
  }

  const images = Array.isArray(body.images) ? body.images : [];
  if (images.length > 20) {
    return NextResponse.json(
      { error: "1回にアップロードできる画像は20枚までです。分けて公開してください。" },
      { status: 400 },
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
    const msg = err instanceof Error ? err.message : "unknown error";
    translation = {
      provider: "none",
      translatedCount: 0,
      reusedCount: 0,
      warning: `英語版の自動同期をスキップしました (${msg})`,
    };
  }

  try {
    const result = await publishSiteChanges(body.data, images, body.message, syncedEn);
    return NextResponse.json({ ok: true, result, translation });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "公開処理に失敗しました。";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
