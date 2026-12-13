"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { ArrowRight, Mail, Menu, X } from "lucide-react";
import { navItems, recruitNav, site } from "@/lib/data";
import { cn, external } from "@/lib/utils";
import CopyButton from "./CopyButton";
import InstagramIcon from "./InstagramIcon";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ページ遷移でメニューを閉じる
  useEffect(() => setOpen(false), [pathname]);

  // メニュー表示中は背面スクロールを止める
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const solid = scrolled || open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const dividerColor = solid ? "bg-enji/85" : isHome ? "bg-[#d63b54] shadow-[0_1px_4px_rgba(0,0,0,0.45)]" : "bg-[#f0d89a]/85";

  const compactBarItems = [
    { href: "/about", label: "部について" },
    { href: "/history", label: "歴史" },
    { href: "/results", label: "戦績" },
    { href: "/news", label: "お知らせ" },
    { href: recruitNav.href, label: recruitNav.label, emphasis: true },
  ];

  const desktopBarItems = [
    ...navItems.map((it) => ({ ...it, emphasis: false })),
    { ...recruitNav, emphasis: true },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          open
            ? "bg-[#fdfbf7] shadow-[0_1px_12px_rgba(0,0,0,0.06)] dark:bg-[#13151b] dark:shadow-[0_1px_12px_rgba(0,0,0,0.4)]"
            : solid
              ? "bg-transparent [text-shadow:0_1px_12px_rgba(255,255,255,0.95),0_0_20px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_10px_rgba(0,0,0,0.85)]"
              : "bg-transparent [text-shadow:0_1px_8px_rgba(0,0,0,0.65)]",
        )}
      >
        <div className="relative mx-auto flex h-[58px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 md:h-[88px] md:px-8">
          <Link
            href="/"
            className={cn(
              "group flex shrink-0 items-center gap-2 transition-all duration-300 sm:gap-3",
              scrolled && !open
                ? "rounded-full bg-white/75 py-1 pl-1.5 pr-3.5 shadow-xs ring-1 ring-black/5 backdrop-blur-sm sm:py-1.5 sm:pl-2 sm:pr-5 dark:bg-[#1a1d26]/75 dark:ring-white/15"
                : "",
            )}
            aria-label={`${site.name} ホーム`}
          >
            <Image
              src="/images/logo.png"
              alt=""
              width={56}
              height={56}
              className={cn(
                "drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-all duration-300",
                scrolled && !open
                  ? "h-9 w-9 sm:h-10 sm:w-10 lg:h-11 lg:w-11"
                  : "h-11 w-11 md:h-12 md:w-12 lg:h-[54px] lg:w-[54px]",
              )}
              priority
            />
            <span className="flex flex-col leading-none">
              <span className="sr-only">千葉大学体育会漕艇部</span>
              <Image
                src="/images/calligraphy-title.png"
                alt="千葉大学漕艇部"
                width={955}
                height={156}
                priority
                className={cn(
                  "w-auto transition-all duration-300",
                  scrolled && !open
                    ? "h-[23px] sm:h-[26px] lg:h-[30px]"
                    : "h-[27px] min-[390px]:h-[30px] md:h-[34px] lg:h-[38px]",
                  solid
                    ? "dark:brightness-0 dark:invert"
                    : "brightness-0 invert drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]",
                )}
              />
              <span
                className={cn(
                  "mt-0.5 whitespace-nowrap font-display transition-all duration-300",
                  scrolled && !open
                    ? "text-[9px] tracking-[0.18em] sm:text-[10px] lg:text-[11px]"
                    : "text-[10px] tracking-[0.2em] min-[390px]:text-[11px] sm:tracking-[0.22em] lg:text-xs lg:tracking-[0.24em]",
                  solid ? "text-[#14213d]/80 dark:text-white/85" : "text-white/90",
                )}
              >
                CHIBA UNIV. ROWING CLUB
              </span>
            </span>
          </Link>

          {/* 右側エリア：PCナビ／タブレット5項目バー（スクロールで上へ引っ込む）＋常時使える三本線メニュー */}
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            {/* PC ナビ（トップ表示時のみ表示。スクロールすると上へ引っ込み、右上の三本線メニューへ切替） */}
            <nav
              aria-label="メインナビゲーション"
              aria-hidden={scrolled || open}
              className={cn(
                "hidden items-center transition-all duration-300 ease-out lg:flex",
                scrolled || open
                  ? "pointer-events-none -translate-y-3 opacity-0"
                  : "translate-y-0 opacity-100",
              )}
            >
              {desktopBarItems.map((item, idx) => {
                const active = isActive(item.href);
                return (
                  <div key={item.href} className="flex items-center">
                    {idx > 0 && <span className={cn("h-[18px] w-[2px] shrink-0 rounded-full", dividerColor)} aria-hidden />}
                    <Link
                      href={item.href}
                      tabIndex={scrolled || open ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center gap-1 whitespace-nowrap rounded px-4 py-2 text-[15.5px] font-bold tracking-wide transition-all active:translate-y-px xl:px-4.5 xl:text-base",
                        solid
                          ? item.emphasis
                            ? active
                              ? "bg-enji/10 text-enji"
                              : "text-enji hover:bg-enji/10"
                            : active
                              ? "bg-[#14213d]/10 text-enji"
                              : "text-[#14213d] hover:bg-[#14213d]/[0.07] hover:text-enji"
                          : item.emphasis
                            ? active
                              ? "bg-white/20 text-[#ffe6a8]"
                              : "text-[#ffe6a8] hover:bg-white/15 hover:text-white"
                            : active
                              ? "bg-white/20 text-white"
                              : "text-white hover:bg-white/15",
                      )}
                    >
                      {item.label}
                      {item.emphasis && <ArrowRight className="h-3.5 w-3.5" aria-hidden />}
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* タブレット5項目バー（トップ表示時のみ表示、スクロールで上へ引っ込む） */}
            <nav
              aria-label="主要ページメニュー"
              aria-hidden={scrolled || open}
              className={cn(
                "hidden items-center transition-all duration-300 ease-out min-[540px]:flex lg:hidden",
                scrolled || open
                  ? "pointer-events-none -translate-y-3 opacity-0"
                  : "translate-y-0 opacity-100",
              )}
            >
              {compactBarItems.map((btn, idx) => {
                const active = isActive(btn.href);
                return (
                  <div key={btn.href} className="flex items-center">
                    {idx > 0 && <span className={cn("h-4 w-[2px] shrink-0 rounded-full", dividerColor)} aria-hidden />}
                    <Link
                      href={btn.href}
                      tabIndex={scrolled || open ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center justify-center whitespace-nowrap rounded px-2.5 py-2 text-[13px] font-bold tracking-wide transition-all active:translate-y-px sm:px-3.5 sm:text-sm",
                        solid
                          ? btn.emphasis
                            ? active
                              ? "bg-enji/10 text-enji"
                              : "text-enji hover:bg-enji/10"
                            : active
                              ? "bg-[#14213d]/10 text-enji"
                              : "text-[#14213d] hover:bg-[#14213d]/[0.07] hover:text-enji"
                          : btn.emphasis
                            ? active
                              ? "bg-white/20 text-[#ffe6a8]"
                              : "text-[#ffe6a8] hover:bg-white/15 hover:text-white"
                            : active
                              ? "bg-white/20 text-white"
                              : "text-white hover:bg-white/15",
                      )}
                    >
                      {btn.label}
                    </Link>
                  </div>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "メニューを閉じる" : "メニューを開く"}
              className={cn(
                "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full transition-all duration-300 lg:absolute lg:right-0",
                open
                  ? "text-[#14213d] hover:bg-[#14213d]/[0.08] dark:text-white dark:hover:bg-white/10"
                  : solid
                    ? "bg-white/75 text-[#14213d] shadow-xs ring-1 ring-black/5 backdrop-blur-sm hover:bg-white dark:bg-white/15 dark:text-white dark:ring-white/15 dark:hover:bg-white/25"
                    : "text-white hover:bg-white/15",
                scrolled || open
                  ? "lg:pointer-events-auto lg:scale-100 lg:opacity-100"
                  : "lg:pointer-events-none lg:scale-90 lg:opacity-0",
              )}
            >
              {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>
          </div>
        </div>

        {/* 狭いスマホ幅（<540px）：トップ表示時のみ写真の上に直接乗り、スクロールすると上へ滑らかに引っ込む5項目バー */}
        {!open && (
          <div
            aria-hidden={scrolled}
            className={cn(
              "overflow-hidden transition-all duration-300 ease-out min-[540px]:hidden",
              scrolled
                ? "pointer-events-none max-h-0 -translate-y-2 opacity-0"
                : "max-h-14 translate-y-0 opacity-100",
            )}
          >
            <nav
              aria-label="モバイル主要メニュー"
              className="flex items-center justify-between px-2.5 pb-2 pt-0"
            >
              {compactBarItems.map((btn, idx) => {
                const active = isActive(btn.href);
                return (
                  <Fragment key={btn.href}>
                    {idx > 0 && <span className={cn("h-4 w-[2px] shrink-0 rounded-full", dividerColor)} aria-hidden />}
                    <Link
                      href={btn.href}
                      tabIndex={scrolled ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center justify-center whitespace-nowrap rounded px-1 py-1 text-[13.5px] font-bold tracking-wide transition-colors min-[375px]:text-[14.5px] min-[405px]:text-[15px]",
                        solid
                          ? btn.emphasis
                            ? active
                              ? "bg-enji/10 text-enji"
                              : "text-enji"
                            : active
                              ? "bg-[#14213d]/10 text-enji"
                              : "text-[#14213d]"
                          : btn.emphasis
                            ? active
                              ? "bg-white/20 text-[#ffe6a8]"
                              : "text-[#ffe6a8]"
                            : active
                              ? "bg-white/20 text-white"
                              : "text-white",
                      )}
                    >
                      {btn.label}
                    </Link>
                  </Fragment>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* フルスクリーンメニュー（モバイル常時＋PCスクロール時の三本線から開閉） */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 z-40 bg-[#fdfbf7] transition-all duration-300 dark:bg-[#13151b]",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav className="mx-auto flex h-full max-w-xl flex-col overflow-y-auto px-6 pb-10 pt-24" aria-label="サイトナビゲーション">
          <ul className="divide-y divide-black/5 border-y border-black/5">
            {[...navItems, recruitNav].map((item, i) => (
              <li
                key={item.href}
                className={cn("transition-all duration-500", open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0")}
                style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
              >
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between py-4 text-lg font-bold",
                    isActive(item.href) ? "text-enji" : "text-ink",
                  )}
                >
                  {item.label}
                  <ArrowRight className="h-5 w-5 text-nezumi" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8 grid gap-3">
            <a href={site.instagram.shinkan.url} {...external} className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-enji to-[#a8344a] p-4 text-white">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs opacity-80">新歓アカウント</span>
                {site.instagram.shinkan.handle}
              </span>
            </a>
            <a href={site.instagram.main.url} {...external} className="flex items-center gap-3 rounded-2xl border border-black/10 p-4 text-ink">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-nezumi">公式アカウント</span>
                {site.instagram.main.handle}
              </span>
            </a>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 p-4 text-ink">
              <span className="flex min-w-0 items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-enji" aria-hidden />
                <span className="break-all text-sm">{site.email}</span>
              </span>
              <CopyButton text={site.email} label="コピー" className="!px-4 !py-2 !text-xs" />
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
