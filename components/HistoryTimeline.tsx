"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Award,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Expand,
  X,
} from "lucide-react";
import { ButtonLink, Container } from "@/components/ui";
import type { HistoryChapter, HistoryChapterId, HistoryItem, HistoryPhoto } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type Props = {
  chapters: HistoryChapter[];
  items: HistoryItem[];
};

type LightboxPhoto = {
  src: string;
  alt: string;
  caption?: string;
  yearText: string;
  title: string;
  archival?: boolean;
};

/** 写真のない大きな節目向けの記念プレート情報 */
const milestoneCalloutsJa: Record<number, { eyebrow: string; stat: string; note: string }> = {
  1964: {
    eyebrow: "REVIVAL",
    stat: "銀ねず復活",
    note: "全学組織「千葉大学漕艇部」第1回総会開催。ナックルフォア MC001・エイト C801 納艇。",
  },
};

const milestoneCalloutsEn: Record<number, { eyebrow: string; stat: string; note: string }> = {
  1964: {
    eyebrow: "REVIVAL",
    stat: "Silver Gray Reborn",
    note: "First general assembly of the university-wide Chiba University Rowing Club. Knuckle four MC001 and eight C801 delivered.",
  },
};

function getItemPhotos(item: HistoryItem): HistoryPhoto[] {
  if (item.images && item.images.length > 0) {
    return item.images.filter((img) => Boolean(img.src));
  }
  if (item.image?.src) {
    return [item.image];
  }
  return [];
}

export default function HistoryTimeline({ chapters, items }: Props) {
  const { isEn } = useLang();
  const [activeChapter, setActiveChapter] = useState<HistoryChapterId | "all">("all");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [majorDetailsOpen, setMajorDetailsOpen] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const milestoneCallouts = isEn ? milestoneCalloutsEn : milestoneCalloutsJa;
  const itemKey = (item: HistoryItem) => `${item.year}-${item.chapter}-${item.yearLabel ?? ""}`;

  const visibleItems = useMemo(
    () => (activeChapter === "all" ? items : items.filter((i) => i.chapter === activeChapter)),
    [activeChapter, items],
  );

  const secondaryItems = useMemo(() => visibleItems.filter((i) => !i.major), [visibleItems]);

  const allSecondaryExpanded =
    secondaryItems.length > 0 && secondaryItems.every((i) => Boolean(expandedKeys[itemKey(i)]));

  /** ライトボックス用に全写真（年代順）を収集 */
  const allPhotos: LightboxPhoto[] = useMemo(
    () =>
      items.flatMap((i) =>
        getItemPhotos(i).map((img) => ({
          src: img.src!,
          alt: img.alt,
          caption: img.caption,
          yearText: i.yearLabel ?? String(i.year),
          title: i.title,
          archival: img.archival,
        })),
      ),
    [items],
  );

  const openLightboxBySrc = useCallback(
    (src: string) => {
      const idx = allPhotos.findIndex((p) => p.src === src);
      if (idx >= 0) setLightboxIndex(idx);
    },
    [allPhotos],
  );

  const toggleItem = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleMajorDetails = (key: string) => {
    setMajorDetailsOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleAll = () => {
    if (allSecondaryExpanded) {
      setExpandedKeys({});
      setMajorDetailsOpen({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of visibleItems) {
        if (!item.major) next[itemKey(item)] = true;
      }
      setExpandedKeys((prev) => ({ ...prev, ...next }));
    }
  };

  /* メニューから章ハッシュ（#ch1〜#ch6）でジャンプされたときに全章表示へ切り替えてスクロール */
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && chapters.some((c) => c.id === hash)) {
        setActiveChapter("all");
        window.requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
        });
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [chapters]);

  /* ライトボックスのキーボード操作 & スクロールロック */
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((i) => (i === null ? null : (i + 1) % allPhotos.length));
      if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i === null ? null : (i - 1 + allPhotos.length) % allPhotos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, allPhotos.length]);

  const chapterMap = useMemo(
    () => Object.fromEntries(chapters.map((c) => [c.id, c])) as Record<HistoryChapterId, HistoryChapter>,
    [chapters],
  );

  /** 表示する章グループ */
  const groupedChapters = useMemo(() => {
    const order = activeChapter === "all" ? chapters : chapters.filter((c) => c.id === activeChapter);
    return order
      .map((ch) => ({
        chapter: ch,
        items: visibleItems.filter((item) => item.chapter === ch.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [activeChapter, chapters, visibleItems]);

  /** 年表全体を通した左右交互インデックス計算用 */
  let globalIdx = 0;

  return (
    <section className="relative overflow-hidden py-14 md:py-24">
      {/* 背景のうっすら部章透かし */}
      <Image
        src="/images/logo-mono.png"
        alt=""
        width={700}
        height={700}
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-1/2 -z-10 w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-[0.025]"
      />

      <Container className="relative max-w-5xl">
        {/* ===== 導入＆アーカイブ写真ダイジェスト ===== */}
        <div id="chronicle" className="mb-10 scroll-mt-24 rounded-3xl border border-black/5 bg-paper/90 p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 font-display text-xs tracking-[0.28em] text-enji">
                <BookOpen className="h-3.5 w-3.5" aria-hidden />
                100TH ANNIVERSARY CHRONICLE
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-nezumi-dark">
                {isEn
                  ? `Curated across ${chapters.length} eras and ${items.length} milestones. Major milestones are always open; click any other year to read its story and archival photos.`
                  : `${chapters.length}つの時代と${items.length}の節目を編纂しました。大きな節目は常時表示し、各年代の出来事や当時の写真はクリックで詳しくご覧いただけます。`}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-enji/30 bg-white px-4 py-2 text-xs font-bold text-enji shadow-xs transition hover:border-enji hover:bg-enji hover:text-white md:self-center"
            >
              {allSecondaryExpanded ? (
                <>
                  <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden />
                  {isEn ? "Show Major Milestones Only" : "主な節目のみ表示"}
                </>
              ) : (
                <>
                  <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden />
                  {isEn ? "Expand All Years" : "すべての年を開く"}
                </>
              )}
            </button>
          </div>

          {/* アーカイブ写真フィルムストリップ（クリックで拡大ビュー） */}
          <div className="mt-5 border-t border-black/5 pt-4">
            <div className="mb-2.5 flex items-center justify-between text-[11px] text-nezumi-dark">
              <span className="inline-flex items-center gap-1.5 font-bold tracking-wider text-ink/80">
                <Camera className="h-3.5 w-3.5 text-enji" aria-hidden />
                {isEn
                  ? `Archival Photo Gallery (${allPhotos.length} photos · click to enlarge)`
                  : `アーカイブ写真ギャラリー（${allPhotos.length}枚・クリックで拡大）`}
              </span>
              <span className="hidden font-display tracking-widest text-nezumi sm:inline">
                1924 → PRESENT
              </span>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
              {allPhotos.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink/10 ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:ring-enji focus-visible:outline-2 focus-visible:outline-enji sm:h-[72px] sm:w-28"
                  aria-label={isEn ? `Enlarge ${photo.yearText} ${photo.title}` : `${photo.yearText}年 ${photo.title}の写真を拡大表示`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="120px"
                    className={cn(
                      "object-cover transition duration-500 group-hover:scale-110",
                      photo.archival && "sepia-[0.1]",
                    )}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1.5 py-0.5 text-left font-display text-[11px] font-semibold tracking-wider text-white">
                    {photo.yearText}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ===== 章フィルタタブ ===== */}
        <div className="mb-12 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setActiveChapter("all")}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition",
              activeChapter === "all"
                ? "bg-enji text-white shadow-md shadow-enji/20"
                : "border border-black/10 bg-white text-nezumi-dark hover:border-enji/40 hover:text-enji",
            )}
          >
            {isEn ? `All (${items.length})` : `すべて（${items.length}）`}
          </button>
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChapter(ch.id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition",
                activeChapter === ch.id
                  ? "bg-enji text-white shadow-md shadow-enji/20"
                  : "border border-black/10 bg-white text-nezumi-dark hover:border-enji/40 hover:text-enji",
              )}
            >
              <span className="mr-1 font-display opacity-75">0{idx + 1}</span>
              {ch.title.split(/[〜—:]/)[0].trim()}
            </button>
          ))}
        </div>

        {/* ===== 章ごとのタイムライン ===== */}
        <div className="space-y-16 md:space-y-20">
          {groupedChapters.map(({ chapter, items: chapterItems }) => (
            <div key={chapter.id} id={chapter.id} className="relative scroll-mt-24">
              {/* 章ヘッダーバナー（当時の写真を背景にうっすら重ねる） */}
              <div className="relative mb-12 overflow-hidden rounded-2xl border border-enji/15 bg-paper px-6 py-6 shadow-xs md:mb-14 md:px-9 md:py-7">
                {chapter.backdropSrc && (
                  <div className="pointer-events-none absolute inset-0" aria-hidden>
                    <Image
                      src={chapter.backdropSrc}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 960px, 100vw"
                      className="object-cover object-center opacity-[0.14] grayscale contrast-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#ece4d6] via-[#ece4d6]/90 to-[#ece4d6]/45 dark:from-[#1b1e27] dark:via-[#1b1e27]/90 dark:to-[#1b1e27]/45" />
                  </div>
                )}
                <div className="relative flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-xs font-semibold tracking-[0.28em] text-enji">
                        {chapter.number}
                      </span>
                      <span className="h-px w-8 bg-enji/35" aria-hidden />
                      <span className="font-display text-xs tracking-[0.22em] text-nezumi-dark">
                        {chapter.period}
                      </span>
                    </div>
                    <h2 className="mt-2 font-serif text-xl font-bold text-ink md:text-2xl">
                      {chapter.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-nezumi-dark md:text-sm">
                      {chapter.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* 縦型年表 */}
              <ol className="relative">
                {/* 縦線 */}
                <span
                  className="absolute bottom-0 left-[19px] top-2 w-px bg-gradient-to-b from-enji via-nezumi/40 to-nezumi/15 md:left-1/2"
                  aria-hidden
                />

                {chapterItems.map((item) => {
                  const idx = globalIdx++;
                  const right = idx % 2 === 1;
                  const key = itemKey(item);
                  const yearText = item.yearLabel ?? String(item.year);

                  const itemPhotos = getItemPhotos(item);

                  /* ---------- メインの年（常時展開・堂々としたレイアウト） ---------- */
                  if (item.major) {
                    const detailsOpen = Boolean(majorDetailsOpen[key]);
                    const callout = itemPhotos.length === 0 ? milestoneCallouts[item.year] : undefined;

                    return (
                      <li
                        key={key}
                        className="relative pb-14 pl-14 last:pb-2 md:grid md:grid-cols-2 md:items-start md:gap-16 md:pl-0 md:pb-16"
                      >
                        {/* 大きな臙脂ドット */}
                        <span
                          className="absolute left-[19px] top-2 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full bg-enji shadow-lg shadow-enji/30 ring-8 ring-enji-light md:left-1/2"
                          aria-hidden
                        >
                          <span className="h-2.5 w-2.5 rounded-full bg-white" />
                        </span>

                        {/* テキスト側 */}
                        <div className={cn(right ? "md:col-start-2" : "md:col-start-1 md:text-right")}>
                          <p className="font-display text-5xl font-semibold leading-none tracking-wide text-enji md:text-7xl">
                            {yearText}
                          </p>
                          <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-ink md:text-2xl">
                            {item.title}
                          </h3>
                          <p className="mt-3 text-sm leading-loose text-nezumi-dark md:text-[15px]">
                            {item.description}
                          </p>

                          {item.details && (
                            <div className={cn("mt-3", !right && "md:flex md:flex-col md:items-end")}>
                              {detailsOpen && (
                                <p
                                  className={cn(
                                    "mb-2.5 rounded-xl border border-enji/15 bg-enji-light/55 p-4 text-left text-sm leading-loose text-ink/85",
                                  )}
                                >
                                  {item.details}
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleMajorDetails(key)}
                                aria-expanded={detailsOpen}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-enji transition hover:text-enji-dark"
                              >
                                <span>
                                  {isEn
                                    ? detailsOpen
                                      ? "Hide Details"
                                      : "Read Full Story"
                                    : detailsOpen
                                      ? "詳細を閉じる"
                                      : "当時のエピソードを読む"}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    "h-3.5 w-3.5 transition-transform duration-200",
                                    detailsOpen && "rotate-180",
                                  )}
                                  aria-hidden
                                />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* 写真（1枚または複数枚）または記念プレート側 */}
                        {itemPhotos.length > 0 ? (
                          <div
                            className={cn(
                              "mt-6 space-y-4 md:mt-1",
                              right ? "md:col-start-1 md:row-start-1" : "md:col-start-2",
                            )}
                          >
                            {itemPhotos.map((photo, pIdx) => (
                              <figure
                                key={photo.src}
                                className={cn(
                                  "group relative overflow-hidden transition",
                                  photo.archival
                                    ? "rounded-xl bg-[#faf8f4] p-2 shadow-md ring-1 ring-black/10 dark:bg-[#222632] dark:ring-white/10"
                                    : "rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-black/5",
                                )}
                              >
                                <button
                                  type="button"
                                  onClick={() => openLightboxBySrc(photo.src!)}
                                  className="relative block w-full overflow-hidden rounded-lg text-left focus-visible:outline-2 focus-visible:outline-enji"
                                  aria-label={
                                    isEn
                                      ? `Enlarge ${yearText} photo${itemPhotos.length > 1 ? ` ${pIdx + 1}` : ""}`
                                      : `${yearText}年の写真${itemPhotos.length > 1 ? ` ${pIdx + 1}` : ""}を拡大表示`
                                  }
                                >
                                  <img
                                    src={photo.src}
                                    alt={photo.alt}
                                    loading="lazy"
                                    className={cn(
                                      "block h-auto w-full transition duration-500 group-hover:scale-[1.03]",
                                      photo.archival && "sepia-[0.07] contrast-[1.03]",
                                    )}
                                  />
                                  <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white opacity-90 backdrop-blur-xs transition group-hover:bg-enji">
                                    <Expand className="h-3 w-3" aria-hidden />
                                    {isEn ? "Zoom" : "拡大"}
                                  </span>
                                </button>
                                {photo.caption && (
                                  <figcaption className="px-2 pb-1 pt-2.5 text-xs leading-relaxed text-nezumi-dark">
                                    {photo.caption}
                                  </figcaption>
                                )}
                              </figure>
                            ))}
                          </div>
                        ) : callout ? (
                          <div
                            className={cn(
                              "mt-6 md:mt-2",
                              right ? "md:col-start-1 md:row-start-1" : "md:col-start-2",
                            )}
                          >
                            <div className="relative overflow-hidden rounded-2xl border border-enji/15 bg-gradient-to-br from-[#fdfbf7] via-[#ece4d6] to-enji-light/40 p-6 shadow-sm dark:border-white/10 dark:from-[#222632] dark:via-[#1b1e27] dark:to-enji/20">
                              <span
                                className="pointer-events-none absolute -bottom-4 -right-2 select-none font-display text-7xl font-bold leading-none text-enji/[0.07]"
                                aria-hidden
                              >
                                {yearText}
                              </span>
                              <p className="inline-flex items-center gap-1.5 font-display text-xs tracking-[0.25em] text-enji">
                                <Award className="h-3.5 w-3.5" aria-hidden />
                                {callout.eyebrow}
                              </p>
                              <p className="mt-2 font-serif text-xl font-bold text-ink md:text-2xl">
                                {callout.stat}
                              </p>
                              <p className="relative mt-2.5 text-xs leading-relaxed text-nezumi-dark md:text-sm">
                                {callout.note}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </li>
                    );
                  }

                  /* ---------- サブの年（クリックで詳細＆写真が開くレイアウト） ---------- */
                  const isOpen = Boolean(expandedKeys[key]);

                  return (
                    <li
                      key={key}
                      className="relative pb-8 pl-14 last:pb-2 md:grid md:grid-cols-2 md:items-start md:gap-16 md:pl-0 md:pb-10"
                    >
                      {/* ノードドット（展開時は臙脂に変化） */}
                      <span
                        className={cn(
                          "absolute left-[19px] top-4 h-4 w-4 -translate-x-1/2 rounded-full transition-all duration-300 md:left-1/2",
                          isOpen
                            ? "scale-125 bg-enji ring-4 ring-enji/25"
                            : "bg-white ring-4 ring-nezumi/40",
                        )}
                        aria-hidden
                      />

                      {/* クリック可能なカード */}
                      <div className={cn(right ? "md:col-start-2" : "md:col-start-1")}>
                        <div
                          className={cn(
                            "rounded-2xl border transition-all duration-300",
                            isOpen
                              ? "border-enji/30 bg-white shadow-md"
                              : "border-black/8 bg-white/90 shadow-xs hover:border-enji/30 hover:bg-paper/60",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(key)}
                            aria-expanded={isOpen}
                            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    "font-display text-2xl font-semibold leading-none tracking-wide transition-colors md:text-3xl",
                                    isOpen ? "text-enji" : "text-nezumi-dark",
                                  )}
                                >
                                  {yearText}
                                </span>
                                {item.image?.src && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-enji-light px-2 py-0.5 text-[10px] font-bold text-enji">
                                    <Camera className="h-3 w-3" aria-hidden />
                                    {isEn ? "Photo" : "写真あり"}
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-ink md:text-lg">
                                {item.title}
                              </h3>
                            </div>

                            {/* 折りたたみ時に写真のミニサムネイルをさりげなく表示 */}
                            {!isOpen && item.image?.src && (
                              <span className="relative hidden h-12 w-16 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10 sm:block">
                                <Image
                                  src={item.image.src}
                                  alt=""
                                  fill
                                  sizes="64px"
                                  className="object-cover sepia-[0.1]"
                                />
                              </span>
                            )}

                            <span
                              className={cn(
                                "grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all",
                                isOpen
                                  ? "border-enji bg-enji text-white"
                                  : "border-black/10 bg-paper text-nezumi-dark",
                              )}
                              aria-hidden
                            >
                              <ChevronDown
                                className={cn(
                                  "h-4 w-4 transition-transform duration-300",
                                  isOpen && "rotate-180",
                                )}
                              />
                            </span>
                          </button>

                          {isOpen && (
                            <div className="border-t border-black/5 px-5 pb-5 pt-4">
                              <p className="text-sm leading-loose text-nezumi-dark">
                                {item.description}
                              </p>
                              {item.details && (
                                <p className="mt-3 rounded-xl bg-paper px-4 py-3 text-xs leading-loose text-ink/85 md:text-sm">
                                  {item.details}
                                </p>
                              )}
                              {/* モバイルではカード内に写真も表示 */}
                              {item.image?.src && (
                                <figure className="mt-4 overflow-hidden rounded-xl bg-[#faf8f4] p-1.5 ring-1 ring-black/10 dark:bg-[#222632] dark:ring-white/10 md:hidden">
                                  <button
                                    type="button"
                                    onClick={() => openLightboxBySrc(item.image!.src!)}
                                    className="relative block w-full overflow-hidden rounded-lg"
                                    aria-label={isEn ? `Enlarge ${yearText} photo` : `${yearText}年の写真を拡大表示`}
                                  >
                                    <img
                                      src={item.image.src}
                                      alt={item.image.alt}
                                      loading="lazy"
                                      className="block h-auto w-full sepia-[0.07]"
                                    />
                                  </button>
                                  {item.image.caption && (
                                    <figcaption className="px-1.5 pb-0.5 pt-2 text-[11px] text-nezumi-dark">
                                      {item.image.caption}
                                    </figcaption>
                                  )}
                                </figure>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* PC（md以上）で展開したとき、反対側にアーカイブ写真を同じレイアウトで表示 */}
                      {isOpen && item.image?.src && (
                        <div
                          className={cn(
                            "hidden md:block",
                            right ? "md:col-start-1 md:row-start-1" : "md:col-start-2",
                          )}
                        >
                          <figure className="group overflow-hidden rounded-xl bg-[#faf8f4] p-2 shadow-md ring-1 ring-black/10 dark:bg-[#222632] dark:ring-white/10">
                            <button
                              type="button"
                              onClick={() => openLightboxBySrc(item.image!.src!)}
                              className="relative block w-full overflow-hidden rounded-lg text-left focus-visible:outline-2 focus-visible:outline-enji"
                              aria-label={isEn ? `Enlarge ${yearText} photo` : `${yearText}年の写真を拡大表示`}
                            >
                              <img
                                src={item.image.src}
                                alt={item.image.alt}
                                loading="lazy"
                                className="block h-auto w-full sepia-[0.07] contrast-[1.03] transition duration-500 group-hover:scale-[1.03]"
                              />
                              <span className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white opacity-90 backdrop-blur-xs transition group-hover:bg-enji">
                                <Expand className="h-3 w-3" aria-hidden />
                                {isEn ? "Zoom" : "拡大"}
                              </span>
                            </button>
                            {item.image.caption && (
                              <figcaption className="px-2 pb-1 pt-2.5 text-xs leading-relaxed text-nezumi-dark">
                                {item.image.caption}
                              </figcaption>
                            )}
                          </figure>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>

        {/* ===== 未来へ（AND BEYOND） ===== */}
        <div className="relative mt-12 border-t border-enji/15 pt-14 text-center md:mt-16">
          <span
            className="mx-auto mb-5 block h-3 w-3 animate-ping rounded-full bg-enji"
            aria-hidden
          />
          <p className="font-display text-sm tracking-[0.35em] text-enji">AND BEYOND</p>
          <p className="mt-2 font-serif text-2xl font-bold text-ink md:text-3xl">
            {isEn ? "Toward the Next Century." : "次の100年へ。"}
          </p>
          <p className="mt-3 text-sm text-nezumi-dark md:text-base">
            {isEn
              ? "The next chapter of our history could be written by you."
              : "新しい歴史を刻むのは、あなたかもしれません。"}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/recruit">{isEn ? "Visit & Join Us" : "見学・入部について"}</ButtonLink>
            <ButtonLink href="/results" variant="secondary">
              {isEn ? "View Race Results" : "近年の戦績を見る"}
            </ButtonLink>
          </div>
          {activeChapter !== "all" && (
            <p className="mt-5 text-xs text-nezumi-dark">
              {isEn ? `Showing "${chapterMap[activeChapter].title}" — ` : `現在「${chapterMap[activeChapter].title}」を表示中 — `}
              <button
                type="button"
                onClick={() => setActiveChapter("all")}
                className="font-bold text-enji underline underline-offset-4"
              >
                {isEn ? "Show all eras" : "全時代を表示する"}
              </button>
            </p>
          )}
        </div>
      </Container>

      {/* ===== アーカイブ写真ライトボックスモーダル ===== */}
      {lightboxIndex !== null && allPhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? "Archival photo viewer" : "歴史写真の拡大表示"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#111317] text-white shadow-2xl ring-1 ring-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 上部バー */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
              <div className="min-w-0">
                <p className="font-display text-xs tracking-[0.28em] text-[#f5dfa8]">
                  {allPhotos[lightboxIndex].yearText} · {lightboxIndex + 1} / {allPhotos.length}
                </p>
                <p className="truncate font-serif text-sm font-bold sm:text-base">
                  {allPhotos[lightboxIndex].title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={isEn ? "Close" : "閉じる"}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-enji"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 写真エリア */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black p-3 sm:p-6">
              <img
                src={allPhotos[lightboxIndex].src}
                alt={allPhotos[lightboxIndex].alt}
                className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-xl"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((i) => (i === null ? 0 : (i - 1 + allPhotos.length) % allPhotos.length))
                }
                aria-label={isEn ? "Previous photo" : "前の写真"}
                className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 transition hover:bg-enji"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((i) => (i === null ? 0 : (i + 1) % allPhotos.length))
                }
                aria-label={isEn ? "Next photo" : "次の写真"}
                className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 transition hover:bg-enji"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* キャプション */}
            {allPhotos[lightboxIndex].caption && (
              <div className="border-t border-white/10 px-5 py-3.5 text-center text-xs leading-relaxed text-white/85 sm:text-sm">
                {allPhotos[lightboxIndex].caption}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
