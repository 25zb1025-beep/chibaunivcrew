"use client";

import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LanguageProvider, useLang } from "@/components/LanguageProvider";
import OpeningSplash from "@/components/OpeningSplash";
import { ThemeProvider } from "@/components/ThemeProvider";

function PublicSiteShell({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const { isEn } = useLang();
  return (
    <div className="public-site">
      <OpeningSplash />
      <a
        href="#main"
        className="sr-only z-[60] rounded bg-enji px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {isEn ? "Skip to content" : "本文へスキップ"}
      </a>
      {header}
      <main id="main">{children}</main>
      {footer}
      <Analytics />
    </div>
  );
}

/** /admin 管理画面では公開サイトのヘッダー・フッターを非表示にするラッパー */
export default function PublicChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return <div className="admin-shell min-h-screen">{children}</div>;
  }
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PublicSiteShell header={header} footer={footer}>
          {children}
        </PublicSiteShell>
      </LanguageProvider>
    </ThemeProvider>
  );
}
