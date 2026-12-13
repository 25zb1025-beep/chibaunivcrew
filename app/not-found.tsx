"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

export default function NotFound() {
  const { isEn } = useLang();
  return (
    <section className="hero-gradient flex min-h-[80svh] items-center justify-center px-4 pt-20 text-center text-white">
      <div>
        <p className="font-display text-8xl font-semibold text-white/20">404</p>
        <h1 className="mt-4 font-serif text-2xl font-bold">
          {isEn ? "Page Not Found" : "ページが見つかりませんでした"}
        </h1>
        <p className="mt-3 text-sm text-white/70">
          {isEn
            ? "The page you are looking for may have been moved or deleted."
            : "お探しのページは移動または削除された可能性があります。"}
        </p>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-enji">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {isEn ? "Back to Home" : "ホームへ戻る"}
        </Link>
      </div>
    </section>
  );
}
