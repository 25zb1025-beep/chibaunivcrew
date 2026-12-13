"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useLang } from "./LanguageProvider";
import Wave from "./Wave";

type Props = {
  en: string;
  ja: string;
  lead?: string;
  crumbs?: { href?: string; label: string }[];
  /** 背景にうっすら重ねるアーカイブ写真等（任意） */
  bgImage?: string;
};

/** 下層ページ共通のページヘッダー */
export default function PageHero({ en, ja, lead, crumbs = [], bgImage }: Props) {
  const { isEn } = useLang();
  return (
    <section className="hero-gradient relative overflow-hidden pb-24 pt-32 text-white md:pb-32 md:pt-44">
      {bgImage && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Image
            src={bgImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-[0.16] grayscale mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5e1b29]/75 via-[#7a2332]/40 to-[#5e1b29]/55" />
        </div>
      )}
      <Image
        src="/images/logo-mono.png"
        alt=""
        width={600}
        height={600}
        className="pointer-events-none absolute -right-14 top-8 w-72 opacity-[0.17] invert drop-shadow-[0_4px_16px_rgba(40,8,14,0.22)] md:right-8 md:top-10 md:w-[420px]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <nav
          aria-label={isEn ? "Breadcrumb" : "パンくずリスト"}
          className="mb-6 flex flex-wrap items-center gap-1 text-xs text-white/80"
        >
          <Link href="/" className="hover:text-white">
            {isEn ? "Home" : "ホーム"}
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" aria-hidden />
              {c.href ? (
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>
              ) : (
                <span className="text-white">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <p className="font-display text-sm tracking-[0.35em] text-[#f5dfa8]">{en}</p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-wide [text-shadow:0_2px_12px_rgba(40,8,14,0.3)] md:text-5xl">{ja}</h1>
        {lead && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/90 md:text-base">{lead}</p>}
      </div>
      <Wave className="absolute inset-x-0 bottom-0 h-10 opacity-40 md:h-14" slow />
      <Wave className="absolute inset-x-0 -bottom-px h-8 md:h-12" />
    </section>
  );
}
