"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { layout as rawLayout } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "chiba_rowing_splash_shown";

/**
 * サイト初回訪問時に画面いっぱいにスッと現れてスッと消える公式オープニング演出。
 * - 部章・実筆「千葉大学漕艇部」・創部100周年記念ロゴを大きく優雅に表示。
 * - 同一セッション内のページ遷移では再表示せず、新規アクセス時にのみ演出します。
 * - タップ／クリックで即時スキップ可能、`prefers-reduced-motion` 環境では自動スキップします。
 */
export default function OpeningSplash() {
  const splashCfg = resolveLayoutConfig(rawLayout).home;
  const [phase, setPhase] = useState<"show" | "fade" | "done">(
    splashCfg.splashEnabled ? "show" : "done",
  );

  useEffect(() => {
    if (!splashCfg.splashEnabled) {
      setPhase("done");
      return;
    }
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

    const durationMs = Math.round(splashCfg.splashDurationSec * 1000);
    const elapsed = typeof performance !== "undefined" ? performance.now() : 0;
    const fadeDelay = Math.max(Math.min(1200, durationMs - 600), durationMs - elapsed);
    const fadeTimer = window.setTimeout(() => setPhase("fade"), fadeDelay);
    const doneTimer = window.setTimeout(() => {
      document.documentElement.dataset.splashDone = "1";
      setPhase("done");
    }, fadeDelay + 750);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [splashCfg.splashEnabled, splashCfg.splashDurationSec]);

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

      {/* 画面いっぱいに広がる部章の半透明バックドロップ */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.18] dark:opacity-[0.16]">
        <Image
          src="/images/logo.png"
          alt=""
          width={640}
          height={640}
          priority
          className="h-auto w-[86vw] max-w-[580px] animate-[splashBackdropIn_1.1s_cubic-bezier(0.16,1,0.3,1)_both] sm:w-[68vw] md:w-[540px] [@media(max-height:540px)]:h-[82vh] [@media(max-height:540px)]:w-auto"
        />
      </div>

      {/* 柔らかな温もりの光彩 */}
      <div
        className="pointer-events-none absolute h-[440px] w-[440px] rounded-full opacity-55 blur-3xl [background:radial-gradient(circle,rgba(255,255,255,0.75)_0%,rgba(201,169,97,0.1)_48%,transparent_72%)] dark:opacity-25 dark:[background:radial-gradient(circle,rgba(201,169,97,0.24)_0%,rgba(122,35,50,0.16)_48%,transparent_72%)] sm:h-[640px] sm:w-[640px]"
        aria-hidden
      />

      {/* メイン中央構成：OFFICIAL WEBSITE ＋ 大きく実筆「千葉大学漕艇部」 ＋ 下部に100周年ロゴ */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center [@media(max-height:540px)]:scale-[0.74]">
        {/* 上部タイトル：OFFICIAL WEBSITE */}
        <p className="animate-[splashRise_0.75s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-sm font-medium tracking-[0.44em] text-[#7a2332] dark:text-[#f2db9f] sm:text-base md:text-lg">
          OFFICIAL WEBSITE
        </p>

        {/* 繊細なセンターライン */}
        <div
          className="mt-4 flex animate-[splashLine_0.75s_cubic-bezier(0.16,1,0.3,1)_both] items-center gap-3 [animation-delay:110ms] sm:mt-5"
          aria-hidden
        >
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-enji/50 dark:to-[#e8ce8a]/75 sm:w-28" />
          <span className="h-1.5 w-1.5 rotate-45 bg-enji/80 dark:bg-[#e8ce8a]" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-enji/50 dark:to-[#e8ce8a]/75 sm:w-28" />
        </div>

        {/* 実筆「千葉大学漕艇部」（中央に大きく堂々と配置） */}
        <div className="mt-5 animate-[splashRise_0.85s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:160ms] sm:mt-6">
          <Image
            src="/images/calligraphy-title.png"
            alt="千葉大学漕艇部"
            width={955}
            height={156}
            priority
            className="h-14 w-auto max-w-[90vw] object-contain drop-shadow-[0_2px_14px_rgba(245,240,230,0.92)] dark:brightness-0 dark:invert dark:drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] sm:h-22 md:h-28 lg:h-32"
          />
        </div>

        {/* 英語公式名称 */}
        <p className="mt-3.5 animate-[splashRise_0.85s_cubic-bezier(0.16,1,0.3,1)_both] font-display text-xs tracking-[0.36em] text-ink/75 dark:text-white/85 [animation-delay:240ms] sm:mt-5 sm:text-sm md:text-base">
          CHIBA UNIVERSITY ROWING CLUB
        </p>

        {/* 下部：創部100周年記念ロゴ */}
        <div className="mt-8 animate-[splashRise_0.9s_cubic-bezier(0.16,1,0.3,1)_both] [animation-delay:320ms] sm:mt-10">
          <Image
            src="/images/logo-100th.png"
            alt="創部100周年記念ロゴ"
            width={920}
            height={567}
            priority
            className="h-18 w-auto opacity-90 drop-shadow-[0_2px_10px_rgba(245,240,230,0.85)] dark:invert dark:opacity-90 dark:drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)] sm:h-22 md:h-26"
          />
        </div>
      </div>
    </div>
  );
}
