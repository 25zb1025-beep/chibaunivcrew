import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isAdminConfigured,
  verifyPassword,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Vercel の環境変数 ADMIN_PASSWORD が未設定です。" },
      { status: 503 },
    );
  }

  let body: { password?: string };
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "リクエスト形式が不正です。" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password || !verifyPassword(password)) {
    return NextResponse.json({ error: "パスワードが正しくありません。" }, { status: 401 });
  }

  const token = createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...getSessionCookieOptions(), value: token });
  return res;
}
