"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Archive, CalendarDays, ChevronDown, History, MapPin, RotateCcw, Star } from "lucide-react";
import type { SeasonResults } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type DecadeGroup = {
  id: string;
  label: string;
  labelEn: string;
  range: string;
  eraTag: string;
  eraTagEn: string;
  seasons: SeasonResults[];
};

function groupArchiveByDecade(archiveSeasons: SeasonResults[]): DecadeGroup[] {
  const sorted = [...archiveSeasons].sort((a, b) => b.year - a.year);
  const defs: {
    id: string;
    label: string;
    labelEn: string;
    range: string;
    eraTag: string;
    eraTagEn: string;
    match: (y: number) => boolean;
  }[] = [
    {
      id: "2020s",
      label: "2020〜21年",
      labelEn: "2020–2021",
      range: "2020–2021",
      eraTag: "コロナ禍の挑戦",
      eraTagEn: "Challenges Through the Pandemic",
      match: (y) => y >= 2020 && y <= 2021,
    },
    {
      id: "2010s",
      label: "2010年代",
      labelEn: "2010s",
      range: "2010–2019",
      eraTag: "少数精鋭・インカレ表彰台",
      eraTagEn: "Small Squad, Intercollegiate Podiums",
      match: (y) => y >= 2010 && y <= 2019,
    },
    {
      id: "2000s",
      label: "2000年代",
      labelEn: "2000s",
      range: "2000–2009",
      eraTag: "少数危機と再生",
      eraTagEn: "Small-Squad Crisis & Renewal",
      match: (y) => y >= 2000 && y <= 2009,
    },
    {
      id: "1990s",
      label: "1990年代",
      labelEn: "1990s",
      range: "1990–1999",
      eraTag: "フォア・ペアでインカレへ",
      eraTagEn: "Fours & Pairs at Intercollegiates",
      match: (y) => y >= 1990 && y <= 1999,
    },
    {
      id: "1980s",
      label: "1980年代",
      labelEn: "1980s",
      range: "1980–1989",
      eraTag: "エイト・女子部再興",
      eraTagEn: "Eights & Women's Rowing Revival",
      match: (y) => y >= 1980 && y <= 1989,
    },
    {
      id: "1970s",
      label: "1970年代",
      labelEn: "1970s",
      range: "1970–1979",
      eraTag: "OX盾参戦・女子部創設",
      eraTagEn: "Oxford Shield & Women's Squad Founded",
      match: (y) => y >= 1970 && y <= 1979,
    },
    {
      id: "1960s",
      label: "1960年代",
      labelEn: "1960s",
      range: "1960–1969",
      eraTag: "漕艇部再興・相模湖初優勝",
      eraTagEn: "Club Revival & First Lake Sagami Title",
      match: (y) => y >= 1960 && y <= 1969,
    },
    {
      id: "pre1950s",
      label: "1920〜40年代",
      labelEn: "1920s–1940s",
      range: "1925–1949",
      eraTag: "創部・戦前・隅田川時代",
      eraTagEn: "Founding & Prewar Sumida River Era",
      match: (y) => y < 1960,
    },
  ];

  return defs
    .map((d) => ({
      id: d.id,
      label: d.label,
      labelEn: d.labelEn,
      range: d.range,
      eraTag: d.eraTag,
      eraTagEn: d.eraTagEn,
      seasons: sorted.filter((s) => d.match(s.year)),
    }))
    .filter((g) => g.seasons.length > 0);
}

function seasonHasHighlight(season: SeasonResults): boolean {
  return season.competitions.some((c) => c.entries?.some((e) => e.highlight));
}

/** 年度別タブ＋過去戦績の段階的アーカイブ（横棒区切り＋影ボタン演出・選択した年代以外を畳んで真下に年選択＆結果を表示） */
export default function ResultsTabs({
  seasons,
  archiveSeasons = [],
}: {
  seasons: SeasonResults[];
  archiveSeasons?: SeasonResults[];
}) {
  const { isEn } = useLang();
  const [activeRecent, setActiveRecent] = useState(0);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [selectedDecadeId, setSelectedDecadeId] = useState<string | null>(null);
  const [selectedArchiveYear, setSelectedArchiveYear] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const archivePanelRef = useRef<HTMLDivElement | null>(null);

  const decades = useMemo(() => groupArchiveByDecade(archiveSeasons), [archiveSeasons]);

  const selectedDecade = useMemo(
    () => decades.find((d) => d.id === selectedDecadeId) ?? null,
    [decades, selectedDecadeId],
  );

  const activeArchiveSeason = useMemo(() => {
    if (selectedArchiveYear === null) return null;
    return archiveSeasons.find((s) => s.year === selectedArchiveYear) ?? null;
  }, [archiveSeasons, selectedArchiveYear]);

  // メニューから #archive で直接ジャンプされた場合は過去アーカイブを開く
  useEffect(() => {
    if (archiveSeasons.length === 0) return;
    const syncArchiveHash = () => {
      if (window.location.hash === "#archive") {
        setArchiveOpen(true);
        window.requestAnimationFrame(() => {
          archivePanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    };
    syncArchiveHash();
    window.addEventListener("hashchange", syncArchiveHash);
    return () => window.removeEventListener("hashchange", syncArchiveHash);
  }, [archiveSeasons.length]);

  const currentSeason: SeasonResults | null =
    archiveOpen && activeArchiveSeason ? activeArchiveSeason : seasons[activeRecent] ?? null;

  const isViewingArchiveYear = Boolean(archiveOpen && activeArchiveSeason);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (activeRecent + (e.key === "ArrowRight" ? 1 : -1) + seasons.length) % seasons.length;
    setArchiveOpen(false);
    setActiveRecent(next);
    tabRefs.current[next]?.focus();
  };

  const handleSelectRecent = (index: number) => {
    setActiveRecent(index);
    setArchiveOpen(false);
  };

  const handleToggleArchive = () => {
    setArchiveOpen((prev) => !prev);
  };

  /** 年代を選ぶと他の年代は消え、その年代の最新年を即選択して真下に年選択＋戦績を表示する */
  const handleSelectDecade = (decade: DecadeGroup) => {
    setSelectedDecadeId(decade.id);
    setSelectedArchiveYear(decade.seasons[0]?.year ?? null);
  };

  /** 年代一覧へ戻す */
  const handleResetDecade = () => {
    setSelectedDecadeId(null);
    setSelectedArchiveYear(null);
  };

  const earliestYear = archiveSeasons.length > 0 ? Math.min(...archiveSeasons.map((s) => s.year)) : null;
  const latestArchiveYear = archiveSeasons.length > 0 ? Math.max(...archiveSeasons.map((s) => s.year)) : null;
  const minRecentYear = seasons.length > 0 ? Math.min(...seasons.map((s) => s.year)) : null;
  const maxRecentYear = seasons.length > 0 ? Math.max(...seasons.map((s) => s.year)) : null;
  const recentRangeJa = minRecentYear && maxRecentYear ? `（${minRecentYear}〜${maxRecentYear}）` : "";
  const recentRangeJaWithNen = minRecentYear && maxRecentYear ? `（${minRecentYear}〜${maxRecentYear}年）` : "";
  const recentRangeEn = minRecentYear && maxRecentYear ? ` (${minRecentYear}–${maxRecentYear})` : "";

  return (
    <div>
      {/* ===== デフォルト年度タブ＋ 端の過去アーカイブ切替ボタン ===== */}
      <div
        role="tablist"
        aria-label={isEn ? "Season" : "年度"}
        onKeyDown={onKey}
        className="sticky top-[62px] z-20 -mx-4 flex flex-wrap items-center justify-center gap-2 bg-paper/95 px-4 py-3 backdrop-blur md:top-[84px] md:mx-0 md:rounded-full md:bg-[#fdfbf7] md:p-1.5 md:shadow-sm md:ring-1 md:ring-black/5 dark:md:bg-[#222632] dark:md:ring-white/10"
      >
        {seasons.map((s, i) => {
          const isSelected = !archiveOpen && activeRecent === i;
          return (
            <button
              key={s.year}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${s.year}`}
              aria-selected={isSelected}
              aria-controls={`panel-${s.year}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelectRecent(i)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-4 py-2 font-display text-sm tracking-wider transition-all sm:px-5 sm:py-2.5 sm:text-base md:px-6",
                isSelected
                  ? "bg-enji text-white shadow-md shadow-enji/25"
                  : "bg-white text-nezumi-dark ring-1 ring-black/5 hover:text-enji md:ring-0",
              )}
            >
              {s.year}
              {!isEn && <span className="ml-0.5 text-xs">年</span>}
            </button>
          );
        })}

        {archiveSeasons.length > 0 && (
          <>
            <span className="mx-1 hidden h-6 w-px bg-black/12 md:inline-block dark:bg-white/15" aria-hidden />
            <button
              type="button"
              onClick={handleToggleArchive}
              aria-expanded={archiveOpen}
              aria-controls="archive-selector-panel"
              className={cn(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold tracking-wide transition-all sm:px-5 sm:py-2.5 sm:text-sm",
                archiveOpen
                  ? "bg-ink text-white shadow-md ring-1 ring-ink dark:bg-enji dark:ring-enji"
                  : "border border-enji/30 bg-enji-light/70 text-enji hover:border-enji hover:bg-enji hover:text-white",
              )}
            >
              <History className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
              <span>{isEn ? "Past Archive" : "過去の戦績"}</span>
              <span className="hidden font-display text-[11px] opacity-80 sm:inline">
                {isEn ? `–${latestArchiveYear}` : `〜${latestArchiveYear}`}
              </span>
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform duration-200", archiveOpen && "rotate-180")}
                aria-hidden
              />
            </button>
          </>
        )}
      </div>

      {/* ===== 過去の戦績アーカイブ（横棒区切り＋影でボタン感を演出・選択年代以外は折りたたむ） ===== */}
      <div id="archive" ref={archivePanelRef} className="scroll-mt-36">
        {archiveOpen && decades.length > 0 && (
          <div
            id="archive-selector-panel"
            className="mt-8 animate-[fadeIn_0.3s_ease] border-t-2 border-enji/45 pt-5 dark:border-enji/60"
          >
            {/* ヘッダー */}
            <div className="flex flex-col gap-3 border-b border-black/12 pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-white/12">
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-[0.25em] text-enji">
                  <Archive className="h-3.5 w-3.5" aria-hidden />
                  HISTORICAL ARCHIVE
                </p>
                <h3 className="mt-1 font-serif text-lg font-bold text-ink sm:text-xl">
                  {isEn
                    ? `Historical Race Records (${earliestYear}–${latestArchiveYear} · ${archiveSeasons.length} Seasons)`
                    : `過去の試合実績（${earliestYear}年〜${latestArchiveYear}年・全${archiveSeasons.length}年分）`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setArchiveOpen(false)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start border-b-2 border-black/20 bg-white/75 px-3.5 py-2 text-xs font-bold text-ink shadow-[0_6px_14px_-10px_rgba(31,41,55,0.45)] transition hover:-translate-y-0.5 hover:border-enji hover:text-enji hover:shadow-[0_8px_18px_-10px_rgba(122,35,50,0.45)] sm:self-auto dark:border-white/25 dark:bg-[#222632] dark:text-[#f2ede5]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                {isEn ? `Back to Recent Seasons${recentRangeEn}` : `最新の戦績${recentRangeJa}へ戻る`}
              </button>
            </div>

            {/* STEP 1: 年代を選択（未選択時＝全年代を横棒＋影で表示／選択済＝選んだ年代のみ残し他を非表示） */}
            {!selectedDecade ? (
              <div className="mt-5">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-nezumi-dark">
                  <span className="inline-grid h-5 w-5 place-items-center bg-enji font-display text-[11px] text-white">
                    1
                  </span>
                  {isEn ? "Select an Era / Decade" : "年代を選択してください"}
                </p>

                <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  {decades.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => handleSelectDecade(d)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 border-b-2 border-black/14 bg-[#fdfbf7]/80 px-4 py-3.5 text-left shadow-[0_6px_14px_-11px_rgba(31,41,55,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:border-enji hover:bg-white hover:shadow-[0_10px_20px_-11px_rgba(122,35,50,0.45)] active:translate-y-0 dark:border-white/15 dark:bg-[#1e222d]/85 dark:shadow-[0_6px_16px_-10px_rgba(0,0,0,0.85)] dark:hover:border-enji dark:hover:bg-[#252a38]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="whitespace-nowrap font-display text-base font-bold tracking-wide text-ink group-hover:text-enji sm:text-lg">
                            {isEn ? d.labelEn : d.label}
                          </span>
                          <span className="text-[11px] font-bold text-enji/85">
                            {isEn ? `${d.seasons.length} yrs` : `${d.seasons.length}年分`}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-nezumi-dark">
                          {isEn ? d.eraTagEn : d.eraTag}
                        </p>
                      </div>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-nezumi transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-enji"
                        aria-hidden
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* 年代選択後：他の年代は消え、選んだ年代の四角タグ＋真下に「年を選択」が直結 */
              <div className="mt-5 animate-[fadeIn_0.25s_ease]">
                {/* 選択中年代の四角タグ（他の年代は非表示） */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-enji bg-enji px-4 py-3.5 text-white shadow-[0_10px_22px_-12px_rgba(122,35,50,0.65)] sm:px-5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-display text-lg font-bold tracking-wide sm:text-xl">
                      {isEn ? selectedDecade.labelEn : selectedDecade.label}
                    </span>
                    <span className="text-xs text-white/85">
                      {isEn ? selectedDecade.eraTagEn : selectedDecade.eraTag}
                    </span>
                    <span className="border-b border-white/40 pb-0.5 text-[11px] font-bold text-white/95">
                      {isEn ? `${selectedDecade.seasons.length} Seasons` : `全${selectedDecade.seasons.length}年分`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDecade}
                    className="inline-flex cursor-pointer items-center gap-1.5 border-b border-white/65 px-2 py-1 text-xs font-bold text-white transition hover:border-white hover:bg-white/12"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    {isEn ? "Choose Another Era" : "他の年代を選ぶ"}
                  </button>
                </div>

                {/* 真下に直結する STEP 2: 年を選択（横棒区切り＋影ボタン） */}
                <div className="border-b border-black/12 bg-[#fdfbf7]/75 px-3.5 py-4 shadow-[0_8px_20px_-14px_rgba(31,41,55,0.28)] sm:px-5 dark:border-white/12 dark:bg-[#1b1f2a]/85">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                    <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-ink">
                      <span className="inline-grid h-5 w-5 place-items-center bg-enji font-display text-[11px] text-white">
                        2
                      </span>
                      {isEn ? "Select a Year" : "年を選択"}
                    </p>
                    <span className="text-[11px] text-nezumi">
                      {isEn
                        ? "★ = Podium, title, or notable finish"
                        : "★＝入賞・優勝・準決勝進出などの記録あり"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-3 gap-y-2.5 border-t border-black/10 pt-3 dark:border-white/10">
                    {selectedDecade.seasons.map((s) => {
                      const isYearSelected = selectedArchiveYear === s.year;
                      const hasStar = seasonHasHighlight(s);
                      return (
                        <button
                          key={s.year}
                          type="button"
                          onClick={() => setSelectedArchiveYear(s.year)}
                          aria-pressed={isYearSelected}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 font-display text-sm font-bold tracking-wider transition-all duration-200 active:translate-y-0 sm:px-5 sm:py-2.5 sm:text-base",
                            isYearSelected
                              ? "border-b-[3px] border-enji bg-white text-enji shadow-[0_8px_18px_-8px_rgba(122,35,50,0.48)] dark:bg-[#262b38] dark:text-[#f092a3]"
                              : "border-b-2 border-black/15 bg-paper/70 text-ink shadow-[0_5px_12px_-9px_rgba(31,41,55,0.4)] hover:-translate-y-0.5 hover:border-enji hover:bg-white hover:text-enji hover:shadow-[0_8px_16px_-9px_rgba(122,35,50,0.38)] dark:border-white/18 dark:bg-[#222632]/70 dark:text-[#f2ede5] dark:hover:border-enji dark:hover:bg-[#282d3c]",
                          )}
                        >
                          <span>
                            {s.year}
                            {!isEn && <span className="ml-0.5 font-sans text-xs font-medium">年</span>}
                          </span>
                          {hasStar && (
                            <Star
                              className={cn(
                                "h-3 w-3 fill-current",
                                isYearSelected ? "text-enji dark:text-[#f092a3]" : "text-enji/70",
                              )}
                              aria-hidden
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== 選択中の年度の大会結果（年代選択直後からすぐ下に表示） ===== */}
      <div className="scroll-mt-32">
        {isViewingArchiveYear && activeArchiveSeason && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-enji/35 pb-3">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="bg-enji px-2 py-0.5 font-display text-[11px] font-bold tracking-wider text-white">
                ARCHIVE
              </span>
              <p className="font-serif text-lg font-bold text-ink sm:text-xl">
                {isEn
                  ? `${activeArchiveSeason.year} Season Results`
                  : `${activeArchiveSeason.year}年度の大会結果`}
              </p>
              <span className="text-xs text-nezumi-dark">
                {isEn
                  ? `(${activeArchiveSeason.competitions.length} ${activeArchiveSeason.competitions.length === 1 ? "regatta" : "regattas"})`
                  : `（${activeArchiveSeason.competitions.length}大会収録）`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setArchiveOpen(false)}
              className="cursor-pointer text-xs font-bold text-enji underline-offset-4 hover:underline"
            >
              {isEn ? `Back to Recent Seasons${recentRangeEn}` : `最新年度${recentRangeJaWithNen}へ戻る`}
            </button>
          </div>
        )}

        {(!archiveOpen || isViewingArchiveYear) && currentSeason && (
          <div
            key={`${isViewingArchiveYear ? "arch" : "recent"}-${currentSeason.year}`}
            role="tabpanel"
            id={`panel-${currentSeason.year}`}
            aria-labelledby={!isViewingArchiveYear ? `tab-${currentSeason.year}` : undefined}
            className={cn("grid animate-[fadeIn_0.4s_ease] gap-6", isViewingArchiveYear ? "mt-5" : "mt-8")}
          >
            {currentSeason.competitions.map((c, compIdx) => (
              <article
                key={`${currentSeason.year}-${c.name}-${compIdx}`}
                className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5"
              >
                <header className="flex flex-col gap-2 border-b border-black/5 bg-gradient-to-r from-paper to-white px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6 dark:from-[#1e222d] dark:to-[#242936]">
                  <h3 className="flex items-start gap-3 font-bold leading-snug text-ink md:text-lg">
                    <span className="mt-1.5 h-4 w-1 shrink-0 rounded-full bg-enji" aria-hidden />
                    {c.name}
                  </h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pl-4 text-xs text-nezumi md:pl-0">
                    {c.date && (
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {c.date}
                      </span>
                    )}
                    {c.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden />
                        {c.venue}
                      </span>
                    )}
                  </div>
                </header>

                {c.entries && c.entries.length > 0 && (
                  <>
                    {/* PC: テーブル */}
                    <table className="hidden w-full text-sm md:table">
                      <thead>
                        <tr className="text-left text-xs text-nezumi">
                          <th scope="col" className="w-[24%] px-6 py-3 font-medium">
                            {isEn ? "Event" : "種目"}
                          </th>
                          <th scope="col" className="px-6 py-3 font-medium">
                            {isEn ? "Crew" : "クルー"}
                          </th>
                          <th scope="col" className="w-[34%] px-6 py-3 text-right font-medium">
                            {isEn ? "Result" : "結果"}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {c.entries.map((e, i) => (
                          <tr key={i} className={cn("border-t border-black/5", e.highlight && "bg-enji-light/40")}>
                            <td className="px-6 py-3.5 align-top font-bold text-ink">{e.event}</td>
                            <td className="px-6 py-3.5 align-top text-nezumi-dark dark:text-white/95">{e.crew ?? "—"}</td>
                            <td className="px-6 py-3.5 text-right align-top">
                              <span
                                className={cn(
                                  "inline-flex items-start justify-end gap-1.5 font-bold",
                                  e.highlight ? "text-enji" : "text-ink",
                                )}
                              >
                                {e.highlight && <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-current" aria-hidden />}
                                <span>{e.result}</span>
                              </span>
                              {e.time && (
                                <span className="ml-2 inline-block font-display text-xs text-nezumi">{e.time}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {/* スマホ: カード */}
                    <ul className="divide-y divide-black/5 md:hidden">
                      {c.entries.map((e, i) => (
                        <li key={i} className={cn("px-5 py-4", e.highlight && "bg-enji-light/40")}>
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-bold">{e.event}</p>
                            <p className={cn("max-w-[58%] text-right text-sm font-bold", e.highlight ? "text-enji" : "text-ink")}>
                              {e.highlight && <Star className="mr-1 inline h-3.5 w-3.5 fill-current align-[-2px]" aria-hidden />}
                              {e.result}
                              {e.time && <span className="block font-display text-xs font-normal text-nezumi">{e.time}</span>}
                            </p>
                          </div>
                          {e.crew && <p className="mt-1.5 text-xs leading-relaxed text-nezumi-dark dark:text-white/95">{e.crew}</p>}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {c.note && <p className="border-t border-black/5 px-5 py-4 text-sm leading-relaxed text-nezumi-dark md:px-6">{c.note}</p>}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
