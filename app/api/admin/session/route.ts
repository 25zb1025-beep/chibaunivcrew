import { NextResponse } from "next/server";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin-auth";
import { getStoreStatus } from "@/lib/github-store";
import { NO_STORE_HEADERS } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  // 未認証時は内部構成（GitHubリポジトリ・ブランチ・翻訳エンジン等）を一切露出しない
  if (!authenticated) {
    return NextResponse.json(
      {
        authenticated: false,
        configured: isAdminConfigured(),
      },
      { headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      configured: isAdminConfigured(),
      store: getStoreStatus(),
    },
    { headers: NO_STORE_HEADERS },
  );
}
