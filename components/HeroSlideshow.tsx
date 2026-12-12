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
 * ヒーロー背景のおしゃれなクロスフェード＋緩やかなケン・バーンズ（拡大）スライドショー。
 * テキストの視認性を保つため、臙脂〜濃紺の落ち着いたグラデーションベールを重ねます。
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
                  isCurrent && !reducedMotion ? "scale-[1.08]" : "scale-100",
                )}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  quality={82}
                  style={{ objectPosition: slide.position ?? "center center" }}
                  className="object-cover"
                />
              </div>
            </div>
          );
        })}

        {/* 写真を明るく鮮やかに見せつつ、文字とヘッダーの視認性だけをそっと守る軽やかなベール */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent via-45% to-black/35" />
      </div>

      {/* さりげないスライドインジケーター（右下・手動切替も可） */}
      {slides.length > 1 && (
        <div
          className="absolute bottom-20 right-4 z-20 flex items-center gap-1.5 md:bottom-24 md:right-8"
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
                className="group py-2 focus:outline-none"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-500",
                    isCurrent
                      ? "w-7 bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)]"
                      : "w-2 bg-white/35 group-hover:bg-white/70",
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
