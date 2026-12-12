"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  src: string;
  alt: string;
  /** CSS object-position（例: "center 40%"） */
  position?: string;
};

type Props = {
  slides: HeroSlide[];
  /** 切り替え間隔（ミリ秒） */
  intervalMs?: number;
};

/**
 * 画面の向きに合わせて最適化されるヒーロースライドショー。
 * - 縦長画面（スマホ縦・タブレット縦）：16:10の横ワイド枠で選手・艇の全体が切れずに見渡せるシネマ表示
 * - 横長画面（PC・スマホ横・タブレット横）：画面いっぱいに広がるフルブリード背景スライドショー
 */
export default function HeroSlideshow({ slides, intervalMs = 5500 }: Props) {
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || reducedMotion) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [slides.length, intervalMs, reducedMotion]);

  if (slides.length === 0) return null;

  return (
    <div className="overflow-hidden bg-ink portrait:relative portrait:z-10 portrait:aspect-[16/10] portrait:w-full portrait:shrink-0 portrait:sm:aspect-video landscape:absolute landscape:inset-0 landscape:z-0 landscape:h-full landscape:w-full">
      {/* スライド画像レイヤー */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {slides.map((slide, idx) => {
          const isCurrent = idx === active;
          return (
            <div
              key={slide.src}
              className={cn(
                "absolute inset-0 transition-opacity duration-[1800ms] ease-in-out will-change-[opacity]",
                isCurrent ? "opacity-100" : "opacity-0",
              )}
            >
              <div
                className={cn(
                  "relative h-full w-full will-change-transform",
                  !reducedMotion && "transition-transform duration-[7200ms] ease-out",
                  isCurrent && !reducedMotion ? "scale-[1.06] landscape:scale-[1.08]" : "scale-100",
                )}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  quality={84}
                  style={{ objectPosition: slide.position ?? "center center" }}
                  className="object-cover"
                />
              </div>
            </div>
          );
        })}

        {/* 縦長画面（スマホ縦）：上下の縁だけ背景色へ自然になじませ、写真中央は100%明るく鮮やかに */}
        <div className="hidden absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#250e15]/80 to-transparent portrait:block" />
        <div className="hidden absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#14131a] via-[#14131a]/35 to-transparent portrait:block" />

        {/* 横長画面（PC・スマホ横）：左側の文字とヘッダーの視認性をそっと守る軽やかなベール */}
        <div className="hidden absolute inset-0 bg-gradient-to-r from-black/48 via-black/16 to-transparent landscape:block" />
        <div className="hidden absolute inset-0 bg-gradient-to-b from-black/38 via-transparent via-45% to-black/38 landscape:block" />
      </div>

      {/* さりげないスライドインジケーター（右下・手動切替も可） */}
      {slides.length > 1 && (
        <div
          className="absolute z-20 flex items-center gap-1.5 portrait:bottom-2 portrait:right-3 portrait:sm:bottom-3 portrait:sm:right-5 landscape:bottom-14 landscape:right-5 md:landscape:bottom-24 md:landscape:right-8 [@media(orientation:landscape)_and_(max-height:520px)]:bottom-8"
          role="tablist"
          aria-label="背景スライドの切り替え"
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`背景写真 ${idx + 1}（${slide.alt}）`}
                onClick={() => setActive(idx)}
                className="group cursor-pointer py-1.5 focus:outline-none"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-500",
                    isCurrent
                      ? "w-6 bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)] sm:w-7"
                      : "w-1.5 bg-white/40 group-hover:bg-white/75 sm:w-2",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
