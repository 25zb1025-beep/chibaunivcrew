"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from "lucide-react";
import type { HeroSlide } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

const SPEED_SECONDS: Record<"slow" | "normal" | "fast", number> = {
  slow: 54,
  normal: 36,
  fast: 22,
};

/**
 * 部紹介（CLUB PROFILE上部）用の横流れフォトスライド。
 * - 複数枚の活動・レース写真が途切れなく滑らかに横へ流れます。
 * - ホバー／タップで一時停止でき、写真をクリックすると拡大ライトボックスで確認できます。
 */
export default function IntroPhotoStrip({
  photos,
  speed = "normal",
  className,
}: {
  photos: HeroSlide[];
  speed?: "slow" | "normal" | "fast";
  className?: string;
}) {
  const { isEn } = useLang();
  const [paused, setPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const validPhotos = photos.filter((p) => Boolean(p.src));

  useEffect(() => {
    if (lightboxIdx === null || validPhotos.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % validPhotos.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? null : (i - 1 + validPhotos.length) % validPhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, validPhotos.length]);

  if (validPhotos.length === 0) return null;

  const durationSec = Math.max(
    14,
    Math.round((SPEED_SECONDS[speed] * validPhotos.length) / 8),
  );

  const renderCard = (photo: HeroSlide, idx: number, keyPrefix: string) => (
    <button
      key={`${keyPrefix}-${photo.src}-${idx}`}
      type="button"
      onClick={() => setLightboxIdx(idx)}
      aria-label={isEn ? `Enlarge photo: ${photo.alt}` : `写真を拡大表示：${photo.alt}`}
      className="group/card relative aspect-[4/3] w-[210px] shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-paper shadow-[0_6px_20px_-8px_rgba(31,41,55,0.22)] ring-1 ring-black/8 transition-transform duration-500 hover:-translate-y-0.5 hover:ring-enji/45 focus-visible:outline-2 focus-visible:outline-enji sm:w-[248px] md:w-[268px]"
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(min-width: 768px) 268px, 220px"
        style={{ objectPosition: photo.position ?? "center center" }}
        className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover/card:opacity-100"
      >
        <Expand className="h-3.5 w-3.5" />
      </span>
    </button>
  );

  return (
    <div className={cn("mt-9", className)}>
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px] text-nezumi">
        <span className="font-display tracking-[0.22em] text-enji">CLUB GALLERY</span>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-nezumi-dark transition hover:border-enji hover:text-enji dark:border-white/15 dark:bg-white/10"
        >
          {paused ? (
            <>
              <Play className="h-3 w-3" aria-hidden />
              {isEn ? "Resume" : "再生"}
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden />
              {isEn ? "Pause" : "一時停止"}
            </>
          )}
        </button>
      </div>

      {/* 無限横スクロール・フィルムストリップ（左右端をふんわりフェード） */}
      <div
        className="group/strip relative overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent_0%,black_4%,black_96%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_4%,black_96%,transparent_100%)]"
      >
        <div
          className={cn(
            "intro-photo-track flex w-max gap-3.5 sm:gap-4",
            paused && "intro-photo-paused",
          )}
          style={{ ["--intro-strip-duration" as string]: `${durationSec}s` }}
        >
          <div className="flex shrink-0 gap-3.5 sm:gap-4">
            {validPhotos.map((p, i) => renderCard(p, i, "a"))}
          </div>
          <div className="flex shrink-0 gap-3.5 sm:gap-4" aria-hidden="true">
            {validPhotos.map((p, i) => renderCard(p, i, "b"))}
          </div>
        </div>
      </div>

      {/* 拡大ライトボックス */}
      {lightboxIdx !== null && validPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Club photo viewer" : "部活動写真の拡大表示"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#111317] text-white shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
              <p className="font-display text-xs tracking-[0.26em] text-[#f5dfa8]">
                GALLERY · {lightboxIdx + 1} / {validPhotos.length}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={isEn ? "Close" : "閉じる"}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition hover:bg-enji"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black p-3 sm:p-6">
              <img
                src={validPhotos[lightboxIdx].src}
                alt={validPhotos[lightboxIdx].alt}
                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
              />
              {validPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) =>
                        i === null ? 0 : (i - 1 + validPhotos.length) % validPhotos.length,
                      )
                    }
                    aria-label={isEn ? "Previous photo" : "前の写真"}
                    className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 transition hover:bg-enji"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((i) => (i === null ? 0 : (i + 1) % validPhotos.length))
                    }
                    aria-label={isEn ? "Next photo" : "次の写真"}
                    className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 transition hover:bg-enji"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {validPhotos[lightboxIdx].alt && (
              <div className="border-t border-white/10 px-5 py-3 text-center text-xs text-white/85 sm:text-sm">
                {validPhotos[lightboxIdx].alt}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
