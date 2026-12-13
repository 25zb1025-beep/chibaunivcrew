import { NextResponse, type NextRequest } from "next/server";

/**
 * 攻撃ボットがよく探索する存在しないパス（WordPress・PHP・設定ファイル等）を
 * エッジ層で即座に遮断する軽量ミドルウェア。
 * 一般の閲覧者・検索エンジン・LINE/Instagram内ブラウザには一切影響しません。
 */
const BLOCKED_PATH_PREFIXES = [
  "/.env",
  "/.git",
  "/.svn",
  "/.hg",
  "/.aws",
  "/.ssh",
  "/.htaccess",
  "/.htpasswd",
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/wp-includes",
  "/xmlrpc.php",
  "/phpmyadmin",
  "/pma",
  "/phpinfo",
  "/cgi-bin",
  "/actuator",
  "/vendor/phpunit",
];

const BLOCKED_EXTENSIONS = [".php", ".asp", ".aspx", ".jsp", ".cgi", ".env", ".sql", ".bak", ".ini"];

const ALLOWED_METHODS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);

export function middleware(request: NextRequest) {
  if (!ALLOWED_METHODS.has(request.method)) {
    return new NextResponse("Method Not Allowed", { status: 405 });
  }

  const lowerPath = request.nextUrl.pathname.toLowerCase();

  for (const prefix of BLOCKED_PATH_PREFIXES) {
    if (lowerPath === prefix || lowerPath.startsWith(`${prefix}/`) || lowerPath.startsWith(`${prefix}.`)) {
      return new NextResponse("Not Found", { status: 404 });
    }
  }

  for (const ext of BLOCKED_EXTENSIONS) {
    if (lowerPath.endsWith(ext)) {
      return new NextResponse("Not Found", { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * 静的アセット（画像・Next内部ファイル等）には不要な負荷をかけない
     */
    "/((?!_next/static|_next/image|images/|favicon.ico|icon.png|robots.txt|sitemap.xml).*)",
  ],
};
