"use client";

import { CalendarDays, MapPin, Star } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ResultsTabs from "@/components/ResultsTabs";
import { RecruitCta } from "@/components/Blocks";
import { Container, SectionHeading } from "@/components/ui";
import { seasonResults as canonicalSeasons, type Competition, type SeasonResults } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedArchiveResults, useLocalizedSiteData } from "@/lib/localized-data";
import { cn } from "@/lib/utils";

/** 大会日付文字列（例: "10/23〜10/25", "11月22日"）から比較用の月日スコアを算出 */
function parseMonthDayScore(dateStr?: string): number {
  if (!dateStr) return -1;
  const match = dateStr.match(/(\d{1,2})\s*[/月]\s*(\d{1,2})?/);
  if (!match) return -1;
  const month = Number(match[1]);
  const day = match[2] ? Number(match[2]) : 1;
  if (!Number.isFinite(month)) return -1;
  return month * 100 + (Number.isFinite(day) ? day : 1);
}

/** 基準データから最新レース結果の (year, compIndex) を特定し、現在言語のデータから取得 */
function getLatestRaceResult(
  canonical: SeasonResults[],
  localized: SeasonResults[],
): { year: number; competition: Competition } | null {
  const sortedCanonical = [...canonical].sort((a, b) => b.year - a.year);
  for (const season of sortedCanonical) {
    if (!season.competitions || season.competitions.length === 0) continue;
    const withEntries = season.competitions
      .map((c, idx) => ({ c, idx, score: parseMonthDayScore(c.date) }))
      .filter((x) => x.c.entries && x.c.entries.length > 0);
    const pool =
      withEntries.length > 0
        ? withEntries
        : season.competitions.map((c, idx) => ({ c, idx, score: parseMonthDayScore(c.date) }));
    pool.sort((a, b) => (b.score !== a.score ? b.score - a.score : b.idx - a.idx));
    const pickedIdx = pool[0].idx;
    const locSeason = localized.find((s) => s.year === season.year);
    const locComp = locSeason?.competitions[pickedIdx] ?? pool[0].c;
    return { year: season.year, competition: locComp };
  }
  return null;
}

export default function ResultsPageClient() {
  const { isEn } = useLang();
  const { seasonResults, layout } = useLocalizedSiteData();
  const pageHeroes = resolveLayoutConfig(layout, isEn).pageHeroes;
  const archiveResults = useLocalizedArchiveResults();
  const latest = getLatestRaceResult(canonicalSeasons, seasonResults);

  const formatLatestDate = (year: number, dateStr: string) => {
    if (!isEn) return `${year}年 ${dateStr}`;
    return dateStr.includes(String(year)) ? dateStr : `${dateStr}, ${year}`;
  };

  return (
    <>
      <PageHero
        en="RESULTS"
        ja={isEn ? "Race Results" : "戦績"}
        lead={
          isEn
            ? "From our latest regatta results to over a century of historical race records."
            : "最新のレース結果から、100年余の歴代大会記録まで掲載しています。"
        }
        crumbs={[{ label: isEn ? "Results" : "戦績" }]}
        bgImage={pageHeroes.results}
      />

      {/* ===== 1. 最新のレース結果 ===== */}
      {latest && (
        <section id="latest-result" className="scroll-mt-20 py-16 md:py-20">
          <Container className="max-w-5xl">
            <Reveal>
              <SectionHeading
                en="LATEST RESULT"
                ja={isEn ? "Latest Race Result" : "最新のレース結果"}
              />
            </Reveal>

            <Reveal delay={80} className="mt-8">
              <article className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(31,41,55,0.08)] ring-1 ring-enji/20">
                <header className="flex flex-col gap-2.5 border-b border-black/5 bg-gradient-to-r from-enji-light/65 via-paper/70 to-white px-5 py-5 md:flex-row md:items-center md:justify-between md:px-7 dark:from-enji/25 dark:via-[#1e222d] dark:to-[#242936]">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-sm bg-enji px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.2em] text-white">
                        LATEST
                      </span>
                      <span className="font-display text-sm font-bold tracking-wider text-enji">
                        {isEn ? `${latest.year} Season` : `${latest.year}年シーズン`}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold leading-snug text-ink md:text-xl">
                      {latest.competition.name}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-nezumi-dark md:justify-end">
                    {latest.competition.date && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-enji" aria-hidden />
                        {formatLatestDate(latest.year, latest.competition.date)}
                      </span>
                    )}
                    {latest.competition.venue && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-enji" aria-hidden />
                        {latest.competition.venue}
                      </span>
                    )}
                  </div>
                </header>

                {latest.competition.entries && latest.competition.entries.length > 0 && (
                  <>
                    <table className="hidden w-full text-sm md:table">
                      <thead>
                        <tr className="text-left text-xs text-nezumi">
                          <th scope="col" className="w-[24%] px-7 py-3 font-medium">
                            {isEn ? "Event" : "種目"}
                          </th>
                          <th scope="col" className="px-7 py-3 font-medium">
                            {isEn ? "Crew" : "クルー"}
                          </th>
                          <th scope="col" className="w-[34%] px-7 py-3 text-right font-medium">
                            {isEn ? "Result" : "結果"}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {latest.competition.entries.map((e, i) => (
                          <tr key={i} className={cn("border-t border-black/5", e.highlight && "bg-enji-light/40")}>
                            <td className="px-7 py-4 align-top font-bold text-ink">{e.event}</td>
                            <td className="px-7 py-4 align-top text-nezumi-dark dark:text-white/95">{e.crew ?? "—"}</td>
                            <td className="px-7 py-4 text-right align-top">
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

                    <ul className="divide-y divide-black/5 md:hidden">
                      {latest.competition.entries.map((e, i) => (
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

                {latest.competition.note && (
                  <p className="border-t border-black/5 px-5 py-4 text-sm leading-relaxed text-nezumi-dark md:px-7">
                    {latest.competition.note}
                  </p>
                )}
              </article>
            </Reveal>
          </Container>
        </section>
      )}

      {/* ===== 2. 年度別 大会結果（＋ 過去アーカイブ） ===== */}
      <section id="results-list" className="scroll-mt-20 bg-paper py-16 md:py-24">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading
              en="RACE RESULTS"
              ja={isEn ? "Season Results" : "年度別 大会結果"}
              lead={
                isEn
                  ? "★ indicates podium finishes and standout performances."
                  : "★印は特に好成績を収めたレースです。"
              }
            />
          </Reveal>
          <div className="mt-10">
            <ResultsTabs seasons={seasonResults} archiveSeasons={archiveResults} />
          </div>
        </Container>
      </section>

      <RecruitCta />
    </>
  );
}
