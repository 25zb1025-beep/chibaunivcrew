"use client";

import Image from "next/image";
import Link from "next/link";
import { Globe, Mail, MapPin } from "lucide-react";
import { useLocalizedSiteData } from "@/lib/localized-data";
import { cn, external } from "@/lib/utils";
import CopyButton from "./CopyButton";
import InstagramIcon from "./InstagramIcon";
import { useLang } from "./LanguageProvider";
import ShareBar from "./ShareBar";

const footerLinks = [
  { href: "/", ja: "ホーム", en: "Home" },
  { href: "/about", ja: "部について", en: "About Us" },
  { href: "/history", ja: "歴史", en: "History" },
  { href: "/results", ja: "戦績", en: "Results" },
  { href: "/news", ja: "お知らせ", en: "News" },
  { href: "/contact", ja: "お問い合わせ", en: "Contact" },
  { href: "/recruit", ja: "入部・見学", en: "Join Us" },
] as const;

export default function Footer() {
  const { isEn, setLang } = useLang();
  const { site } = useLocalizedSiteData();

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="h-1 w-full bg-gradient-to-r from-enji via-[#a8344a] to-enji" />
      <Image
        src="/images/logo-mono.png"
        alt=""
        width={600}
        height={600}
        className="pointer-events-none absolute -right-24 -bottom-24 w-[420px] opacity-[0.04] invert"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <Link href="/" className="flex items-center gap-4">
            <Image
              src="/images/logo.png"
              alt={isEn ? "Chiba University Rowing Club Crest" : "千葉大学体育会漕艇部 部章"}
              width={64}
              height={64}
              className="h-16 w-16"
            />
            <div>
              <p className="font-serif text-lg font-bold">{site.name}</p>
              <p className="font-display text-xs tracking-[0.2em] text-white/60">{site.nameEn.toUpperCase()}</p>
            </div>
          </Link>
          <p className="mt-6 flex gap-2 text-sm leading-relaxed text-white/70">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-enji-light" aria-hidden />
            <span>
              {site.boathouse.name}
              <br />
              {isEn ? site.boathouse.address : `${site.boathouse.postal} ${site.boathouse.address}`}
            </span>
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white/90">
              <Mail className="h-4 w-4 text-enji-light" aria-hidden />
              {site.email}
            </span>
            <CopyButton text={site.email} label="アドレスをコピー" labelEn="Copy Email" variant="light" className="!py-2.5" />
          </div>
        </div>

        <nav className="md:col-span-3" aria-label={isEn ? "Footer Navigation" : "フッターナビゲーション"}>
          <p className="font-display text-xs tracking-[0.25em] text-white/50">MENU</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm md:grid-cols-1">
            {footerLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                  {isEn ? item.en : item.ja}
                </Link>
              </li>
            ))}
          </ul>

          {/* フッター内の小さな言語切り替え */}
          <div className="mt-6 inline-flex items-center gap-1.5 border-t border-white/10 pt-4 font-display text-[11px] tracking-[0.16em] text-white/60">
            <Globe className="h-3.5 w-3.5 text-white/50" aria-hidden />
            <button
              type="button"
              onClick={() => setLang("ja")}
              aria-pressed={!isEn}
              className={cn(
                "cursor-pointer px-1 transition-colors",
                !isEn ? "font-bold text-white underline underline-offset-4" : "hover:text-white",
              )}
            >
              JP
            </button>
            <span className="text-white/30" aria-hidden>/</span>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={isEn}
              className={cn(
                "cursor-pointer px-1 transition-colors",
                isEn ? "font-bold text-white underline underline-offset-4" : "hover:text-white",
              )}
            >
              EN
            </button>
          </div>
        </nav>

        <div className="md:col-span-4">
          <p className="font-display text-xs tracking-[0.25em] text-white/50">FOLLOW US</p>
          <div className="mt-4 grid gap-3">
            <a href={site.instagram.main.url} {...external} className="group flex items-center gap-3 rounded-xl border border-white/10 p-4 transition-colors hover:border-white/30 hover:bg-white/5">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-white/50">{isEn ? "Official Account" : "公式アカウント"}</span>
                {site.instagram.main.handle}
              </span>
            </a>
            <a href={site.instagram.shinkan.url} {...external} className="group flex items-center gap-3 rounded-xl border border-white/10 p-4 transition-colors hover:border-white/30 hover:bg-white/5">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-white/50">{isEn ? "Recruitment Account" : "新歓アカウント"}</span>
                {site.instagram.shinkan.handle}
              </span>
            </a>
            <ShareBar variant="footer" className="pt-1" />
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center md:px-8">
          <p suppressHydrationWarning className="font-display text-xs tracking-widest text-white/40">
            © {new Date().getFullYear()} CHIBA UNIVERSITY ROWING CLUB — SINCE {site.founded}
          </p>
          <p className="mt-1.5 text-[11px] tracking-wider text-white/35">
            Designed &amp; Built by Taisei Watanabe
          </p>
        </div>
      </div>
    </footer>
  );
}
