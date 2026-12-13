"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "chiba_rowing_splash_shown";

/**
 * サイト初回訪問時に画面いっぱいにスッと現れてスッと消える公式オープニング演出。
 * - 部章・実筆「千葉大学漕艇部」・創部100周年記念ロゴを大きく優雅に表示。
 * - 同一セッション内のページ遷移では再表示せず、新規アクセス時にのみ演出します。
 * - タップ／クリックで即時スキップ可能、`prefers-reduced-motion` 環境では自動スキップします。
 */
export default function OpeningSplash() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");

  useEffect(() => {
    try {
      if (
        document.documentElement.dataset.splashDone === "1" ||
        window.sessionStorage.getItem(STORAGE_KEY) === "1" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setPhase("done");
        return;
      }
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sessionStorage が使えない環境でも通常通り1回再生して完了
    }

    const elapsed = typeof performance !== "undefined" ? performance.now() : 0;
    const fadeDelay = Math.max(2200, 3000 - elapsed);
    const fadeTimer = window.setTimeout(() => setPhase("fade"), fadeDelay);
    const doneTimer = window.setTimeout(() => {
      document.documentElement.dataset.splashDone = "1";
      setPhase("done");
    }, fadeDelay + 750);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const skip = () => {
    if (phase === "done") return;
    setPhase("fade");
    window.setTimeout(() => {
      document.documentElement.dataset.splashDone = "1";
      setPhase("done");
    }, 450);
  };

  if (phase === "done") return null;

  return (
    <div
      role="presentation"
      aria-hidden="true"
      onClick={skip}
      className={cn(
        "opening-splash fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden px-5 select-none transition-all duration-700 ease-out",
        "bg-[radial-gradient(ellipse_at_center,#faf6ef_0%,#f5f0e6_58%,#ebe2d3_100%)]",
        "dark:bg-[radial-gradient(ellipse_at_center,#1b1f2a_0%,#13151b_62%,#0e1015_100%)]",
        phase === "fade"
          ? "pointer-events-none scale-[1.02] opacity-0"
          : "scale-100 opacity-100",
      )}
    >
      {/* 画面いっぱいの繊細な縁フレーム */}
      <div
        className="pointer-events-none absolute inset-4 rounded-sm border border-enji/15 dark:border-[#e8ce8a]/20 sm:inset-7 [@media(max-height:540px)]:inset-3"
        aria-hidden
      />

      {/* 画面いっぱいに広がる100周年記念ロゴの淡い透かし背景 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <Image
          src="/images/logo-100th.png"
          alt=""
          width={920}
          height={567}
          priority
          className="h-auto w-[108vw] max-w-[920px] animate-[splashBackdropIn_1.1s_cubic-bezier(0.16,1,0.3,1)_both] opacity-[0.05] dark:invert sm:w-[82vw]"
        />
      </div>

      {/* 柔らかな温もりの光彩 */}
      <div
        className="pointer-events-none absolute h-[440px] w-[440px] rounded-full opacity-55 blur-3xl [background:radial-gradient(circle,rgba(255,255,255,0.85)_0%,rgba(201,169,97,0.12)_48%,transparent_72%)] dark:opacity-30 dark:[background:radial-gradient(circle,rgba(201,169,97,0.28)_0%,rgba(122,35,50,0.18)_48%,transparent_72%)] sm:h-[640px] sm:w-[640px]"
        aria-hidden
      />

      {/* メイン中央構成：部章 ＋ 実筆「千葉大学漕艇部」 ＋ 公式表記 ＋ 100周年ロゴ */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center [@media(max-height:540px)]:scale-[0.68]">
        {/* 上部バッジ：OFFICIAL WEBSITE */}
        <p className="animate-[splashRise_0.75s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-[11px] font-medium tracking-[0.42em] text-enji/85 dark:text-[#f2db9f]/90 sm:text-xs">
          OFFICIAL WEBSITE — SINCE 1924
        </p>

        {/* 部章 */}
        <div className="mt-4 animate-[splashRise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:80ms] sm:mt-5">
          <Image
            src="/images/logo.png"
            alt=""
            width={180}
            height={180}
            priority
            className="h-28 w-28 drop-shadow-[0_10px_24px_rgba(31,41,55,0.16)] dark:drop-shadow-[0_10px_28px_rgba(0,0,0,0.5)] sm:h-32 sm:w-32 md:h-36 md:w-36"
          />
        </div>

        {/* 繊細なセンターライン */}
        <div
          className="mt-5 flex animate-[splashLine_0.75s_cubic-bezier(0.16,1,0.3,1)_both] items-center gap-3 [animation-delay:150ms] sm:mt-6"
          aria-hidden
        >
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-enji/45 dark:to-[#e8ce8a]/70 sm:w-24" />
          <span className="h-1.5 w-1.5 rotate-45 bg-enji/75 dark:bg-[#e8ce8a]" />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-enji/45 dark:to-[#e8ce8a]/70 sm:w-24" />
        </div>

        {/* 実筆「千葉大学漕艇部」 */}
        <div className="mt-4 animate-[splashRise_0.85s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:180ms] sm:mt-5">
          <Image
            src="/images/calligraphy-title.png"
            alt="千葉大学漕艇部"
            width={955}
            height={156}
            priority
            className="h-11 w-auto max-w-[88vw] object-contain drop-shadow-[0_2px_10px_rgba(20,33,61,0.08)] dark:brightness-0 dark:invert sm:h-16 md:h-20"
          />
        </div>

        {/* 英語公式名称 */}
        <p className="mt-3 animate-[splashRise_0.85s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-xs tracking-[0.34em] text-ink/70 dark:text-white/80 [animation-delay:250ms] sm:mt-4 sm:text-sm md:text-base">
          CHIBA UNIVERSITY ROWING CLUB
        </p>

        {/* 創部100周年記念ロゴ */}
        <div className="mt-6 animate-[splashRise_0.9s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:320ms] sm:mt-8">
          <Image
            src="/images/logo-100th.png"
            alt="創部100周年記念ロゴ"
            width={920}
            height={567}
            priority
            className="h-16 w-auto opacity-85 drop-shadow-[0_2px_8px_rgba(20,33,61,0.08)] dark:invert dark:opacity-90 sm:h-20 md:h-24"
          />
        </div>
      </div>
    </div>
  );
}
