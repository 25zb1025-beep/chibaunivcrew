"use client";

import { useMemo } from "react";
import rawArchiveResultsEn from "@/content/archive-results-en.json";
import rawArchiveResultsJa from "@/content/archive-results.json";
import rawSiteDataEn from "@/content/site-data-en.json";
import rawSiteDataJa from "@/content/site-data.json";
import { useLang } from "@/components/LanguageProvider";
import {
  findCaptainMemberIndex,
  heroRowingPool,
  resolveCaptainName,
  type Competition,
  type HeroSlide,
  type HistoryItem,
  type Member,
  type NewsArticle,
  type ResultEntry,
  type SeasonResults,
  type SiteData,
} from "@/lib/data";
import { getMemberRaceResults, type MemberRaceRecord } from "@/lib/member-results";

const siteDataJa = rawSiteDataJa as unknown as SiteData;
const siteDataEn = rawSiteDataEn as unknown as SiteData;
const archiveJa = rawArchiveResultsJa as unknown as SeasonResults[];
const archiveEn = rawArchiveResultsEn as unknown as SeasonResults[];

/** 管理者(/admin)が今後新しく日本語で追加した標準項目も英語モードで自動翻訳フォールバックする辞書 */
const rowingReplacements: [RegExp, string][] = [
  [/全日本大学ローイング選手権大会|全日本大学選手権|インカレ/g, "All-Japan Intercollegiate Championships"],
  [/全日本ローイング選手権大会|全日本選手権/g, "All-Japan Rowing Championships"],
  [/全日本新人選手権|全日本新人/g, "All-Japan Freshman Championships"],
  [/東日本選手権/g, "East Japan Championships"],
  [/東日本新人/g, "East Japan Freshman Regatta"],
  [/東日本夏季競漕大会/g, "East Japan Summer Regatta"],
  [/お花見レガッタ/g, "Ohanami Regatta"],
  [/理工系レガッタ/g, "Science & Engineering Regatta"],
  [/戸田ロング/g, "Toda Long Distance"],
  [/戸田レガッタ/g, "Toda Regatta"],
  [/市川市民レガッタ|市川カップ/g, "Ichikawa Cup Regatta"],
  [/戸田ボートコース/g, "Toda Rowing Course"],
  [/海の森水上競技場/g, "Sea Forest Waterway"],
  [/江戸川/g, "Edogawa River"],
  [/男子シングルスカル/g, "Men's Single Sculls (M1x)"],
  [/女子シングルスカル/g, "Women's Single Sculls (W1x)"],
  [/男子ダブルスカル/g, "Men's Double Sculls (M2x)"],
  [/女子ダブルスカル/g, "Women's Double Sculls (W2x)"],
  [/男子舵手なしクォドルプル|男子クォドルプル/g, "Men's Quadruple Sculls (M4x)"],
  [/女子舵手なしクォドルプル|女子クォドルプル/g, "Women's Quadruple Sculls (W4x)"],
  [/男子舵手付きフォア/g, "Men's Coxed Four (M4+)"],
  [/男子舵手なしフォア/g, "Men's Coxless Four (M4-)"],
  [/男子舵手なしペア/g, "Men's Coxless Pair (M2-)"],
  [/男子エイト/g, "Men's Eight (M8+)"],
  [/女子エイト/g, "Women's Eight (W8+)"],
  [/混成/g, "Composite"],
  [/準優勝/g, "2nd Place (Runner-up)"],
  [/優勝/g, "1st Place (Champion)"],
  [/順位決定戦/g, "Ranking Final"],
  [/準決勝/g, "Semifinal"],
  [/決勝/g, "Final"],
  [/敗者復活戦|敗復/g, "Repechage"],
  [/予選/g, "Heat"],
  [/(\d+)位/g, "$1th Place"],
  [/主将/g, "Captain"],
  [/副代表|副将/g, "Vice Captain"],
  [/主務/g, "General Manager"],
  [/会計/g, "Treasurer"],
  [/マネージャー/g, "Manager"],
  [/漕手/g, "Rower"],
  [/部員/g, "Member"],
  [/1年/g, "1st Year"],
  [/2年/g, "2nd Year"],
  [/3年/g, "3rd Year"],
  [/4年/g, "4th Year"],
  [/理学部/g, "Faculty of Science"],
  [/国際教養学部|国際教養部/g, "College of Liberal Arts and Sciences"],
  [/法政経学部/g, "Faculty of Law, Politics and Economics"],
  [/園芸学部/g, "Faculty of Horticulture"],
  [/工学部/g, "Faculty of Engineering"],
  [/教育学部/g, "Faculty of Education"],
  [/文学部/g, "Faculty of Letters"],
  [/医学部/g, "School of Medicine"],
  [/薬学部/g, "Faculty of Pharmaceutical Sciences"],
  [/看護学部/g, "School of Nursing"],
  [/情報・データサイエンス学部/g, "Faculty of Informatics"],
];

function translateFallbackEn(text?: string): string {
  if (!text) return "";
  let out = text;
  for (const [pattern, replacement] of rowingReplacements) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function fallbackEntryEn(e: ResultEntry): ResultEntry {
  return {
    ...e,
    event: translateFallbackEn(e.event),
    crew: e.crew ? translateFallbackEn(e.crew) : undefined,
    result: translateFallbackEn(e.result),
  };
}

function fallbackCompetitionEn(c: Competition): Competition {
  return {
    ...c,
    name: translateFallbackEn(c.name),
    date: c.date ? translateFallbackEn(c.date) : undefined,
    venue: c.venue ? translateFallbackEn(c.venue) : undefined,
    entries: c.entries?.map(fallbackEntryEn),
    note: c.note ? translateFallbackEn(c.note) : undefined,
  };
}

function fallbackMemberEn(m: Member): Member {
  return {
    ...m,
    kana: "",
    role: translateFallbackEn(m.role),
    grade: translateFallbackEn(m.grade),
    faculty: translateFallbackEn(m.faculty),
    department: m.department ? translateFallbackEn(m.department) : undefined,
  };
}

/** `/admin` から追加された新規アイテムを英語モードでも取りこぼさない安全なマージ */
const mergedSiteDataEn: SiteData = (() => {
  const enNewsById = new Map(siteDataEn.news.map((n) => [n.id, n]));
  const mergedNews: NewsArticle[] = siteDataJa.news.map((jaItem) => enNewsById.get(jaItem.id) ?? jaItem);

  const enSeasonsByYear = new Map(siteDataEn.seasonResults.map((s) => [s.year, s]));
  const mergedSeasons: SeasonResults[] = siteDataJa.seasonResults.map((jaSeason) => {
    const enSeason = enSeasonsByYear.get(jaSeason.year);
    if (!enSeason) {
      return {
        year: jaSeason.year,
        competitions: jaSeason.competitions.map(fallbackCompetitionEn),
      };
    }
    if (jaSeason.competitions.length > enSeason.competitions.length) {
      const extras = jaSeason.competitions
        .slice(enSeason.competitions.length)
        .map(fallbackCompetitionEn);
      return {
        year: enSeason.year,
        competitions: [...enSeason.competitions, ...extras],
      };
    }
    return enSeason;
  });

  const mergedMembers: Member[] = siteDataJa.members.map(
    (jaMember, idx) => siteDataEn.members[idx] ?? fallbackMemberEn(jaMember),
  );

  // 主将名は部員紹介の「主将」役職メンバーから常に自動連動
  const jaCaptainIdx = findCaptainMemberIndex(siteDataJa.members);
  const autoCaptainEn =
    jaCaptainIdx >= 0 && mergedMembers[jaCaptainIdx]?.name
      ? mergedMembers[jaCaptainIdx].name
      : resolveCaptainName(mergedMembers, siteDataEn.clubProfile.captain);

  return {
    ...siteDataEn,
    clubProfile: {
      ...siteDataEn.clubProfile,
      captain: autoCaptainEn,
    },
    layout: siteDataEn.layout ?? siteDataJa.layout,
    seasonResults: mergedSeasons,
    members: mergedMembers,
    news: mergedNews,
  };
})();

/** 日本語側も部員紹介の「主将」役職メンバーから主将名を自動連動 */
const resolvedSiteDataJa: SiteData = {
  ...siteDataJa,
  clubProfile: {
    ...siteDataJa.clubProfile,
    captain: resolveCaptainName(siteDataJa.members, siteDataJa.clubProfile.captain),
  },
};

const heroAltEnBySrc: Record<string, string> = {
  "/images/events/intercollege/01.jpg": "Men's Quadruple Sculls racing at the Intercollegiate Championships",
  "/images/events/intercollege/02.jpg": "Men's Double Sculls competing at the Intercollegiate Championships",
  "/images/events/intercollege/03.jpg": "Men's Double Sculls slicing across the course",
  "/images/events/intercollege/07.jpg": "Men's Eight powering down Toda Rowing Course",
  "/images/events/intercollege/08.jpg": "Men's Single Sculls at the Intercollegiate Championships",
  "/images/events/shinjin/02.jpg": "Men's Quadruple Sculls rowing in sync at the East Japan Freshman Regatta",
  "/images/events/shinjin/04.jpg": "Men's Double Sculls gliding across the water",
  "/images/events/shinjin/05.jpg": "Men's Single Sculls kicking up spray mid-stroke",
  "/images/events/shinjin/06.jpg": "Women's Single Sculls racing along the course",
  "/images/events/ohanami/01.jpg": "Men's Double Sculls neck-and-neck at the Ohanami Regatta",
  "/images/events/ohanami/02.jpg": "Women's Double Sculls rowing in unison",
  "/images/events/ohanami/03.jpg": "Men's Double Sculls driving forward with strong strokes",
  "/images/events/ohanami/04.jpg": "Quadruple Sculls gliding over morning water",
  "/images/events/rikokei/01.jpg": "Women's Double Sculls at the Science & Engineering Regatta",
  "/images/events/rikokei/02.jpg": "Men's Coxed Four at the Science & Engineering Regatta",
  "/images/events/rikokei/03.jpg": "Men's Four sprinting down the race lane",
  "/images/events/rikokei/06.jpg": "Double Sculls racing at the Science & Engineering Regatta",
  "/images/events/rikokei/07.jpg": "Single Sculls rowing along Toda Rowing Course",
  "/images/events/ichikawa-cup/06.jpg": "Men's Eight crew rowing in rhythm on the Edogawa River",
  "/images/events/ichikawa-cup/09.jpg": "Men's Eight on the Edogawa River under blue skies",
  "/images/events/toda-sprint/03.jpg": "Men's Quadruple Sculls rowing in bright sunlight",
  "/images/events/toda-sprint/07.jpg": "Double Sculls advancing across clear blue water",
  "/images/events/toda-sprint/08.jpg": "Single Sculls racing through winter water at Toda",
  "/images/events/toda-sprint/09.jpg": "Single Sculls moving down the course under clear skies",
  "/images/events/hatsukogi/03.jpg": "Men's Eight launching on the Edogawa River for New Year's First Row",
  "/images/events/event-2-mxlo40zz-pe1l.jpg": "Men's Eight rowing down the Edogawa River along green banks",
};

const heroRowingPoolEn: HeroSlide[] = heroRowingPool.map((slide) => {
  const slideEnFromSite = siteDataEn.site.hero.slides.find((s) => s.src === slide.src);
  return {
    ...slide,
    alt: heroAltEnBySrc[slide.src] ?? slideEnFromSite?.alt ?? "Chiba University Rowing Club crew on the water",
  };
});

export function useLocalizedSiteData(): SiteData {
  const { isEn } = useLang();
  return isEn ? mergedSiteDataEn : resolvedSiteDataJa;
}

export function useLocalizedArchiveResults(): SeasonResults[] {
  const { isEn } = useLang();
  return isEn ? archiveEn : archiveJa;
}

export function useLocalizedHeroPool(): HeroSlide[] {
  const { isEn } = useLang();
  return isEn ? heroRowingPoolEn : heroRowingPool;
}

export function useLocalizedSortedNews(): NewsArticle[] {
  const { news } = useLocalizedSiteData();
  return useMemo(() => [...news].sort((a, b) => (a.date < b.date ? 1 : -1)), [news]);
}

export function useLocalizedNewsById(id: string): NewsArticle | undefined {
  const { news } = useLocalizedSiteData();
  return useMemo(() => news.find((n) => n.id === id), [news, id]);
}

export function useLocalizedSortedHistory(): HistoryItem[] {
  const { history } = useLocalizedSiteData();
  return useMemo(() => [...history].sort((a, b) => a.year - b.year), [history]);
}

/** 各部員（members配列のインデックス順）に紐付く大会実績を自動抽出（日本語・英語両対応） */
export function useLocalizedMemberRaceResults(): MemberRaceRecord[][] {
  const localized = useLocalizedSiteData();
  return useMemo(
    () =>
      localized.members.map((member, idx) =>
        getMemberRaceResults(
          idx,
          member,
          siteDataJa.members,
          siteDataJa.seasonResults,
          localized.seasonResults,
        ),
      ),
    [localized],
  );
}
