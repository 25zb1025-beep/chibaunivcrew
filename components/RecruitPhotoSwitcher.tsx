"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RecruitPhoto } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";
import SmartImage from "./SmartImage";

/**
 * 新歓用3枚の写真（新歓交流 → ボート体験 → エルゴ体験）を
 * 閲覧者が自由に切り替えられるインタラクティブビューアー
 */
export default function RecruitPhotoSwitcher({ photos }: { photos: RecruitPhoto[] }) {
  const { isEn } = useLang();
  const [active, setActive] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (photos.length === 0) return null;

  const current = photos[active];
  const prev = () => setActive((i) => (i - 1 + photos.length) % photos.length);
  const next = () => setActive((i) => (i + 1) % photos.length);

  return (
    <div>
      {/* メイン写真エリア */}
      <div
        className="relative overflow-hidden rounded-3xl bg-paper shadow-[0_12px_36px_rgba(31,41,55,0.1)] ring-1 ring-black/5"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(diff) > 40) {
            if (diff < 0) next();
            else prev();
          }
        }}
      >
        <div className="relative aspect-video w-full">
          {photos.map((item, idx) => (
            <div
              key={item.id}
              aria-hidden={idx !== active}
              className={cn(
                "absolute inset-0 transition-opacity duration-500 ease-in-out",
                idx === active ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <SmartImage
                image={item.image}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          ))}
        </div>

        {/* 左上インジケーター */}
        <span className="absolute left-3.5 top-3.5 z-10 rounded-full bg-ink/75 px-3 py-1 font-display text-xs tracking-widest text-white backdrop-blur-sm">
          0{active + 1} / 0{photos.length}
        </span>

        {/* 左右切替ボタン */}
        <button
          type="button"
          onClick={prev}
          aria-label={isEn ? "Previous photo" : "前の写真を見る"}
          className="absolute left-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-ink shadow-md ring-1 ring-black/10 backdrop-blur-sm transition-all hover:bg-enji hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label={isEn ? "Next photo" : "次の写真を見る"}
          className="absolute right-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-ink shadow-md ring-1 ring-black/10 backdrop-blur-sm transition-all hover:bg-enji hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* 下部キャプション */}
        <div className="border-t border-black/5 bg-white px-5 py-4">
          <p className="text-sm font-bold text-enji">{current.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-nezumi-dark sm:text-sm">{current.caption}</p>
        </div>
      </div>

      {/* 3枚の切り替えタブ（新歓交流 → ボート体験 → エルゴ体験） */}
      <div
        className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3"
        role="tablist"
        aria-label={isEn ? "Switch recruitment photos" : "新歓写真を切り替える"}
      >
        {photos.map((item, idx) => {
          const isSelected = idx === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(idx)}
              className={cn(
                "group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-left transition-all",
                isSelected
                  ? "shadow-md ring-2 ring-enji"
                  : "opacity-75 ring-1 ring-black/10 hover:opacity-100 hover:ring-enji/40",
              )}
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <SmartImage image={item.image} fill compact sizes="200px" />
                <span
                  className={cn(
                    "absolute left-2 top-2 rounded-full px-2 py-0.5 font-display text-[10px] font-semibold",
                    isSelected ? "bg-enji text-white" : "bg-black/55 text-white",
                  )}
                >
                  0{idx + 1}
                </span>
              </div>
              <span
                className={cn(
                  "block truncate px-2.5 py-2 text-[11px] font-bold sm:px-3 sm:text-xs",
                  isSelected ? "text-enji" : "text-ink",
                )}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
