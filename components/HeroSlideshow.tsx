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
import { useLang } from "./LanguageProvider";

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
  /** 開くたびにランダムな写真・順番へシャッフルする */
  randomize?: boolean;
  /** ランダム選出時に表示する枚数上限 */
  displayCount?: number;
  /** ヒーローセクションのクラス名 */
  className?: string;
  /** ヒーロー前面に重ねるコンテンツ */
  children?: ReactNode;
};

const SWIPE_THRESHOLD_PX = 40;
const LAST_HERO_KEY = "chiba_rowing_last_hero_src";

function shuffleSlides(list: HeroSlide[], avoidFirstSrc?: string | null): HeroSlide[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // 直前に最初に表示した写真とは必ず別の1枚目になるように調整
  if (avoidFirstSrc && arr.length > 1 && arr[0].src === avoidFirstSrc) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

const portraitPhotoMask = {
  maskImage:
    "linear-gradient(to bottom, transparent 0%, black 9%, black 78%, transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent 0%, black 9%, black 78%, transparent 100%)",
} as const;

/**
 * PC・スマホ両対応のヒーロー・クロスフェードスライドショー。
 * - 自動クロスフェードに加え、スマホでの左右スワイプ、PC/スマホの左右端クリック（非表示ゾーン）、
 *   下部インジケーター、キーボード左右キーによる手動切り替えに対応します（矢印ボタンなしのスタイリッシュ仕様）。
 * - スマホ縦画面：
 *   - 上部ヘッダー背面は元の写真上端の色合いを極限まで軽やかな透明ぼかしで自然に繋ぎます。
 *   - 元写真はAI拡張せず横幅100%でくっきり表示し、下部水面の上へキャッチコピー・ボタン・
 *     枠なしの4指標を背景と一体に美しく配置します。
 * - PC・横画面：画面いっぱいに広がるダイナミックなフルブリード＋緩やかな拡大演出。
 */
export default function HeroSlideshow({
  slides,
  intervalMs = 5500,
  randomize = false,
  displayCount,
  className,
  children,
}: Props) {
  const { isEn } = useLang();
  const [visibleSlides, setVisibleSlides] = useState<HeroSlide[]>(() =>
    displayCount ? slides.slice(0, displayCount) : slides,
  );
  const [ready, setReady] = useState(!randomize);
  const [active, setActive] = useState(0);
  const [manualFade, setManualFade] = useState(false);
  const [timerSeed, setTimerSeed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const mouseStartRef = useRef<{ x: number; y: number } | null>(null);
  const initializedRef = useRef(false);

  // 開くたびに漕艇写真プールからランダム選出＆ランダム順でセット（直前と1枚目が重複しない）
  // 言語切替などで alt だけ変わった場合は現在の写真順・表示中スライドを維持
  useEffect(() => {
    if (initializedRef.current) {
      const bySrc = new Map(slides.map((s) => [s.src, s]));
      setVisibleSlides((prev) => prev.map((s) => bySrc.get(s.src) ?? s));
      return;
    }
    initializedRef.current = true;
    if (!randomize || slides.length === 0) {
      setVisibleSlides(displayCount ? slides.slice(0, displayCount) : slides);
      setReady(true);
      return;
    }
    let lastSrc: string | null = null;
    try {
      lastSrc = window.sessionStorage.getItem(LAST_HERO_KEY);
    } catch {
      // sessionStorage 不可時は無視
    }
    const shuffled = shuffleSlides(slides, lastSrc);
    const picked = displayCount && displayCount > 0 ? shuffled.slice(0, displayCount) : shuffled;
    if (picked[0]?.src) {
      try {
        window.sessionStorage.setItem(LAST_HERO_KEY, picked[0].src);
      } catch {
        // ignore
      }
    }
    setVisibleSlides(picked);
    setActive(0);
    setReady(true);
  }, [randomize, slides, displayCount]);

  const count = visibleSlides.length;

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
      aria-label={isEn ? "Chiba University Rowing Club Hero Visual" : "千葉大学体育会漕艇部 メインビジュアル"}
    >
      {/* ===== スマホ縦画面：シームレス一体型フォト背景（元写真そのまま＋上下の極薄自然な連続背景） ===== */}
      {count > 0 && (
        <div
          className={cn(
            "pointer-events-none hidden absolute inset-0 overflow-hidden transition-opacity duration-300 portrait:block",
            ready ? "opacity-100" : "opacity-0",
          )}
          aria-hidden="true"
        >
          {visibleSlides.map((slide, idx) => {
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
                {/* ① 上部バナー背面：元写真の上端色をそのまま上へ極薄・透明感高く自然にぼかして接続 */}
                <div className="absolute inset-x-0 top-0 h-[138px] overflow-hidden min-[540px]:h-[96px]">
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    quality={65}
                    draggable={false}
                    className="-scale-y-100 scale-x-125 object-cover object-top blur-[18px] brightness-[0.96]"
                  />
                </div>

                {/* ③ 下部エリア背面：ボタン下〜波アニメーション背面に自然に水面のトーンを繋ぐ */}
                <div className="absolute inset-x-0 bottom-0 top-[285px] overflow-hidden sm:top-[385px]">
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    quality={65}
                    draggable={false}
                    className="-scale-y-100 scale-x-110 object-cover object-bottom blur-[14px] brightness-[0.76] saturate-[1.04]"
                  />
                </div>

                {/* 元写真本体：AI拡張なし・ぼかしなし・全クルー100%幅クリア表示（上下端のみ極薄フェザー） */}
                <div
                  className="absolute inset-x-0 top-[94px] aspect-[155/100] w-full overflow-hidden min-[540px]:top-[60px] sm:aspect-[16/9]"
                  style={portraitPhotoMask}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    quality={88}
                    draggable={false}
                    style={{ objectPosition: slide.position ?? "center center" }}
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}

          {/* 上部ヘッダー：極限まで透明感を残しつつ白文字だけをそっと読みやすくする極薄ベール */}
          <div className="absolute inset-x-0 top-0 h-[120px] bg-gradient-to-b from-black/26 via-black/10 to-transparent" />

          {/* ② 写真下端（水面）〜ボタン＆波アニメーション背面：白文字と白い波シルエットが綺麗に映える自然なグラデーション */}
          <div className="absolute inset-x-0 bottom-0 top-[248px] bg-gradient-to-b from-transparent via-black/38 via-50% to-[#161216]/62 sm:top-[335px]" />
        </div>
      )}

      {/* ===== 横長画面（PC・スマホ横）：フルブリード背景スライドレイヤー ===== */}
      {count > 0 && (
        <div
          className={cn(
            "pointer-events-none hidden absolute inset-0 overflow-hidden transition-opacity duration-300 landscape:block",
            ready ? "opacity-100" : "opacity-0",
          )}
          aria-hidden="true"
        >
          {visibleSlides.map((slide, idx) => {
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
                    quality={85}
                    draggable={false}
                    style={{ objectPosition: slide.position ?? "center center" }}
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}

          {/* 横長画面：上部ヘッダーの視認性と左側テキストをそっと守る軽やかなベール */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/48 via-black/15 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/38 via-black/14 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/40 via-black/14 to-transparent" />
        </div>
      )}

      {/* 前面コンテンツ（透かし・キャッチコピー・CTA・スマホ版4指標・PC版Wave など） */}
      {children}

      {/* 左右端の非表示クリックゾーン（矢印ボタンなしで端タップ／クリック切替） */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={isEn ? "Previous photo" : "前の写真へ"}
            className="absolute left-0 z-[15] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70 portrait:top-[92px] portrait:h-[230px] portrait:w-[24%] landscape:bottom-24 landscape:top-24 landscape:w-[15%] lg:landscape:w-[18%]"
          />
          <button
            type="button"
            onClick={goNext}
            aria-label={isEn ? "Next photo" : "次の写真へ"}
            className="absolute right-0 z-[15] cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70 portrait:top-[92px] portrait:h-[230px] portrait:w-[24%] landscape:bottom-24 landscape:top-24 landscape:w-[15%] lg:landscape:w-[18%]"
          />
        </>
      )}

      {/* さりげないスライドインジケーター（手動切替も可） */}
      {count > 1 && (
        <div
          className="absolute z-20 flex items-center gap-1.5 portrait:right-4 portrait:top-[300px] portrait:sm:right-6 portrait:sm:top-[420px] landscape:bottom-12 landscape:right-5 md:landscape:bottom-[72px] md:landscape:right-10 [@media(orientation:landscape)_and_(max-height:520px)]:bottom-8"
          role="tablist"
          aria-label={isEn ? "Switch background slide" : "背景スライドの切り替え"}
        >
          {visibleSlides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={isEn ? `Background photo ${idx + 1}` : `背景写真 ${idx + 1}（${slide.alt}）`}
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
