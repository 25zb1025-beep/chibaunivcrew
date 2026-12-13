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
 * PC・スマホ共通のフルブリード・クロスフェードスライドショー。
 * 写真を明るく鮮やかに見せつつ、上部ナビと下部／左側テキストの視認性だけを上品なグラデーションで守ります。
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
    <>
      {/* フルブリード背景スライドレイヤー */}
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
                  isCurrent && !reducedMotion ? "scale-[1.05] landscape:scale-[1.08]" : "scale-100",
                )}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  quality={85}
                  style={{ objectPosition: slide.position ?? "center 38%" }}
                  className="object-cover"
                />
              </div>
            </div>
          );
        })}

        {/* スマホ縦画面：中央の選手を明るく鮮やかに保ち、上部ヘッダーと下部テキストエリアだけ自然に引き締める */}
        <div className="hidden absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 via-black/22 to-transparent portrait:block" />
        <div className="hidden absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-black/72 via-black/32 via-55% to-transparent portrait:block" />

        {/* 横長画面（PC・スマホ横）：左側の文字とヘッダーの視認性をそっと守る軽やかなベール */}
        <div className="hidden absolute inset-0 bg-gradient-to-r from-black/48 via-black/15 to-transparent landscape:block" />
        <div className="hidden absolute inset-0 bg-gradient-to-b from-black/36 via-transparent via-45% to-black/36 landscape:block" />
      </div>

      {/* さりげないスライドインジケーター（右下・手動切替も可） */}
      {slides.length > 1 && (
        <div
          className="absolute z-20 flex items-center gap-1.5 portrait:bottom-9 portrait:right-4 portrait:sm:bottom-14 portrait:sm:right-6 landscape:bottom-14 landscape:right-5 md:landscape:bottom-24 md:landscape:right-8 [@media(orientation:landscape)_and_(max-height:520px)]:bottom-8"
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
                      ? "w-5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.65)] sm:w-7"
                      : "w-1.5 bg-white/40 group-hover:bg-white/75 sm:w-2",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
