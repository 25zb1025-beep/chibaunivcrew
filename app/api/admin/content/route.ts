import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStoreStatus, loadLatestSiteData } from "@/lib/github-store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  }

  try {
    const { data, source } = await loadLatestSiteData();
    return NextResponse.json({ data, source, store: getStoreStatus() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "データの読み込みに失敗しました。";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
