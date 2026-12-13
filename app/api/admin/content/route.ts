import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStoreStatus, loadLatestSiteData } from "@/lib/github-store";
import { NO_STORE_HEADERS } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "ログインが必要です。" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const { data, source } = await loadLatestSiteData();
    return NextResponse.json(
      { data, source, store: getStoreStatus() },
      { headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    console.error("[GET /api/admin/content] error:", err);
    return NextResponse.json(
      { error: "データの読み込みに失敗しました。" },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
