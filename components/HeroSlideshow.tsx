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

const portraitFeatherMask = {
  maskImage:
    "linear-gradient(to bottom, transparent 0%, black 14%, black 85%, transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent 0%, black 14%, black 85%, transparent 100%)",
} as const;

/**
 * PC・スマホ共通のフルブリード・クロスフェードスライドショー。
 * - スマホ縦画面：全クルーが左右切れずに収まる横幅100%表示を、同じ写真のぼかし背景と
 *   滑らかなフェザーマスクでシームレスに繋ぎ、写真全面の美しさと全員の視認性を両立します。
 * - PC・横画面：画面いっぱいに広がるダイナミックなフルブリード＋緩やかな拡大演出。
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
              {/* スマホ縦画面：同写真の環境ぼかし全面拡張 ＋ 全クルー切れなし100%幅の鮮明な本体 */}
              <div className="hidden absolute inset-0 portrait:block">
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  quality={60}
                  style={{ objectPosition: slide.position ?? "center center" }}
                  className="scale-115 object-cover brightness-[0.82] blur-xl"
                />
                <div className="absolute inset-0 flex items-center justify-center pb-[112px] pt-[76px] sm:pb-[148px] sm:pt-[86px]">
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    loading={idx === 0 ? "eager" : "lazy"}
                    style={portraitFeatherMask}
                    className="block h-auto w-full select-none"
                  />
                </div>
              </div>

              {/* 横長画面（PC・スマホ横）：フルブリード＋緩やかなケン・バーンズ拡大 */}
              <div
                className={cn(
                  "relative hidden h-full w-full will-change-transform landscape:block",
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
                  quality={85}
                  style={{ objectPosition: slide.position ?? "center center" }}
                  className="object-cover"
                />
              </div>
            </div>
          );
        })}

        {/* スマホ縦画面：上部ナビと下部テキストの読みやすさだけを上品に確保 */}
        <div className="hidden absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 via-black/20 to-transparent portrait:block" />
        <div className="hidden absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-black/72 via-black/32 via-55% to-transparent portrait:block" />

        {/* 横長画面（PC・スマホ横）：左側の文字とヘッダーの視認性をそっと守る軽やかなベール */}
        <div className="hidden absolute inset-0 bg-gradient-to-r from-black/48 via-black/15 to-transparent landscape:block" />
        <div className="hidden absolute inset-0 bg-gradient-to-b from-black/36 via-transparent via-45% to-black/36 landscape:block" />
      </div>

      {/* さりげないスライドインジケーター（右下・手動切替も可） */}
      {slides.length > 1 && (
        <div
          className="absolute z-20 flex items-center gap-1.5 portrait:bottom-8 portrait:right-4 portrait:sm:bottom-14 portrait:sm:right-6 landscape:bottom-14 landscape:right-5 md:landscape:bottom-24 md:landscape:right-8 [@media(orientation:landscape)_and_(max-height:520px)]:bottom-8"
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
