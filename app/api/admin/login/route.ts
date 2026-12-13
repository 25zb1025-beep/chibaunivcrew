import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  isAdminConfigured,
  verifyPassword,
} from "@/lib/admin-auth";
import {
  NO_STORE_HEADERS,
  checkLoginLockout,
  clearLoginFailures,
  getClientIp,
  isSameOriginRequest,
  recordLoginFailure,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const FAIL_DELAY_MS = 450;

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "不正な送信元からのリクエストです。" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "管理パスワードが未設定です。Vercel の環境変数 ADMIN_PASSWORD を設定してください。" },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const ip = getClientIp(req);
  const lock = checkLoginLockout(ip);
  if (lock.locked) {
    return NextResponse.json(
      { error: "ログイン試行回数が上限に達しました。しばらく時間をおいて再度お試しください。" },
      {
        status: 429,
        headers: { ...NO_STORE_HEADERS, "Retry-After": String(lock.retryAfterSec) },
      },
    );
  }

  let body: { password?: string };
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json(
      { error: "リクエスト形式が不正です。" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password || password.length > 256 || !verifyPassword(password)) {
    const status = recordLoginFailure(ip);
    // 総当たり攻撃を減速させるための意図的なディレイ
    await new Promise((r) => setTimeout(r, FAIL_DELAY_MS));
    if (status.locked) {
      return NextResponse.json(
        { error: "連続して失敗したため一時ロックしました。15分後に再度お試しください。" },
        {
          status: 429,
          headers: { ...NO_STORE_HEADERS, "Retry-After": String(status.retryAfterSec) },
        },
      );
    }
    return NextResponse.json(
      { error: "パスワードが正しくありません。" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  clearLoginFailures(ip);
  const token = createSessionToken();
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  res.cookies.set({ ...getSessionCookieOptions(), value: token });
  return res;
}
