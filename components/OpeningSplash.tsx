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
    const fadeDelay = Math.max(950, 1750 - elapsed);
    const fadeTimer = window.setTimeout(() => setPhase("fade"), fadeDelay);
    const doneTimer = window.setTimeout(() => {
      document.documentElement.dataset.splashDone = "1";
      setPhase("done");
    }, fadeDelay + 700);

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
        "bg-[radial-gradient(ellipse_at_center,#5e1929_0%,#2d0c14_50%,#120609_100%)]",
        phase === "fade"
          ? "pointer-events-none scale-[1.03] opacity-0"
          : "scale-100 opacity-100",
      )}
    >
      {/* 画面いっぱいの繊細なゴールド縁フレーム */}
      <div
        className="pointer-events-none absolute inset-4 rounded-sm border border-[#e8ce8a]/20 sm:inset-7 [@media(max-height:540px)]:inset-3"
        aria-hidden
      />

      {/* 画面いっぱいに広がる100周年記念ロゴの壮大な透かし背景 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <Image
          src="/images/logo-100th.png"
          alt=""
          width={920}
          height={567}
          priority
          className="h-auto w-[108vw] max-w-[920px] animate-[splashBackdropIn_1s_cubic-bezier(0.16,1,0.3,1)_both] invert opacity-[0.065] sm:w-[82vw]"
        />
      </div>

      {/* 柔らかな金の光彩オーラ */}
      <div
        className="pointer-events-none absolute h-[440px] w-[440px] rounded-full opacity-40 blur-3xl [background:radial-gradient(circle,rgba(201,169,97,0.48)_0%,rgba(122,35,50,0.28)_45%,transparent_72%)] sm:h-[640px] sm:w-[640px]"
        aria-hidden
      />

      {/* メイン中央構成：部章 ＋ 実筆「千葉大学漕艇部」 ＋ 公式表記 ＋ 100周年ロゴ */}
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center [@media(max-height:540px)]:scale-[0.68]">
        {/* 上部バッジ：OFFICIAL WEBSITE */}
        <p className="animate-[splashRise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-[11px] tracking-[0.42em] text-[#f2db9f]/90 sm:text-xs">
          OFFICIAL WEBSITE — SINCE 1924
        </p>

        {/* 部章 */}
        <div className="mt-4 animate-[splashRise_0.65s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:60ms] sm:mt-5">
          <Image
            src="/images/logo.png"
            alt=""
            width={180}
            height={180}
            priority
            className="h-28 w-28 drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] sm:h-32 sm:w-32 md:h-36 md:w-36"
          />
        </div>

        {/* 金の繊細なセンターライン */}
        <div
          className="mt-5 flex animate-[splashLine_0.6s_cubic-bezier(0.16,1,0.3,1)_both] items-center gap-3 [animation-delay:110ms] sm:mt-6"
          aria-hidden
        >
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#e8ce8a]/85 sm:w-24" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#e8ce8a]" />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#e8ce8a]/85 sm:w-24" />
        </div>

        {/* 実筆「千葉大学漕艇部」 */}
        <div className="mt-4 animate-[splashRise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:140ms] sm:mt-5">
          <Image
            src="/images/calligraphy-title.png"
            alt="千葉大学漕艇部"
            width={955}
            height={156}
            priority
            className="h-11 w-auto max-w-[88vw] object-contain brightness-0 invert drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)] sm:h-16 md:h-20"
          />
        </div>

        {/* 英語公式名称 */}
        <p className="mt-3 animate-[splashRise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-xs tracking-[0.34em] text-white/85 [animation-delay:200ms] sm:mt-4 sm:text-sm md:text-base">
          CHIBA UNIVERSITY ROWING CLUB
        </p>

        {/* 創部100周年記念ロゴ */}
        <div className="mt-6 animate-[splashRise_0.75s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:250ms] sm:mt-8">
          <Image
            src="/images/logo-100th.png"
            alt="創部100周年記念ロゴ"
            width={920}
            height={567}
            priority
            className="h-16 w-auto invert opacity-90 drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)] sm:h-20 md:h-24"
          />
        </div>
      </div>
    </div>
  );
}
