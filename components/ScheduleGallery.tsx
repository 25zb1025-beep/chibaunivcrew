"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Images,
  Pause,
  Play,
  Snowflake,
  Sparkles,
  Tent,
  Trophy,
  UserPlus,
  X,
} from "lucide-react";
import type { ScheduleItem } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type KindKey = ScheduleItem["kind"];
type Filter = "all" | KindKey;

const kindMeta: Record<KindKey, { label: string; labelEn: string; Icon: typeof Trophy; cls: string }> = {
  race: { label: "大会", labelEn: "Races", Icon: Trophy, cls: "bg-enji text-white" },
  event: { label: "イベント", labelEn: "Events", Icon: Sparkles, cls: "bg-[#c9a961] text-ink" },
  camp: { label: "合宿", labelEn: "Camps", Icon: Tent, cls: "bg-nezumi-dark text-white" },
  recruit: { label: "新歓", labelEn: "Recruit", Icon: UserPlus, cls: "bg-enji-light text-enji" },
  off: { label: "オフ", labelEn: "Off-season", Icon: Snowflake, cls: "bg-paper text-nezumi-dark ring-1 ring-black/10" },
};

const filterOrder: Filter[] = ["all", "race", "camp", "event", "recruit", "off"];
const SLIDE_INTERVAL_MS = 4500;

/**
 * 年間スケジュール（各イベントをクリックすると、写真をメインに文字を重ねたフェードスライドショーが開きます）
 */
export default function ScheduleGallery({ items }: { items: ScheduleItem[] }) {
  const { isEn } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [timerReset, setTimerReset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const visibleItems = filter === "all" ? items : items.filter((s) => s.kind === filter);
  const selectedEvent = selectedIndex !== null ? items[selectedIndex] : null;
  const photos = selectedEvent?.photos ?? [];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const openEvent = (item: ScheduleItem) => {
    const idx = items.indexOf(item);
    setSelectedIndex(idx >= 0 ? idx : 0);
    setPhotoIndex(0);
    setIsPlaying(true);
    setTimerReset((k) => k + 1);
  };

  const closeModal = useCallback(() => {
    setSelectedIndex(null);
    setPhotoIndex(0);
  }, []);

  const nextPhoto = useCallback(() => {
    setPhotoIndex((prev) => (photos.length > 0 ? (prev + 1) % photos.length : 0));
    setTimerReset((k) => k + 1);
  }, [photos.length]);

  const prevPhoto = useCallback(() => {
    setPhotoIndex((prev) => (photos.length > 0 ? (prev - 1 + photos.length) % photos.length : 0));
    setTimerReset((k) => k + 1);
  }, [photos.length]);

  const jumpToPhoto = (idx: number) => {
    setPhotoIndex(idx);
    setTimerReset((k) => k + 1);
  };

  const goEvent = useCallback(
    (delta: number) => {
      setSelectedIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + items.length) % items.length;
      });
      setPhotoIndex(0);
      setTimerReset((k) => k + 1);
    },
    [items.length],
  );

  // 自動フェードスライドショー（手動操作時はタイマーをリセット）
  useEffect(() => {
    if (!selectedEvent || !isPlaying || reducedMotion || photos.length <= 1) return;
    const id = window.setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [selectedEvent, isPlaying, reducedMotion, photos.length, timerReset]);

  // キーボード操作と背面スクロール抑制
  useEffect(() => {
    if (!selectedEvent) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowRight") nextPhoto();
      else if (e.key === "ArrowLeft") prevPhoto();
      else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedEvent, closeModal, nextPhoto, prevPhoto]);

  const prevEventItem =
    selectedIndex !== null ? items[(selectedIndex - 1 + items.length) % items.length] : null;
  const nextEventItem =
    selectedIndex !== null ? items[(selectedIndex + 1) % items.length] : null;

  return (
    <>
      {/* フィルタバー */}
      <div
        className="mt-8 flex flex-wrap items-center gap-2"
        role="group"
        aria-label={isEn ? "Filter by event category" : "行事カテゴリで絞り込み"}
      >
        {filterOrder.map((key) => {
          const active = filter === key;
          if (key === "all") {
            return (
              <button
                key="all"
                type="button"
                onClick={() => setFilter("all")}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all",
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji",
                )}
              >
                {isEn ? "All" : "すべて"}
                <span className={cn("rounded-full px-1.5 text-[10px]", active ? "bg-white/20" : "bg-paper")}>
                  {items.length}
                </span>
              </button>
            );
          }
          const m = kindMeta[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                active
                  ? cn(m.cls, "shadow-sm ring-2 ring-enji/30")
                  : "bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji",
              )}
            >
              <m.Icon className="h-3.5 w-3.5" aria-hidden />
              {isEn ? m.labelEn : m.label}
            </button>
          );
        })}
      </div>

      {/* イベントカード一覧 */}
      <ol key={filter} className="relative mt-8 grid animate-[fadeIn_0.35s_ease] gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((s) => {
          const m = kindMeta[s.kind];
          const eventPhotos = s.photos ?? [];
          const cover = eventPhotos[0];

          return (
            <li key={`${s.month}-${s.title}`}>
              <button
                type="button"
                onClick={() => openEvent(s)}
                aria-label={
                  isEn
                    ? `View photos and details for ${s.month} ${s.title} (${eventPhotos.length} photos)`
                    : `${s.month} ${s.title} の写真と詳細（写真${eventPhotos.length}枚）を見る`
                }
                className={cn(
                  "group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl text-left transition-all duration-300 hover:-translate-y-1",
                  s.featured
                    ? "bg-enji text-white shadow-xl shadow-enji/20 ring-1 ring-enji"
                    : "bg-white shadow-[0_2px_18px_rgba(31,41,55,0.06)] ring-1 ring-black/5 hover:shadow-[0_14px_36px_rgba(31,41,55,0.12)]",
                )}
              >
                {cover && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/10">
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent"
                      aria-hidden
                    />
                    <span className="absolute left-3.5 top-3 rounded-full bg-black/55 px-3 py-1 font-display text-sm font-semibold tracking-wider text-white backdrop-blur-sm">
                      {s.month}
                    </span>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm backdrop-blur-sm transition-colors group-hover:bg-enji group-hover:text-white">
                      <Camera className="h-3.5 w-3.5" aria-hidden />
                      {isEn ? `${eventPhotos.length} photos` : `${eventPhotos.length}枚`}
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        s.featured ? "bg-white/20 text-white" : m.cls,
                      )}
                    >
                      <m.Icon className="h-3 w-3" aria-hidden />
                      {s.featured ? (isEn ? "Main Goal" : "最大の目標") : isEn ? m.labelEn : m.label}
                    </span>
                    {!cover && (
                      <span className={cn("font-display text-base font-semibold", s.featured ? "text-white" : "text-enji")}>
                        {s.month}
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-base font-bold leading-snug">{s.title}</p>
                  <p className={cn("mt-1.5 text-sm leading-relaxed", s.featured ? "text-white/85" : "text-nezumi-dark")}>
                    {s.description}
                  </p>

                  <span
                    className={cn(
                      "mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold",
                      s.featured ? "text-white/95" : "text-enji",
                    )}
                  >
                    <Images className="h-3.5 w-3.5" aria-hidden />
                    <span className="border-b border-current/30 pb-0.5 transition-colors group-hover:border-current">
                      {isEn ? "Photos & Details" : "写真と詳細を見る"}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {/* フルブリード写真メイン＋フェードスライドショー＆オーバーレイ説明モーダル */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-2.5 backdrop-blur-md animate-[fadeIn_0.22s_ease] sm:p-5 lg:p-8"
          onClick={closeModal}
        >
          <div
            className="relative flex h-[90svh] max-h-[820px] w-full max-w-5xl flex-col justify-between overflow-hidden rounded-3xl bg-[#0e131d] text-white shadow-2xl ring-1 ring-white/20"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(diff) > 45) {
                if (diff < 0) nextPhoto();
                else prevPhoto();
              }
            }}
          >
            {/* フルブリード・クロスフェード写真レイヤー */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {photos.map((photo, idx) => {
                const isCurrent = idx === photoIndex;
                return (
                  <div
                    key={photo.src}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-[1100ms] ease-in-out will-change-[opacity]",
                      isCurrent ? "opacity-100" : "opacity-0",
                    )}
                  >
                    {photo.portrait ? (
                      <>
                        {/* 縦写真：背景をぼかして埋めつつ本体を中央にくっきり表示 */}
                        <Image
                          src={photo.src}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 1024px, 100vw"
                          className="scale-110 object-cover opacity-50 blur-2xl"
                        />
                        <div className="absolute inset-0 pb-36 pt-12 sm:pb-44 sm:pt-14">
                          <div className="relative h-full w-full">
                            <Image
                              src={photo.src}
                              alt={photo.alt}
                              fill
                              priority={idx === 0}
                              sizes="(min-width: 1024px) 1024px, 100vw"
                              className="object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* 縦長画面（スマホ縦）：横写真の左右が切れないようぼかし背景＋全体表示 */}
                        <div className="hidden absolute inset-0 portrait:block">
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="100vw"
                            className="scale-110 object-cover opacity-45 blur-2xl"
                          />
                          <div className="absolute inset-0 px-2 pb-48 pt-14">
                            <div className="relative h-full w-full">
                              <Image
                                src={photo.src}
                                alt={photo.alt}
                                fill
                                priority={idx === 0}
                                sizes="100vw"
                                quality={85}
                                className="object-contain drop-shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 横長画面（PC・スマホ横）：画面いっぱいに鮮やかに表示＋緩やかな拡大アニメーション */}
                        <div
                          className={cn(
                            "relative hidden h-full w-full will-change-transform landscape:block",
                            !reducedMotion && "transition-transform duration-[5500ms] ease-out",
                            isCurrent && !reducedMotion ? "scale-[1.05]" : "scale-100",
                          )}
                        >
                          <Image
                            src={photo.src}
                            alt={photo.alt}
                            fill
                            priority={idx === 0}
                            sizes="(min-width: 1024px) 1024px, 100vw"
                            quality={85}
                            className="object-cover"
                          />
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* 写真の鮮やかさを保ちつつ、上部ボタンと下部テキストだけを読みやすくするグラデーション */}
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" aria-hidden />
              <div
                className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/92 via-black/55 via-55% to-transparent sm:h-[54%]"
                aria-hidden
              />
            </div>

            {/* 上部オーバーレイバー（枚数・自動再生切替・閉じる） */}
            <div className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
              <div className="flex items-center gap-2">
                {photos.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 font-display text-xs tracking-widest text-white ring-1 ring-white/20 backdrop-blur-md">
                    <Camera className="h-3.5 w-3.5" aria-hidden />
                    {photoIndex + 1} / {photos.length}
                  </span>
                )}
                {photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={
                      isEn
                        ? isPlaying
                          ? "Pause slideshow"
                          : "Play slideshow"
                        : isPlaying
                          ? "スライドショーを一時停止"
                          : "スライドショーを再生"
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white/95 ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-enji"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
                    <span className="hidden sm:inline">
                      {isEn ? (isPlaying ? "Auto-playing" : "Paused") : isPlaying ? "自動再生中" : "一時停止"}
                    </span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label={isEn ? "Close gallery" : "ギャラリーを閉じる"}
                className="grid h-10 w-10 place-items-center rounded-full bg-black/50 text-white ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-enji"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 左右の手動切替ボタン（写真の中央やや上に配置して文字と被らない） */}
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevPhoto}
                  aria-label={isEn ? "Previous photo" : "前の写真"}
                  className="absolute left-3 top-[40%] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:scale-105 hover:bg-enji sm:left-5 sm:h-12 sm:w-12"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label={isEn ? "Next photo" : "次の写真"}
                  className="absolute right-3 top-[40%] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur-md transition-all hover:scale-105 hover:bg-enji sm:right-5 sm:h-12 sm:w-12"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* 下部オーバーレイ：イベント名・詳しい説明・サムネイル・前後行事 */}
            <div className="relative z-20 px-4 pb-4 pt-6 sm:px-8 sm:pb-6">
              {/* バッジ */}
              {(() => {
                const m = kindMeta[selectedEvent.kind];
                return (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-enji px-3 py-0.5 font-display text-xs font-semibold tracking-wider text-white shadow">
                      {selectedEvent.month}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow",
                        selectedEvent.featured ? "bg-white/20 text-white backdrop-blur" : m.cls,
                      )}
                    >
                      <m.Icon className="h-3 w-3" aria-hidden />
                      {selectedEvent.featured ? (isEn ? "Season Highlight" : "年間最大の目標") : isEn ? m.labelEn : m.label}
                    </span>
                  </div>
                );
              })()}

              {/* タイトル */}
              <h3
                id="schedule-modal-title"
                className="mt-2.5 font-serif text-xl font-bold leading-snug text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.75)] sm:text-3xl"
              >
                {selectedEvent.title}
              </h3>

              {/* 臙脂×ゴールドのライン */}
              <div className="mt-2.5 flex items-center gap-2" aria-hidden>
                <span className="h-[2px] w-16 bg-gradient-to-r from-[#d43c57] to-gold" />
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                <span className="h-px w-20 bg-white/30" />
              </div>

              {/* 詳しい説明文 */}
              <div
                className={cn(
                  "mt-3 max-h-[24svh] overflow-y-auto pr-1",
                  selectedEvent.details.length > 1 ? "grid gap-3 sm:grid-cols-2 sm:gap-5" : "max-w-3xl",
                )}
              >
                {selectedEvent.details.map((section, idx) => (
                  <div key={idx}>
                    {section.heading && (
                      <h4 className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#f0d89a] sm:text-sm">
                        <span className="h-3 w-1 rounded-full bg-gold" aria-hidden />
                        {section.heading}
                      </h4>
                    )}
                    <p className="text-xs leading-[1.8] text-white/95 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)] sm:text-sm sm:leading-[1.85]">
                      {section.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* サムネイル選択バー ＋ 前の行事／次の行事 */}
              <div className="mt-4 flex flex-col gap-3 border-t border-white/15 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                {photos.length > 1 && (
                  <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-0.5">
                    {photos.map((p, idx) => {
                      const isCurrent = idx === photoIndex;
                      return (
                        <button
                          key={p.src}
                          type="button"
                          onClick={() => jumpToPhoto(idx)}
                          aria-label={isEn ? `Show photo ${idx + 1}` : `写真 ${idx + 1} を表示`}
                          aria-current={isCurrent ? "true" : undefined}
                          className={cn(
                            "relative h-10 w-14 shrink-0 overflow-hidden rounded-md transition-all sm:h-11 sm:w-16",
                            isCurrent
                              ? "opacity-100 ring-2 ring-white ring-offset-1 ring-offset-black/80"
                              : "opacity-45 hover:opacity-90",
                          )}
                        >
                          <Image src={p.src} alt="" fill sizes="64px" className="object-cover" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {prevEventItem && nextEventItem && (
                  <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => goEvent(-1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-enji"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                      <span className="max-w-[96px] truncate">{prevEventItem.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goEvent(1)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-enji"
                    >
                      <span className="max-w-[96px] truncate">{nextEventItem.title}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
