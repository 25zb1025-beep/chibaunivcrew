"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { ArrowRight, ChevronDown, ChevronRight, Globe, Mail, Menu, Moon, Sun, X } from "lucide-react";
import { site } from "@/lib/data";
import { cn, external } from "@/lib/utils";
import CopyButton from "./CopyButton";
import InstagramIcon from "./InstagramIcon";
import { useLang } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";

type DrawerSubLink = {
  href: string;
  label: string;
  labelEn: string;
  isTop?: boolean;
};

type DrawerSection = {
  href: string;
  label: string;
  labelEn: string;
  en: string;
  emphasis?: boolean;
  subLinks: DrawerSubLink[];
};

const drawerSections: DrawerSection[] = [
  {
    href: "/",
    label: "ホーム",
    labelEn: "Home",
    en: "HOME",
    subLinks: [
      { href: "/", label: "ホーム トップ", labelEn: "Home Top", isTop: true },
      { href: "/#news", label: "最新のお知らせ", labelEn: "Latest News" },
      { href: "/#about", label: "千葉大学漕艇部とは", labelEn: "About Us" },
      { href: "/#highlights", label: "主な実績", labelEn: "Achievements" },
      { href: "/#support", label: "応援・ご支援のお願い", labelEn: "Support Us" },
      { href: "/#sns", label: "公式SNS", labelEn: "Official SNS" },
    ],
  },
  {
    href: "/about",
    label: "部について",
    labelEn: "About",
    en: "ABOUT US",
    subLinks: [
      { href: "/about", label: "部について トップ", labelEn: "About Top", isTop: true },
      { href: "/about#intro", label: "部紹介", labelEn: "Introduction" },
      { href: "/about#schedule", label: "年間スケジュール", labelEn: "Annual Schedule" },
      { href: "/about#members", label: "部員紹介", labelEn: "Members" },
    ],
  },
  {
    href: "/history",
    label: "歴史",
    labelEn: "History",
    en: "HISTORY",
    subLinks: [
      { href: "/history", label: "歴史 トップ", labelEn: "History Top", isTop: true },
      { href: "/history#chronicle", label: "アーカイブ写真ギャラリー", labelEn: "Archival Photo Gallery" },
      { href: "/history#ch1", label: "第1章 創部（1924–60）", labelEn: "Ch.1 Founding (1924–60)" },
      { href: "/history#ch2", label: "第2章 再興（1961–71）", labelEn: "Ch.2 Revival (1961–71)" },
      { href: "/history#ch3", label: "第3章 エイト時代（1972–87）", labelEn: "Ch.3 Eight Era (1972–87)" },
      { href: "/history#ch4", label: "第4章 フォアでインカレへ（1988–99）", labelEn: "Ch.4 Four Era (1988–99)" },
      { href: "/history#ch5", label: "第5章 少数危機（2000–12）", labelEn: "Ch.5 Small-Squad Era (2000–12)" },
      { href: "/history#ch6", label: "第6章 次の100年へ（2013–）", labelEn: "Ch.6 Next Century (2013–)" },
    ],
  },
  {
    href: "/results",
    label: "戦績",
    labelEn: "Results",
    en: "RESULTS",
    subLinks: [
      { href: "/results", label: "戦績 トップ", labelEn: "Results Top", isTop: true },
      { href: "/results#latest-result", label: "最新のレース結果", labelEn: "Latest Race Result" },
      { href: "/results#results-list", label: "年度別 大会結果", labelEn: "Season Results" },
      { href: "/results#archive", label: "過去の戦績アーカイブ（〜2021）", labelEn: "Historical Archive (–2021)" },
    ],
  },
  {
    href: "/news",
    label: "お知らせ",
    labelEn: "News",
    en: "NEWS",
    subLinks: [
      { href: "/news", label: "すべてのお知らせ", labelEn: "All News", isTop: true },
      { href: "/news?category=大会", label: "大会", labelEn: "Races" },
      { href: "/news?category=新歓", label: "新歓", labelEn: "Recruit" },
      { href: "/news?category=活動報告", label: "活動報告", labelEn: "Reports" },
      { href: "/news?category=ご支援", label: "ご支援", labelEn: "Support" },
    ],
  },
  {
    href: "/contact",
    label: "お問い合わせ",
    labelEn: "Contact",
    en: "CONTACT",
    subLinks: [
      { href: "/contact", label: "お問い合わせ トップ", labelEn: "Contact Top", isTop: true },
      { href: "/contact#purpose", label: "用途別のお問い合わせ先", labelEn: "Inquiries by Purpose" },
      { href: "/contact#email-sns", label: "公式メール・Instagram", labelEn: "Email & Instagram" },
      { href: "/contact#access", label: "活動拠点・アクセス", labelEn: "Boathouse & Access" },
    ],
  },
  {
    href: "/recruit",
    label: "入部・見学",
    labelEn: "Join Us",
    en: "JOIN US",
    emphasis: true,
    subLinks: [
      { href: "/recruit", label: "入部・見学 トップ", labelEn: "Join Us Top", isTop: true },
      { href: "/recruit#message", label: "新入生へのメッセージ", labelEn: "Message for Freshmen" },
      { href: "/recruit#points", label: "漕艇部の魅力", labelEn: "Why Rowing" },
      { href: "/recruit#flow", label: "見学・試乗会の流れ", labelEn: "Visit & Trial Flow" },
      { href: "/recruit#apply", label: "見学・体験の申し込み方法", labelEn: "How to Apply" },
      { href: "/recruit#faq", label: "よくある質問（FAQ）", labelEn: "FAQ" },
    ],
  },
];

const sectionByHref = Object.fromEntries(drawerSections.map((s) => [s.href, s])) as Record<
  string,
  DrawerSection
>;

export default function Header() {
  const pathname = usePathname();
  const { isEn, setLang } = useLang();
  const { theme, mounted: themeMounted, setTheme } = useTheme();
  const isDark = themeMounted && theme === "dark";
  const isLight = themeMounted && theme === "light";
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [expandedHref, setExpandedHref] = useState<string | null>(null);
  /** PC・タブレット横向きトップバーの透明ドロップダウンで開いている項目 */
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  /** PC版スクロール中：左上の丸いロゴアイコンにホバーした際に右横へ飛び出すナビバー */
  const [scrolledNavOpen, setScrolledNavOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const scrolledNavTimerRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ページ遷移でメニューとドロップダウンを閉じる
  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
    setScrolledNavOpen(false);
  }, [pathname]);

  // スクロール状態変化やフルスクリーンメニュー開閉時にドロップダウン・ホバーバーを整理
  useEffect(() => {
    if (open) {
      setOpenDropdown(null);
      setScrolledNavOpen(false);
      return;
    }
    if (!scrolled) {
      setScrolledNavOpen(false);
    } else if (!scrolledNavOpen) {
      setOpenDropdown(null);
    }
  }, [scrolled, open, scrolledNavOpen]);

  // 外側タップ／Escape キーでトップバードロップダウン・ホバーバーを閉じる
  useEffect(() => {
    if (!openDropdown && !scrolledNavOpen) return;
    const onOutside = (e: Event) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setScrolledNavOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setScrolledNavOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [openDropdown, scrolledNavOpen]);

  // メニューを開いたとき、現在いるページのセクション一覧を自動展開する
  useEffect(() => {
    if (!open) return;
    const matched = drawerSections.find((s) => (s.href === "/" ? pathname === "/" : pathname.startsWith(s.href)));
    setExpandedHref(matched?.href ?? null);
  }, [open, pathname]);

  // メニュー表示中は背面スクロールを止める
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // アンマウント時のタイマークリーンアップ
  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (scrolledNavTimerRef.current !== null) window.clearTimeout(scrolledNavTimerRef.current);
    };
  }, []);

  const cancelDropdownClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleDropdownClose = () => {
    cancelDropdownClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const cancelScrolledNavClose = () => {
    if (scrolledNavTimerRef.current !== null) {
      window.clearTimeout(scrolledNavTimerRef.current);
      scrolledNavTimerRef.current = null;
    }
  };

  const handleScrolledNavEnter = () => {
    if (!scrolled || open) return;
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;
    cancelScrolledNavClose();
    setScrolledNavOpen(true);
  };

  const handleScrolledNavLeave = () => {
    cancelScrolledNavClose();
    scrolledNavTimerRef.current = window.setTimeout(() => {
      setScrolledNavOpen(false);
      setOpenDropdown(null);
    }, 240);
  };

  const handleBarEnter = (href: string, fromScrolledBar = false) => {
    if (open) return;
    if (fromScrolledBar) {
      if (!scrolled) return;
      cancelScrolledNavClose();
      setScrolledNavOpen(true);
    } else if (scrolled) {
      return;
    }
    cancelDropdownClose();
    setOpenDropdown(href);
  };

  const handleBarPointerDown = (e: PointerEvent<HTMLAnchorElement>) => {
    lastPointerTypeRef.current = e.pointerType;
  };

  /** タブレット横などのタッチ操作時は1回目のタップでドロップダウンを開き、2回目または子項目タップで移動 */
  const handleBarClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (lastPointerTypeRef.current === "touch" && openDropdown !== href) {
      e.preventDefault();
      cancelDropdownClose();
      setOpenDropdown(href);
      return;
    }
    setOpenDropdown(null);
  };

  const handleJumpLinkClick = (href: string) => {
    setOpen(false);
    setOpenDropdown(null);
    setScrolledNavOpen(false);
    document.body.style.overflow = "";
    const [targetPath, hash] = href.split("#");
    const normalizedPath = targetPath || "/";
    if (hash && pathname === normalizedPath) {
      window.requestAnimationFrame(() => {
        if (window.location.hash !== `#${hash}`) {
          window.history.replaceState(null, "", `#${hash}`);
        }
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      });
    }
  };

  const solid = scrolled || open;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const dividerColor = solid ? "bg-enji/85" : isHome ? "bg-[#d63b54] shadow-[0_1px_4px_rgba(0,0,0,0.45)]" : "bg-[#f0d89a]/85";

  const compactBarItems = [
    { href: "/about", label: isEn ? "About" : "部について", emphasis: false },
    { href: "/history", label: isEn ? "History" : "歴史", emphasis: false },
    { href: "/results", label: isEn ? "Results" : "戦績", emphasis: false },
    { href: "/news", label: isEn ? "News" : "お知らせ", emphasis: false },
    { href: "/recruit", label: isEn ? "Join Us" : "入部・見学", emphasis: true },
  ];

  const desktopBarItems = drawerSections.map((s) => ({
    href: s.href,
    label: isEn ? s.labelEn : s.label,
    emphasis: Boolean(s.emphasis),
  }));

  /** PC・タブレット横向き用ドロップダウン（トップ時は完全透明、スクロール中ホバーバー時は読みやすいすりガラスカード） */
  const renderBarDropdown = (
    href: string,
    alignRight: boolean,
    mode: "hero" | "scrolled" = "hero",
  ) => {
    const section = sectionByHref[href];
    if (!section) return null;
    const isDropOpen =
      mode === "scrolled"
        ? openDropdown === href && scrolled && scrolledNavOpen && !open
        : openDropdown === href && !scrolled && !open;

    return (
      <div
        onMouseEnter={() => handleBarEnter(href, mode === "scrolled")}
        onMouseLeave={scheduleDropdownClose}
        className={cn(
          "absolute top-full z-50 pt-2.5 transition-all duration-200 ease-out",
          alignRight ? "right-0" : "left-1/2 -translate-x-1/2",
          isDropOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1.5 opacity-0",
        )}
      >
        <div
          className={cn(
            "min-w-[210px]",
            mode === "scrolled"
              ? "rounded-2xl bg-white/95 px-4 py-2.5 shadow-[0_14px_34px_-10px_rgba(20,33,61,0.28)] ring-1 ring-black/10 backdrop-blur-md [text-shadow:none] dark:bg-[#1a1d26]/95 dark:ring-white/15"
              : "bg-transparent px-3.5 py-2",
          )}
        >
          {/* 上端の極薄アクセントライン */}
          <div
            className={cn(
              "mb-1 h-[1.5px] w-full bg-gradient-to-r from-transparent to-transparent",
              mode === "scrolled" ? "via-enji/70" : "via-[#e8637a]/85",
            )}
            aria-hidden
          />
          <ul
            className={cn(
              "divide-y",
              mode === "scrolled"
                ? "divide-black/8 dark:divide-white/10"
                : "divide-white/25",
            )}
          >
            {section.subLinks.map((sub) => (
              <li key={sub.href}>
                <Link
                  href={sub.href}
                  tabIndex={isDropOpen ? undefined : -1}
                  onClick={() => handleJumpLinkClick(sub.href)}
                  className={cn(
                    "group flex items-center justify-between gap-4 whitespace-nowrap py-2 text-[13px] font-bold tracking-wide transition-all hover:translate-x-0.5",
                    mode === "scrolled"
                      ? sub.isTop
                        ? "text-enji hover:text-enji-dark dark:text-[#f092a3]"
                        : "text-[#14213d] hover:text-enji dark:text-[#f2ede5] dark:hover:text-[#f092a3]"
                      : cn(
                          "text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.92),0_0_4px_rgba(0,0,0,0.75)] hover:text-[#ffe6a8]",
                          sub.isTop && "text-[#ffe6a8]",
                        ),
                  )}
                >
                  <span>{isEn ? sub.labelEn : sub.label}</span>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  /** コンパクトな言語切り替え（JP / EN） */
  const renderLangToggle = (tone: "hero" | "menu" | "scrolled", tabIndex?: number) => (
    <div
      role="group"
      aria-label={isEn ? "Language switcher" : "言語切り替え"}
      className={cn(
        "inline-flex shrink-0 items-center font-display text-[11px] font-semibold tracking-[0.14em]",
        tone === "hero"
          ? "ml-2 gap-0.5 border-l border-white/30 pl-2.5 text-white/75"
          : tone === "scrolled"
            ? "ml-1.5 gap-0.5 border-l border-black/15 pl-2 text-[#14213d]/65 dark:border-white/20 dark:text-white/65"
            : "gap-1 border-b border-black/15 pb-0.5 text-nezumi dark:border-white/15",
      )}
    >
      <Globe
        className={cn(
          "mr-0.5 h-3 w-3 shrink-0",
          tone === "hero" ? "text-white/80" : "text-enji",
        )}
        aria-hidden
      />
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={() => setLang("ja")}
        aria-pressed={!isEn}
        className={cn(
          "cursor-pointer px-1 py-0.5 transition-colors",
          tone === "hero"
            ? !isEn
              ? "text-white underline decoration-[#ffe6a8] decoration-2 underline-offset-4"
              : "text-white/60 hover:text-white"
            : !isEn
              ? "text-enji underline decoration-2 underline-offset-4"
              : "text-nezumi hover:text-ink dark:hover:text-white",
        )}
      >
        JP
      </button>
      <span className={tone === "hero" ? "text-white/40" : "text-nezumi/45"} aria-hidden>
        /
      </span>
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={() => setLang("en")}
        aria-pressed={isEn}
        className={cn(
          "cursor-pointer px-1 py-0.5 transition-colors",
          tone === "hero"
            ? isEn
              ? "text-[#ffe6a8] underline decoration-[#ffe6a8] decoration-2 underline-offset-4"
              : "text-white/60 hover:text-white"
            : isEn
              ? "text-enji underline decoration-2 underline-offset-4"
              : "text-nezumi hover:text-ink dark:hover:text-white",
        )}
      >
        EN
      </button>
    </div>
  );

  /** 太陽・月アイコンでライト／ダークを直感的に切り替えるテーマトグル */
  const renderThemeToggle = (
    tone: "hero" | "scrolled" | "mobileBar" | "menu",
    tabIndex?: number,
  ) => {
    if (tone === "menu") {
      return (
        <div
          role="group"
          aria-label={isEn ? "Color theme" : "カラーテーマ切り替え"}
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-black/12 bg-paper/85 p-0.5 text-[11px] font-bold dark:border-white/15 dark:bg-white/[0.06]"
        >
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setTheme("light")}
            aria-pressed={isLight}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition-all",
              isLight
                ? "bg-white text-enji shadow-xs"
                : "text-nezumi hover:text-ink dark:text-white/65 dark:hover:text-white",
            )}
          >
            <Sun className="h-3.5 w-3.5" aria-hidden />
            <span>{isEn ? "Light" : "ライト"}</span>
          </button>
          <button
            type="button"
            tabIndex={tabIndex}
            onClick={() => setTheme("dark")}
            aria-pressed={isDark}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition-all",
              isDark
                ? "bg-enji text-[#ffe6a8] shadow-xs"
                : "text-nezumi hover:text-ink dark:text-white/65 dark:hover:text-white",
            )}
          >
            <Moon className="h-3.5 w-3.5" aria-hidden />
            <span>{isEn ? "Dark" : "ダーク"}</span>
          </button>
        </div>
      );
    }

    const isHeroStyle = tone === "hero" || (tone === "mobileBar" && !solid && !open);

    return (
      <div
        role="group"
        aria-label={isEn ? "Color theme" : "ライト・ダーク切り替え"}
        className={cn(
          "inline-flex shrink-0 items-center gap-0.5 rounded-full p-0.5 transition-all",
          tone === "hero" && "ml-2 border border-white/25 bg-black/18 backdrop-blur-xs",
          tone === "scrolled" &&
            "ml-1.5 border border-black/12 bg-paper/80 dark:border-white/15 dark:bg-white/[0.08]",
          tone === "mobileBar" &&
            (isHeroStyle
              ? "border border-white/25 bg-black/18 backdrop-blur-xs"
              : "bg-white/75 shadow-xs ring-1 ring-black/5 backdrop-blur-sm dark:bg-white/15 dark:ring-white/15"),
        )}
      >
        <button
          type="button"
          tabIndex={tabIndex}
          onClick={() => setTheme("light")}
          aria-pressed={isLight}
          aria-label={isEn ? "Switch to light mode" : "ライトモードにする"}
          title={isEn ? "Light mode" : "ライトモード"}
          className={cn(
            "grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-all",
            isHeroStyle
              ? isLight
                ? "bg-white/25 text-[#ffe6a8] shadow-xs"
                : "text-white/65 hover:text-white"
              : isLight
                ? "bg-white text-enji shadow-xs ring-1 ring-enji/20 dark:bg-white/20 dark:text-[#ffe6a8] dark:ring-0"
                : "text-[#14213d]/60 hover:text-enji dark:text-white/65 dark:hover:text-white",
          )}
        >
          <Sun className="h-3.5 w-3.5" aria-hidden />
        </button>
        <button
          type="button"
          tabIndex={tabIndex}
          onClick={() => setTheme("dark")}
          aria-pressed={isDark}
          aria-label={isEn ? "Switch to dark mode" : "ダークモードにする"}
          title={isEn ? "Dark mode" : "ダークモード"}
          className={cn(
            "grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-all",
            isHeroStyle
              ? isDark
                ? "bg-white/25 text-[#ffe6a8] shadow-xs"
                : "text-white/65 hover:text-white"
              : isDark
                ? "bg-enji text-[#ffe6a8] shadow-xs"
                : "text-[#14213d]/60 hover:text-enji dark:text-white/65 dark:hover:text-white",
          )}
        >
          <Moon className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    );
  };

  return (
    <>
      <header
        ref={headerRef}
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
          {/* 左側：ロゴ（PC版スクロール中はホバーで右横へ全ナビゲーションバナー＋サブメニューが飛び出す） */}
          <div
            className="relative flex items-center"
            onMouseEnter={handleScrolledNavEnter}
            onMouseLeave={handleScrolledNavLeave}
          >
            <Link
              href="/"
              className={cn(
                "group relative z-20 flex shrink-0 items-center gap-2 transition-all duration-300 sm:gap-3",
                scrolled && !open
                  ? cn(
                      "rounded-full bg-white/80 py-1 pl-1.5 pr-3.5 shadow-xs ring-1 ring-black/5 backdrop-blur-sm sm:py-1.5 sm:pl-2 sm:pr-5 dark:bg-[#1a1d26]/82 dark:ring-white/15",
                      scrolledNavOpen && "lg:bg-white/95 lg:shadow-md lg:ring-enji/25 dark:lg:bg-[#1a1d26]/95",
                    )
                  : "",
              )}
              aria-label={isEn ? "Chiba University Rowing Club Home" : `${site.name} ホーム`}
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
                <span className="sr-only">
                  {isEn ? "Chiba University Rowing Club" : "千葉大学体育会漕艇部"}
                </span>
                {/* 実筆「千葉大学漕艇部」は英語モードでもそのまま保持 */}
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

            {/* PC版限定：スクロール中に丸ロゴへホバーすると右横へ飛び出す全メニューバー */}
            {scrolled && !open && (
              <nav
                aria-label={isEn ? "Quick Navigation" : "クイックナビゲーション"}
                aria-hidden={!scrolledNavOpen}
                className={cn(
                  "absolute left-full top-1/2 z-30 hidden -translate-y-1/2 items-center pl-2.5 transition-all duration-300 ease-out [text-shadow:none] lg:flex",
                  scrolledNavOpen
                    ? "pointer-events-auto translate-x-0 scale-100 opacity-100"
                    : "pointer-events-none -translate-x-4 scale-95 opacity-0",
                )}
              >
                <div className="flex items-center rounded-full bg-white/94 px-3 py-1.5 shadow-[0_10px_30px_-8px_rgba(20,33,61,0.24)] ring-1 ring-black/10 backdrop-blur-md dark:bg-[#1a1d26]/95 dark:ring-white/15 xl:px-4">
                  {desktopBarItems.map((item, idx) => {
                    const active = isActive(item.href);
                    const isDropOpen = openDropdown === item.href;
                    const alignRight = idx >= desktopBarItems.length - 2;
                    return (
                      <div
                        key={`scrolled-${item.href}`}
                        className="relative flex items-center"
                        onMouseEnter={() => handleBarEnter(item.href, true)}
                        onMouseLeave={scheduleDropdownClose}
                      >
                        {idx > 0 && (
                          <span
                            className="h-4 w-[1.5px] shrink-0 rounded-full bg-enji/45 dark:bg-white/20"
                            aria-hidden
                          />
                        )}
                        <Link
                          href={item.href}
                          tabIndex={scrolledNavOpen ? undefined : -1}
                          aria-current={active ? "page" : undefined}
                          aria-expanded={isDropOpen}
                          onClick={() => handleJumpLinkClick(item.href)}
                          className={cn(
                            "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-bold tracking-wide transition-colors xl:px-3.5 xl:text-[14px]",
                            item.emphasis
                              ? active || isDropOpen
                                ? "bg-enji text-white"
                                : "text-enji hover:bg-enji/10 dark:text-[#f092a3]"
                              : active || isDropOpen
                                ? "bg-enji/10 text-enji dark:bg-white/12 dark:text-[#f092a3]"
                                : "text-[#14213d] hover:bg-[#14213d]/[0.06] hover:text-enji dark:text-[#f2ede5] dark:hover:bg-white/10 dark:hover:text-[#f092a3]",
                          )}
                        >
                          {item.label}
                          {item.emphasis && <ArrowRight className="h-3 w-3" aria-hidden />}
                        </Link>
                        {renderBarDropdown(item.href, alignRight, "scrolled")}
                      </div>
                    );
                  })}
                  {renderLangToggle("scrolled", scrolledNavOpen ? undefined : -1)}
                  {renderThemeToggle("scrolled", scrolledNavOpen ? undefined : -1)}
                </div>
              </nav>
            )}
          </div>

          {/* 右側エリア：PCナビ／タブレット横5項目バー（ホバー・タップで完全透明ドロップダウン＋スクロールで引っ込む）＋三本線メニュー */}
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            {/* PC ナビ（>= 1024px） */}
            <nav
              aria-label={isEn ? "Main Navigation" : "メインナビゲーション"}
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
                const isDropOpen = openDropdown === item.href;
                const alignRight = idx >= desktopBarItems.length - 2;
                return (
                  <div
                    key={item.href}
                    className="relative flex items-center"
                    onMouseEnter={() => handleBarEnter(item.href)}
                    onMouseLeave={scheduleDropdownClose}
                  >
                    {idx > 0 && <span className={cn("h-[18px] w-[2px] shrink-0 rounded-full", dividerColor)} aria-hidden />}
                    <Link
                      href={item.href}
                      tabIndex={scrolled || open ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={isDropOpen}
                      onPointerDown={handleBarPointerDown}
                      onClick={(e) => handleBarClick(e, item.href)}
                      className={cn(
                        "inline-flex items-center gap-1 whitespace-nowrap rounded px-3.5 py-2 text-[15px] font-bold tracking-wide transition-all active:translate-y-px xl:px-4 xl:text-[15.5px]",
                        solid
                          ? item.emphasis
                            ? active
                              ? "bg-enji/10 text-enji"
                              : "text-enji hover:bg-enji/10"
                            : active
                              ? "bg-[#14213d]/10 text-enji"
                              : "text-[#14213d] hover:bg-[#14213d]/[0.07] hover:text-enji"
                          : item.emphasis
                            ? active || isDropOpen
                              ? "bg-white/20 text-[#ffe6a8]"
                              : "text-[#ffe6a8] hover:bg-white/15 hover:text-white"
                            : active || isDropOpen
                              ? "bg-white/20 text-white"
                              : "text-white hover:bg-white/15",
                      )}
                    >
                      {item.label}
                      {item.emphasis && <ArrowRight className="h-3.5 w-3.5" aria-hidden />}
                    </Link>
                    {renderBarDropdown(item.href, alignRight)}
                  </div>
                );
              })}

              {/* PCトップメニュー右端の小さな言語切り替え（JP / EN）＆ライト／ダーク切替 */}
              {renderLangToggle("hero", scrolled || open ? -1 : undefined)}
              {renderThemeToggle("hero", scrolled || open ? -1 : undefined)}
            </nav>

            {/* タブレット・横画面5項目バー（540px〜1023px） */}
            <nav
              aria-label={isEn ? "Primary Menu" : "主要ページメニュー"}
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
                const isDropOpen = openDropdown === btn.href;
                const alignRight = idx >= compactBarItems.length - 2;
                return (
                  <div
                    key={btn.href}
                    className="relative flex items-center"
                    onMouseEnter={() => handleBarEnter(btn.href)}
                    onMouseLeave={scheduleDropdownClose}
                  >
                    {idx > 0 && <span className={cn("h-4 w-[2px] shrink-0 rounded-full", dividerColor)} aria-hidden />}
                    <Link
                      href={btn.href}
                      tabIndex={scrolled || open ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={isDropOpen}
                      onPointerDown={handleBarPointerDown}
                      onClick={(e) => handleBarClick(e, btn.href)}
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
                            ? active || isDropOpen
                              ? "bg-white/20 text-[#ffe6a8]"
                              : "text-[#ffe6a8] hover:bg-white/15 hover:text-white"
                            : active || isDropOpen
                              ? "bg-white/20 text-white"
                              : "text-white hover:bg-white/15",
                      )}
                    >
                      {btn.label}
                    </Link>
                    {renderBarDropdown(btn.href, alignRight)}
                  </div>
                );
              })}
            </nav>

            {/* スマホ・タブレット右上のワンタップ太陽／月テーマ切替（メニュー開放時はメニュー内に表示） */}
            {!open && <div className="lg:hidden">{renderThemeToggle("mobileBar")}</div>}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={isEn ? (open ? "Close menu" : "Open menu") : open ? "メニューを閉じる" : "メニューを開く"}
              className={cn(
                "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full transition-all duration-300 lg:absolute lg:right-0",
                open
                  ? "text-[#14213d] hover:bg-[#14213d]/[0.08] dark:text-white dark:hover:bg-white/10"
                  : solid
                    ? "bg-white/75 text-[#14213d] shadow-xs ring-1 ring-black/5 backdrop-blur-sm hover:bg-white dark:bg-white/15 dark:text-white dark:ring-white/15 dark:hover:bg-white/25"
                    : "text-white hover:bg-white/15",
                (scrolled && !scrolledNavOpen) || open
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
              aria-label={isEn ? "Mobile Primary Menu" : "モバイル主要メニュー"}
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
                        "inline-flex items-center justify-center whitespace-nowrap rounded px-1 py-1 font-bold tracking-wide transition-colors",
                        isEn
                          ? "text-[12.5px] min-[375px]:text-[13.5px] min-[405px]:text-[14px]"
                          : "text-[13.5px] min-[375px]:text-[14.5px] min-[405px]:text-[15px]",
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

      {/* フルスクリーンメニュー（丸枠を使わず、薄い横棒＋柔らかな影でボタン感を演出するスタイリッシュ仕様） */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 z-40 bg-[#fdfbf7] transition-all duration-300 dark:bg-[#13151b]",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav
          className="mx-auto flex h-full max-w-xl flex-col overflow-y-auto px-5 pb-12 pt-20 sm:px-6 md:pt-24"
          aria-label={isEn ? "Site Navigation" : "サイトナビゲーション"}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs tracking-wider text-nezumi">
              {isEn ? "Tap any section to jump directly." : "各項目をタップすると、ページ内の移動先を選べます。"}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {renderThemeToggle("menu", open ? undefined : -1)}
              {renderLangToggle("menu", open ? undefined : -1)}
            </div>
          </div>

          <ul className="border-t border-enji/35 dark:border-white/15">
            {drawerSections.map((section, i) => {
              const active = isActive(section.href);
              const isExpanded = expandedHref === section.href;
              return (
                <li
                  key={section.href}
                  className={cn(
                    "border-b border-black/14 transition-all duration-500 dark:border-white/14",
                    open ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0",
                  )}
                  style={{ transitionDelay: open ? `${55 + i * 32}ms` : "0ms" }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedHref((prev) => (prev === section.href ? null : section.href))}
                    aria-expanded={isExpanded}
                    aria-controls={`drawer-sub-${i}`}
                    className={cn(
                      "group flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-4 text-left transition-all duration-200 active:translate-y-px",
                      isExpanded
                        ? "bg-enji/[0.045] shadow-[0_8px_18px_-12px_rgba(122,35,50,0.45)] dark:bg-enji/15 dark:shadow-[0_8px_18px_-10px_rgba(0,0,0,0.9)]"
                        : "bg-[#fdfbf7]/80 shadow-[0_4px_12px_-10px_rgba(31,41,55,0.4)] hover:-translate-y-0.5 hover:bg-white/75 hover:shadow-[0_10px_20px_-11px_rgba(122,35,50,0.36)] dark:bg-[#13151b]/80 dark:shadow-[0_5px_14px_-10px_rgba(0,0,0,0.85)] dark:hover:bg-white/[0.04]",
                    )}
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span
                        className={cn(
                          "text-base font-bold tracking-wide sm:text-lg",
                          active || isExpanded || section.emphasis ? "text-enji" : "text-ink group-hover:text-enji",
                        )}
                      >
                        {isEn ? section.labelEn : section.label}
                      </span>
                      {!isEn && (
                        <span className="font-display text-[10px] tracking-[0.22em] text-nezumi">
                          {section.en}
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform duration-200",
                        isExpanded ? "rotate-180 text-enji" : "text-nezumi group-hover:text-enji",
                      )}
                      aria-hidden
                    />
                  </button>

                  {/* 展開されるミニ項目（薄い横棒のみ＋柔らかな影でボタン感を演出・丸枠なし） */}
                  <div
                    id={`drawer-sub-${i}`}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                      isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-3 pl-5 pr-2 pt-0.5">
                        <ul className="divide-y divide-black/10 border-t border-enji/40 dark:divide-white/10 dark:border-enji/50">
                          {section.subLinks.map((sub) => (
                            <li key={sub.href}>
                              <Link
                                href={sub.href}
                                tabIndex={isExpanded ? undefined : -1}
                                onClick={() => handleJumpLinkClick(sub.href)}
                                className={cn(
                                  "group flex items-center justify-between gap-3 px-3 py-2.5 text-[13.5px] font-bold tracking-wide transition-all duration-200 shadow-[0_4px_10px_-9px_rgba(31,41,55,0.42)] hover:translate-x-0.5 hover:bg-white/75 hover:shadow-[0_8px_16px_-10px_rgba(122,35,50,0.42)] active:translate-y-px dark:shadow-[0_4px_12px_-9px_rgba(0,0,0,0.85)] dark:hover:bg-white/[0.04]",
                                  sub.isTop
                                    ? "text-enji"
                                    : "text-ink/90 hover:text-enji dark:text-[#f2ede5]",
                                )}
                              >
                                <span className="truncate">{isEn ? sub.labelEn : sub.label}</span>
                                {sub.isTop ? (
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 text-enji transition-transform group-hover:translate-x-0.5"
                                    aria-hidden
                                  />
                                ) : (
                                  <ChevronRight
                                    className="h-3.5 w-3.5 shrink-0 text-nezumi transition-transform group-hover:translate-x-0.5 group-hover:text-enji"
                                    aria-hidden
                                  />
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 grid gap-3">
            <a href={site.instagram.shinkan.url} {...external} className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-enji to-[#a8344a] p-4 text-white">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs opacity-80">{isEn ? "Recruitment Account" : "新歓アカウント"}</span>
                {site.instagram.shinkan.handle}
              </span>
            </a>
            <a href={site.instagram.main.url} {...external} className="flex items-center gap-3 rounded-2xl border border-black/10 p-4 text-ink">
              <InstagramIcon className="h-6 w-6" />
              <span className="text-sm">
                <span className="block text-xs text-nezumi">{isEn ? "Official Account" : "公式アカウント"}</span>
                {site.instagram.main.handle}
              </span>
            </a>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 p-4 text-ink">
              <span className="flex min-w-0 items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-enji" aria-hidden />
                <span className="break-all text-sm">{site.email}</span>
              </span>
              <CopyButton text={site.email} label="コピー" labelEn="Copy" className="!px-4 !py-2 !text-xs" />
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
