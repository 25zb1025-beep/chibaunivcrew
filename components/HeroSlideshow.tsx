"use client";

import Image from "next/image";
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
  /** スマホ縦画面用の9:16縦長拡張画像（未指定時は src にフォールバック） */
  portraitSrc?: string;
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

const SWIPE_THRESHOLD_PX = 40;

/**
 * PC・スマホ共通のフルブリード・クロスフェードスライドショー。
 * - 自動クロスフェードに加え、スマホでの左右スワイプ、PC/スマホの左右端クリック（非表示ゾーン）、
 *   下部インジケーター、キーボード左右キーによる手動切り替えに対応します。
 * - スマホ縦画面：ぼかしを使わず、上下に自然拡張した9:16縦長写真をクリアに全面表示し、
 *   全クルーの迫力と水面上の文字・部章透かしの美しさを両立します。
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
                {/* スマホ縦画面：ぼかしなしのクリアな9:16拡張フルブリード表示 */}
                <div className="hidden absolute inset-0 portrait:block">
                  <Image
                    src={slide.portraitSrc ?? slide.src}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    quality={88}
                    draggable={false}
                    style={{
                      objectPosition: slide.portraitSrc
                        ? "center 46%"
                        : (slide.position ?? "center center"),
                    }}
                    className="object-cover"
                  />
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

          {/* スマホ縦画面：写真の透明感と迫力をそのまま活かしつつ、上部ヘッダーと下部テキストの視認性だけをそっと補う */}
          <div className="hidden absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/26 via-black/8 to-transparent portrait:block" />
          <div className="hidden absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-black/36 via-black/14 via-55% to-transparent portrait:block" />

          {/* 横長画面（PC・スマホ横）：左側の文字とヘッダーの視認性をそっと守る軽やかなベール */}
          <div className="hidden absolute inset-0 bg-gradient-to-r from-black/48 via-black/15 to-transparent landscape:block" />
          <div className="hidden absolute inset-0 bg-gradient-to-b from-black/36 via-transparent via-45% to-black/36 landscape:block" />
        </div>
      )}

      {/* 前面コンテンツ（透かし・キャッチコピー・CTA・Wave など） */}
      {children}

      {/* 左右端の非表示クリックゾーン（見た目を邪魔せず端タップ／クリックで前後の写真へ切替） */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="前の写真へ"
            className="absolute left-0 z-[15] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70 portrait:bottom-20 portrait:top-[84px] portrait:w-[22%] landscape:bottom-24 landscape:top-24 landscape:w-[15%] lg:landscape:w-[18%]"
          />
          <button
            type="button"
            onClick={goNext}
            aria-label="次の写真へ"
            className="absolute right-0 z-[15] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70 portrait:bottom-20 portrait:top-[84px] portrait:w-[22%] landscape:bottom-24 landscape:top-24 landscape:w-[15%] lg:landscape:w-[18%]"
          />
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
