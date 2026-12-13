import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

/**
 * 閲覧者の操作を一切邪魔せず（CAPTCHAやポップアップなし）XSS・クリックジャッキング・
 * MIMEスニッフィング・不要なブラウザ権限悪用を防ぐセキュリティヘッダー群
 */
const cspDirectives = [
  "default-src 'self'",
  // Next.js ランタイム・スプラッシュガード・JSON-LD・Vercel Analytics のみ許可（外部不正スクリプトを遮断）
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  // お問い合わせページの松戸艇庫 Google マップ埋め込みのみ許可
  "frame-src https://www.google.com https://maps.google.com",
  // 他サイトからの iframe 埋め込み（クリックジャッキング）を完全禁止
  "frame-ancestors 'none'",
  "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const commonSecurityHeaders = [
  { key: "Content-Security-Policy", value: cspDirectives },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const adminPrivateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, private" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: commonSecurityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: adminPrivateHeaders,
      },
      {
        source: "/api/admin/:path*",
        headers: adminPrivateHeaders,
      },
    ];
  },
};

export default nextConfig;
