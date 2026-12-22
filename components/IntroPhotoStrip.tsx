"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import type { HeroSlide } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

const FADE_INTERVAL_MS: Record<"slow" | "normal" | "fast", number> = {
  slow: 7500,
  normal: 5500,
  fast: 4000,
};

const LAST_INTRO_KEY = "chiba_rowing_last_intro_src";

function shufflePhotos(list: HeroSlide[], avoidFirstSrc?: string | null): HeroSlide[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (avoidFirstSrc && arr.length > 1 && arr[0].src === avoidFirstSrc) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

/**
 * 部紹介トップ用のランダム選出・自動フェードスライドショー。
 * - 開くたびに写真順をランダムにシャッフル（前回と異なる1枚目からスタート）して自動で切り替わります。
 * - 写真は暗くせずクリアに表示しつつ、左下テキストの背面だけ最小限の繊細なグラデーションで視認性を保ちます。
 * - 下部インジケーター・左右端クリック・スマホのスワイプで手動切替も可能。
 */
export default function IntroPhotoStrip({
  photos,
  speed = "normal",
  eyebrow = "INTRODUCTION",
  heading,
  className,
}: {
  photos: HeroSlide[];
  speed?: "slow" | "normal" | "fast";
  eyebrow?: string;
  heading?: string;
  className?: string;
}) {
  const { isEn } = useLang();
  const validPhotos = useMemo(() => photos.filter((p) => Boolean(p.src)), [photos]);

  const [orderedPhotos, setOrderedPhotos] = useState<HeroSlide[]>(validPhotos);
  const [ready, setReady] = useState(validPhotos.length <= 1);
  const [active, setActive] = useState(0);
  const [manualFade, setManualFade] = useState(false);
  const [timerSeed, setTimerSeed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const initializedRef = useRef(false);

  const count = orderedPhotos.length;
  const intervalMs = FADE_INTERVAL_MS[speed] ?? FADE_INTERVAL_MS.normal;

  // 開くたびにランダムな写真・順番へシャッフル（言語切替時は現在の順番を維持して alt だけ同期）
  useEffect(() => {
    if (validPhotos.length === 0) return;

    if (initializedRef.current) {
      const bySrc = new Map(validPhotos.map((p) => [p.src, p]));
      setOrderedPhotos((prev) => {
        const sameSet =
          prev.length === validPhotos.length && prev.every((item) => bySrc.has(item.src));
        if (sameSet) {
          return prev.map((item) => bySrc.get(item.src) ?? item);
        }
        return shufflePhotos(validPhotos);
      });
      return;
    }

    initializedRef.current = true;
    let lastSrc: string | null = null;
    try {
      lastSrc = window.sessionStorage.getItem(LAST_INTRO_KEY);
    } catch {
      // sessionStorage 不可時は無視
    }
    const shuffled = shufflePhotos(validPhotos, lastSrc);
    if (shuffled[0]?.src) {
      try {
        window.sessionStorage.setItem(LAST_INTRO_KEY, shuffled[0].src);
      } catch {
        // ignore
      }
    }
    setOrderedPhotos(shuffled);
    setActive(0);
    setReady(true);
  }, [validPhotos]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // 自動スライド（OSのモーション低減設定でもスライド自体は自動で切り替わる）
  useEffect(() => {
    if (count <= 1 || !ready) return;
    const id = window.setInterval(() => {
      setManualFade(false);
      setActive((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [count, intervalMs, ready, timerSeed]);

  const goTo = useCallback(
    (index: number) => {
      if (count <= 1) return;
      setManualFade(true);
      setActive(((index % count) + count) % count);
      setTimerSeed((s) => s + 1);
    },
    [count],
  );

  const goPrev = useCallback(() => goTo(active - 1), [active, goTo]);
  const goNext = useCallback(() => goTo(active + 1), [active, goTo]);

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (count <= 1 || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || count <= 1 || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (count === 0) return null;

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label={isEn ? "Club Introduction Photo Slideshow" : "部紹介フォトスライドショー"}
      className={cn(
        "relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-ink shadow-[0_14px_38px_-14px_rgba(20,33,61,0.28)] ring-1 ring-black/8 select-none sm:aspect-[16/9]",
        className,
      )}
    >
      {/* ランダム選出・クリア表示の自動クロスフェード写真レイヤー */}
      {orderedPhotos.map((photo, idx) => {
        const isCurrent = ready && idx === active;
        return (
          <div
            key={`${photo.src}-${idx}`}
            aria-hidden={!isCurrent}
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity ease-in-out will-change-[opacity]",
              reducedMotion ? "duration-300" : manualFade ? "duration-700" : "duration-[1600ms]",
              isCurrent ? "opacity-100" : "opacity-0",
            )}
          >
            <div
              className={cn(
                "relative h-full w-full will-change-transform",
                !reducedMotion && "transition-transform duration-[7000ms] ease-out",
                isCurrent && !reducedMotion ? "scale-[1.04]" : "scale-100",
              )}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority={idx === 0}
                sizes="(min-width: 1024px) 58vw, 100vw"
                quality={90}
                draggable={false}
                style={{ objectPosition: photo.position ?? "center center" }}
                className="object-cover"
              />
            </div>
          </div>
        );
      })}

      {/* 写真はクリアなまま、左下見出しの背後だけごく薄く支えるボトムグラデーション */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/40 via-black/10 to-transparent"
      />

      {/* 左右端の目立たないクリック切替ゾーン */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={isEn ? "Previous photo" : "前の写真"}
            className="absolute inset-y-0 left-0 z-10 w-[22%] cursor-pointer bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={goNext}
            aria-label={isEn ? "Next photo" : "次の写真"}
            className="absolute inset-y-0 right-0 z-10 w-[22%] cursor-pointer bg-transparent focus:outline-none"
          />
        </>
      )}

      {/* 写真上に透明背景でドーンと重ねる「INTRODUCTION / 部紹介」見出し */}
      {heading && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-6 sm:p-8 md:p-10">
          <div className="flex items-center gap-2.5">
            <span className="h-[2px] w-7 bg-[#f3dc8b] shadow-xs sm:w-9" aria-hidden />
            <p className="font-display text-xs font-medium tracking-[0.34em] text-[#f7e5b0] [text-shadow:0_2px_10px_rgba(0,0,0,0.85),0_1px_3px_rgba(0,0,0,0.75)] sm:text-sm">
              {eyebrow}
            </p>
          </div>
          <h2 className="mt-2 font-serif text-3xl font-bold tracking-wider text-white [text-shadow:0_3px_18px_rgba(0,0,0,0.82),0_1px_4px_rgba(0,0,0,0.72)] sm:text-4xl md:text-5xl">
            {heading}
          </h2>
        </div>
      )}

      {/* 右下のさりげないインジケーター */}
      {count > 1 && (
        <div
          role="tablist"
          aria-label={isEn ? "Select introduction photo" : "部紹介写真の切り替え"}
          className="absolute bottom-4 right-5 z-20 flex items-center gap-1.5 sm:bottom-6 sm:right-7"
        >
          {orderedPhotos.map((photo, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={`${photo.src}-dot-${idx}`}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={isEn ? `Photo ${idx + 1}` : `写真 ${idx + 1}`}
                onClick={() => goTo(idx)}
                className="group cursor-pointer py-1 focus:outline-none"
              >
                <span
                  className={cn(
                    "block h-1 rounded-full transition-all duration-500",
                    isCurrent
                      ? "w-5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.55)] sm:w-6"
                      : "w-1.5 bg-white/55 shadow-[0_1px_4px_rgba(0,0,0,0.45)] group-hover:bg-white/90",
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
