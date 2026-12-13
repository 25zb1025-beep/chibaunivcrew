"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/data";
import { cn, external } from "@/lib/utils";
import CopyButton from "./CopyButton";
import InstagramIcon from "./InstagramIcon";
import { useLang } from "./LanguageProvider";
import Reveal from "./Reveal";

/* ---------- 横に流れるモットー帯 ---------- */

export function Marquee({ className }: { className?: string }) {
  const words = ["JUSTICE", "FORTITUDE", "LOVE", "SINCE 1924", "CHIBA UNIVERSITY ROWING CLUB"];
  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-6 font-display text-2xl tracking-[0.2em] md:px-10 md:text-4xl">{w}</span>
          <span className="h-2 w-2 rotate-45 bg-current opacity-50" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={cn("overflow-hidden py-5 md:py-7", className)} aria-hidden>
      <div className="flex w-max animate-marquee">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ---------- 公式SNSカード ---------- */

export function SnsCards() {
  const { isEn } = useLang();
  const cards = [
    {
      ...site.instagram.main,
      label: isEn ? "Official Account" : "公式アカウント",
      desc: isEn
        ? "Race results, daily practices on the Edogawa River, and club events."
        : "大会結果や日々の練習、イベントの様子を発信しています。",
      style: "bg-white text-ink ring-1 ring-black/5",
      iconBg: "bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white",
      cta: "text-enji",
    },
    {
      ...site.instagram.shinkan,
      label: isEn ? "Recruitment Account" : "新歓アカウント",
      desc: isEn
        ? "Trial rowing sessions and visit info for prospective members. Feel free to DM us anytime!"
        : "新入生向けの体験会・見学情報はこちら。DMで気軽にご質問ください！",
      style: "bg-gradient-to-br from-enji to-[#4a0f1a] text-white",
      iconBg: "bg-white/15 text-white",
      cta: "text-white",
    },
  ];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {cards.map((c, i) => (
        <Reveal key={c.url} delay={i * 120}>
          <a
            href={c.url}
            {...external}
            className={cn("group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 shadow-[0_2px_24px_rgba(31,41,55,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_48px_rgba(31,41,55,0.16)] md:p-9", c.style)}
          >
            <InstagramIcon className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-[0.06]" />
            <div className="flex items-center gap-4">
              <span className={cn("grid h-14 w-14 place-items-center rounded-2xl", c.iconBg)}>
                <InstagramIcon className="h-7 w-7" />
              </span>
              <div>
                <p className="text-xs opacity-70">{c.label}</p>
                <p className="font-display text-lg tracking-wide md:text-xl">{c.handle}</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed opacity-80">{c.desc}</p>
            <span className={cn("mt-6 inline-flex items-center gap-2 text-sm font-bold", c.cta)}>
              {isEn ? "View on Instagram" : "Instagramを見る"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </a>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------- メール連絡ボックス ---------- */

export function MailBox({ note, className }: { note?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-paper p-5 md:p-6", className)}>
      <p className="break-all font-display text-lg tracking-wide text-ink md:text-xl">{site.email}</p>
      {note && <div className="mt-2 text-sm text-nezumi-dark">{note}</div>}
      <div className="mt-4">
        <CopyButton text={site.email} variant="primary" className="w-full sm:w-auto" />
      </div>
    </div>
  );
}

/* ---------- ページ下部の入部CTA ---------- */

export function RecruitCta() {
  const { isEn } = useLang();
  return (
    <section className="relative overflow-hidden bg-enji text-white">
      <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_80%_20%,#fff_0,transparent_40%),radial-gradient(circle_at_10%_90%,#000_0,transparent_50%)]" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
        <div>
          <p className="font-display text-sm tracking-[0.3em] text-white/70">JOIN US</p>
          <p className="mt-3 font-serif text-2xl font-bold leading-snug md:text-4xl">
            {isEn ? (
              <>
                Start at University,
                <br className="md:hidden" /> Compete Nationwide.
              </>
            ) : (
              <>
                大学から始める、
                <br className="md:hidden" />
                全国への挑戦。
              </>
            )}
          </p>
          <p className="mt-3 text-sm text-white/80 md:text-base">
            {isEn
              ? "Rowers and managers of all genders and academic years are welcome — no prior experience needed."
              : "選手・マネージャーともに、男女・学年問わず募集中です。"}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/recruit" className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-enji shadow-xl transition-all hover:-translate-y-0.5">
            {isEn ? "Visit & Join Us" : "見学・入部について"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <a href={site.instagram.shinkan.url} {...external} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-8 py-4 font-bold transition-colors hover:bg-white hover:text-enji">
            <InstagramIcon className="h-5 w-5" />
            {isEn ? "Recruit Instagram" : "新歓Instagram"}
          </a>
        </div>
      </div>
    </section>
  );
}
