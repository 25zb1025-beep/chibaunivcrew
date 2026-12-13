"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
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
  /** ヒーローセクションのクラス名 */
  className?: string;
  /** ヒーロー前面に重ねるコンテンツ */
  children?: ReactNode;
};

const portraitFeatherMask = {
  maskImage:
    "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
} as const;

const SWIPE_THRESHOLD_PX = 40;

/**
 * PC・スマホ共通のフルブリード・クロスフェードスライドショー。
 * - 自動クロスフェードに加え、スマホでの左右スワイプ、PC/スマホの左右端クリック、
 *   下部インジケーター、キーボード左右キーによる手動切り替えに対応します。
 * - スマホ縦画面：全クルーが左右切れずに収まる横幅100%表示を、同じ写真のぼかし背景と
 *   滑らかなフェザーマスクでシームレスに繋ぎ、写真全面の美しさと全員の視認性を両立します。
 * - PC・横画面：画面いっぱいに広がるダイナミックなフルブリード＋緩やかな拡大演出。
 */
export default function HeroSlideshow({ slides, intervalMs = 5500, className, children }: Props) {
  const [active, setActive] = useState(0);
  const [manualFade, setManualFade] = useState(false);
  const [timerSeed, setTimerSeed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const mouseStartRef = useRef<{ x: number; y: number } | null>(null);

  const count = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (count <= 1) return;
      setManualFade(true);
      setActive(((index % count) + count) % count);
      setTimerSeed((s) => s + 1);
    },
    [count],
  );

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setManualFade(true);
    setActive((prev) => (prev - 1 + count) % count);
    setTimerSeed((s) => s + 1);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setManualFade(true);
    setActive((prev) => (prev + 1) % count);
    setTimerSeed((s) => s + 1);
  }, [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (count <= 1 || reducedMotion) return;
    const id = window.setInterval(() => {
      setManualFade(false);
      setActive((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [count, intervalMs, reducedMotion, timerSeed]);

  const onTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (count <= 1 || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || count <= 1 || e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const onMouseDown = (e: MouseEvent<HTMLElement>) => {
    if (count <= 1 || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    mouseStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onMouseUp = (e: MouseEvent<HTMLElement>) => {
    const start = mouseStartRef.current;
    mouseStartRef.current = null;
    if (!start || count <= 1) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (count <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      className={cn("group/hero touch-pan-y select-none", className)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onKeyDown={onKeyDown}
      aria-roledescription="carousel"
      aria-label="千葉大学体育会漕艇部 メインビジュアル"
    >
      {/* フルブリード背景スライドレイヤー */}
      {count > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {slides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <div
                key={slide.src}
                className={cn(
                  "absolute inset-0 transition-opacity ease-in-out will-change-[opacity]",
                  manualFade ? "duration-500" : "duration-[1800ms]",
                  isCurrent ? "opacity-100" : "opacity-0",
                )}
              >
                {/* スマホ縦画面：同写真の明るい環境ぼかし全面拡張 ＋ 全クルー切れなし100%幅の鮮明な本体 */}
                <div className="hidden absolute inset-0 portrait:block">
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    quality={70}
                    style={{ objectPosition: slide.position ?? "center center" }}
                    className="scale-110 object-cover blur-md"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pb-[112px] pt-[76px] sm:pb-[148px] sm:pt-[86px]">
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      loading={idx === 0 ? "eager" : "lazy"}
                      draggable={false}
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
                    draggable={false}
                    style={{ objectPosition: slide.position ?? "center center" }}
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}

          {/* スマホ縦画面：明るさと一体感を保ちつつ、上部ナビと下部文字の読みやすさだけを軽く補う */}
          <div className="hidden absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/28 via-black/10 to-transparent portrait:block" />
          <div className="hidden absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/42 via-black/16 via-55% to-transparent portrait:block" />

          {/* 横長画面（PC・スマホ横）：左側の文字とヘッダーの視認性をそっと守る軽やかなベール */}
          <div className="hidden absolute inset-0 bg-gradient-to-r from-black/48 via-black/15 to-transparent landscape:block" />
          <div className="hidden absolute inset-0 bg-gradient-to-b from-black/36 via-transparent via-45% to-black/36 landscape:block" />
        </div>
      )}

      {/* 前面コンテンツ（透かし・キャッチコピー・CTA・Wave など） */}
      {children}

      {/* 左右端クリック＆矢印ボタン（PC/スマホ共通で直感的に前後の写真へ切替） */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="前の写真へ"
            className="group/nav absolute left-0 z-[15] flex cursor-pointer items-center justify-start pl-2.5 focus:outline-none sm:pl-4 lg:pl-6 portrait:bottom-[155px] portrait:top-[82px] portrait:w-16 portrait:sm:w-20 landscape:bottom-24 landscape:top-24 landscape:w-16 md:landscape:w-24 lg:landscape:w-28"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/20 text-white/85 backdrop-blur-[3px] transition-all duration-300 group-hover/nav:scale-105 group-hover/nav:border-white/60 group-hover/nav:bg-black/45 group-hover/nav:text-white group-focus-visible/nav:ring-2 group-focus-visible/nav:ring-white/80 active:scale-95 sm:h-11 sm:w-11 portrait:opacity-75 landscape:opacity-45 landscape:group-hover/hero:opacity-85 group-hover/nav:!opacity-100">
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
            </span>
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="次の写真へ"
            className="group/nav absolute right-0 z-[15] flex cursor-pointer items-center justify-end pr-2.5 focus:outline-none sm:pr-4 lg:pr-6 portrait:bottom-[155px] portrait:top-[82px] portrait:w-16 portrait:sm:w-20 landscape:bottom-24 landscape:top-24 landscape:w-20 md:landscape:w-28 lg:landscape:w-36"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/20 text-white/85 backdrop-blur-[3px] transition-all duration-300 group-hover/nav:scale-105 group-hover/nav:border-white/60 group-hover/nav:bg-black/45 group-hover/nav:text-white group-focus-visible/nav:ring-2 group-focus-visible/nav:ring-white/80 active:scale-95 sm:h-11 sm:w-11 portrait:opacity-75 landscape:opacity-45 landscape:group-hover/hero:opacity-85 group-hover/nav:!opacity-100">
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
            </span>
          </button>
        </>
      )}

      {/* さりげないスライドインジケーター（右下・手動切替も可） */}
      {count > 1 && (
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
                onClick={() => goTo(idx)}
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
    </section>
  );
}
