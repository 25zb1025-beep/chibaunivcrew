import { NextResponse } from "next/server";
import { getNewsById } from "@/lib/data";
import {
  getAllLikeCounts,
  getArticleLikeCount,
  isValidArticleId,
  mutateArticleLikeCount,
} from "@/lib/likes-store";
import {
  NO_STORE_HEADERS,
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id !== null) {
      if (!isValidArticleId(id)) {
        return NextResponse.json({ error: "Invalid article id" }, { status: 400, headers: NO_STORE_HEADERS });
      }
      const count = await getArticleLikeCount(id);
      return NextResponse.json({ id, count }, { headers: NO_STORE_HEADERS });
    }

    const counts = await getAllLikeCounts();
    return NextResponse.json({ counts }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[GET /api/news/likes] error:", err);
    return NextResponse.json({ error: "Failed to read like counts" }, { status: 500, headers: NO_STORE_HEADERS });
  }
}

export async function POST(request: Request) {
  try {
    // 外部サイトからの不正送信（CSRF）を遮断（サイト内タップは常に許可）
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403, headers: NO_STORE_HEADERS });
    }

    // 通常の閲覧者には一切影響しない緩やかな連打ボット対策（1分あたり30回まで）
    const ip = getClientIp(request);
    const rl = checkRateLimit("news_likes_post", ip, 30, 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) } },
      );
    }

    const body = (await request.json().catch(() => null)) as { id?: unknown; action?: unknown } | null;
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const action = body?.action;

    if (!isValidArticleId(id)) {
      return NextResponse.json({ error: "Invalid article id" }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (action !== "like" && action !== "unlike") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    // 存在する公開記事IDのみ許可（存在しない架空IDでのストレージ汚染を防止）
    if (!getNewsById(id)) {
      return NextResponse.json({ error: "Article not found" }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const count = await mutateArticleLikeCount(id, action === "like" ? 1 : -1);
    return NextResponse.json({ id, count }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[POST /api/news/likes] error:", err);
    return NextResponse.json({ error: "Failed to update like count" }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
