import { NextResponse } from "next/server";
import {
  getAllLikeCounts,
  getArticleLikeCount,
  isValidArticleId,
  mutateArticleLikeCount,
} from "@/lib/likes-store";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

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
    const body = (await request.json().catch(() => null)) as { id?: unknown; action?: unknown } | null;
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const action = body?.action;

    if (!isValidArticleId(id)) {
      return NextResponse.json({ error: "Invalid article id" }, { status: 400, headers: NO_STORE_HEADERS });
    }
    if (action !== "like" && action !== "unlike") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const count = await mutateArticleLikeCount(id, action === "like" ? 1 : -1);
    return NextResponse.json({ id, count }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[POST /api/news/likes] error:", err);
    return NextResponse.json({ error: "Failed to update like count" }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
