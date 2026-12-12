/**
 * 公開サイトのベースURLを返します。
 * 1. 明示的に NEXT_PUBLIC_SITE_URL が設定されていればそれを優先
 * 2. Vercel本番デプロイ時は VERCEL_PROJECT_PRODUCTION_URL（独自ドメイン接続後は自動で独自ドメインに切替）
 * 3. Vercelプレビュー時は VERCEL_URL
 * 4. ローカル等のフォールバック
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  }

  return "https://chibaunivcrew.com";
}
