"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ImageSlot, NewsPhoto } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";
import SmartImage from "./SmartImage";

/** 全画面拡大ライトボックス（縦長・横長どちらの写真も切れずに閲覧可能） */
function PhotoLightbox({
  photos,
  index,
  onChangeIndex,
  onClose,
}: {
  photos: NewsPhoto[];
  index: number;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}) {
  const { isEn } = useLang();
  const touchStartX = useRef<number | null>(null);
  const total = photos.length;
  const active = photos[index];

  const prev = useCallback(() => {
    onChangeIndex((index - 1 + total) % total);
  }, [index, total, onChangeIndex]);

  const next = useCallback(() => {
    onChangeIndex((index + 1) % total);
  }, [index, total, onChangeIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (total > 1 && e.key === "ArrowLeft") prev();
      else if (total > 1 && e.key === "ArrowRight") next();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, prev, next, total]);

  if (!active || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? "Photo Lightbox" : "写真拡大表示"}
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || total <= 1) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (dx > 48) prev();
        else if (dx < -48) next();
      }}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
    >
      {/* 上部バー */}
      <div
        className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="rounded-full bg-white/15 px-3 py-1 font-display text-xs tracking-widest text-white">
          {index + 1} / {total}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? "Close" : "閉じる"}
          className="grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* 前後ボタン */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label={isEn ? "Previous photo" : "前の写真"}
            className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30 sm:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label={isEn ? "Next photo" : "次の写真"}
            className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30 sm:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* メイン画像 */}
      <div
        className="flex max-h-[82dvh] max-w-[92vw] flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={active.src}
          alt={active.caption || active.alt}
          className="max-h-[76dvh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
        />
        {active.caption && (
          <div className="mt-3 max-w-2xl text-center text-sm leading-relaxed text-white/90">
            {active.caption}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** 記事トップ用のメイン写真／複数枚ギャラリー */
export function NewsHeroGallery({
  photos,
  fallback,
}: {
  photos: NewsPhoto[];
  fallback: ImageSlot;
}) {
  const { isEn } = useLang();
  const [idx, setIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  if (photos.length === 0) {
    return (
      <SmartImage
        image={fallback}
        ratio="16/9"
        priority
        className="rounded-3xl shadow-2xl"
        sizes="(min-width: 1024px) 896px, 100vw"
      />
    );
  }

  const safeIdx = Math.min(idx, photos.length - 1);
  const current = photos[safeIdx];
  const multi = photos.length >= 2;

  const prev = () => setIdx((i) => (i - 1 + photos.length) % photos.length);
  const next = () => setIdx((i) => (i + 1) % photos.length);

  return (
    <div>
      <div
        className="group relative aspect-[16/9] overflow-hidden rounded-3xl bg-ink shadow-2xl"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || !multi) return;
          const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          touchStartX.current = null;
          if (dx > 45) prev();
          else if (dx < -45) next();
        }}
      >
        <button
          type="button"
          onClick={() => setLightboxIdx(safeIdx)}
          aria-label={isEn ? "Enlarge photo" : "写真を拡大表示"}
          className="relative block h-full w-full cursor-zoom-in"
        >
          <Image
            src={current.src}
            alt={current.caption || current.alt}
            fill
            priority
            sizes="(min-width: 1024px) 896px, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </button>

        {/* 枚数＆拡大アイコン */}
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 sm:right-4 sm:top-4">
          {multi && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 font-display text-xs tracking-wider text-white backdrop-blur-xs">
              <Camera className="h-3.5 w-3.5" aria-hidden />
              {safeIdx + 1} / {photos.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => setLightboxIdx(safeIdx)}
            aria-label={isEn ? "View fullscreen" : "全画面で見る"}
            className="pointer-events-auto grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-black/55 text-white backdrop-blur-xs transition hover:bg-enji"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* 複数枚時の前後ボタン */}
        {multi && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={isEn ? "Previous photo" : "前の写真"}
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-enji"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={isEn ? "Next photo" : "次の写真"}
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-xs transition hover:bg-enji"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* キャプション */}
      {current.caption && (
        <p className="mt-3 text-center text-sm text-nezumi-dark">{current.caption}</p>
      )}

      {/* 2枚以上ある場合のサムネイル一覧 */}
      {multi && (
        <div className="mt-4 flex justify-start gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:justify-center">
          {photos.map((photo, i) => {
            const active = i === safeIdx;
            return (
              <button
                key={`${photo.src}-${i}`}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={isEn ? `Show photo ${i + 1}` : `${i + 1}枚目の写真を表示`}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "relative h-14 w-22 shrink-0 cursor-pointer overflow-hidden rounded-xl transition sm:h-16 sm:w-28",
                  active
                    ? "opacity-100 ring-2 ring-enji ring-offset-2 ring-offset-[var(--surface-base)]"
                    : "opacity-60 hover:opacity-95",
                )}
              >
                <Image
                  src={photo.src}
                  alt={photo.caption || photo.alt}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {lightboxIdx !== null && (
        <PhotoLightbox
          photos={photos}
          index={lightboxIdx}
          onChangeIndex={setLightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
}

/** 記事本文内の「写真ブロック」（1枚なら大きく自然比率で、2枚以上ならグリッド表示） */
export function NewsInlineGallery({ photos }: { photos: NewsPhoto[] }) {
  const valid = photos.filter((p) => Boolean(p.src));
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (valid.length === 0) return null;

  return (
    <div className="my-8">
      {valid.length === 1 ? (
        <figure className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="group relative cursor-zoom-in overflow-hidden rounded-2xl shadow-md ring-1 ring-black/8"
          >
            <img
              src={valid[0].src}
              alt={valid[0].caption || valid[0].alt}
              loading="lazy"
              className="max-h-[540px] w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.01]"
            />
          </button>
          {valid[0].caption && (
            <figcaption className="mt-2.5 text-center text-xs text-nezumi-dark sm:text-sm">
              {valid[0].caption}
            </figcaption>
          )}
        </figure>
      ) : (
        <div
          className={cn(
            "grid gap-3.5",
            valid.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3",
          )}
        >
          {valid.map((photo, i) => (
            <figure key={`${photo.src}-${i}`} className="flex flex-col">
              <button
                type="button"
                onClick={() => setLightboxIdx(i)}
                className="group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-paper shadow-sm ring-1 ring-black/8"
              >
                <Image
                  src={photo.src}
                  alt={photo.caption || photo.alt}
                  fill
                  sizes={valid.length === 2 ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 33vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
              {photo.caption && (
                <figcaption className="mt-1.5 text-xs leading-snug text-nezumi-dark">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {lightboxIdx !== null && (
        <PhotoLightbox
          photos={valid}
          index={lightboxIdx}
          onChangeIndex={setLightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </div>
  );
}
