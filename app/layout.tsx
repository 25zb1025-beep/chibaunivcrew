import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PublicChrome from "@/components/PublicChrome";
import { site } from "@/lib/data";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name}（ボート部）｜${site.nameEn}`,
    template: `%s｜${site.name}`,
  },
  description:
    "1924年創部、千葉大学体育会漕艇部（千葉大学ボート部）の公式ホームページ。松戸艇庫を拠点に江戸川で練習し、インカレ（全日本大学ローイング選手権大会）を目標に活動しています。未経験者歓迎、選手・マネージャー募集中。",
  keywords: [
    "千葉大学 ボート",
    "千葉大学 ボート部",
    "千葉大学 漕艇部",
    "千葉大学体育会漕艇部",
    "千葉大 ボート",
    "千葉大 漕艇部",
    "Chiba University Rowing Club",
    "ローイング",
    "松戸艇庫",
    "江戸川 ボート",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title: `${site.name}（ボート部）｜${site.nameEn}`,
    description:
      "一漕入魂 — 1924年創部、千葉大学体育会漕艇部（ボート部）公式ホームページ。活動紹介・100年の歴史・戦績・新歓・体験会のご案内。",
    url: siteUrl,
    siteName: site.name,
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: "/images/ogp-official-v2.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "千葉大学漕艇部 OFFICIAL WEBSITE — 部章・創部100周年記念ロゴ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}（ボート部）`,
    description:
      "一漕入魂 — 1924年創部、千葉大学体育会漕艇部公式ホームページ。新歓・体験会・戦績・100年の歴史を紹介。",
    images: ["/images/ogp-official-v2.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "hATeGtfXo5FIK4tboVAx-gu4vJEBIDS7prfjv9D9p0s",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: site.name,
      alternateName: ["千葉大学漕艇部", "千葉大学ボート部", "千葉大ボート部", site.nameEn],
      url: `${siteUrl}/`,
      inLanguage: ["ja", "en"],
    },
    {
      "@type": "SportsOrganization",
      "@id": `${siteUrl}/#organization`,
      name: site.name,
      alternateName: ["千葉大学ボート部", "千葉大学漕艇部", "千葉大ボート部", site.nameEn],
      sport: "Rowing",
      foundingDate: String(site.founded),
      url: `${siteUrl}/`,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon-512.png`,
        width: 512,
        height: 512,
      },
      image: `${siteUrl}/images/ogp-official-v2.png`,
      email: site.email,
      sameAs: [site.instagram.main.url, site.instagram.shinkan.url],
      location: {
        "@type": "Place",
        name: site.boathouse.name,
        address: {
          "@type": "PostalAddress",
          postalCode: "271-0061",
          addressRegion: "千葉県",
          addressLocality: "松戸市",
          streetAddress: "栄町西5丁目1310",
          addressCountry: "JP",
        },
      },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f0e6" },
    { media: "(prefers-color-scheme: dark)", color: "#13151b" },
  ],
};

const initScript = `(function(){try{var r=document.documentElement;if(sessionStorage.getItem("chiba_rowing_splash_shown")==="1"||window.matchMedia("(prefers-reduced-motion: reduce)").matches){r.dataset.splashDone="1";}var s=localStorage.getItem("chiba_rowing_theme");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.classList.toggle("light",!d);r.dataset.theme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <noscript>
          <style>{`.opening-splash{display:none!important}`}</style>
        </noscript>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@600;700;900&family=Oswald:wght@400;500;600&family=Shippori+Mincho+B1:wght@800&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <PublicChrome header={<Header />} footer={<Footer />}>
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
