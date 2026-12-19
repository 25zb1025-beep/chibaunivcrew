import type { Member, SeasonResults } from "@/lib/data";

export type MemberRaceRecord = {
  year: number;
  competition: string;
  date?: string;
  venue?: string;
  event: string;
  crew?: string;
  result: string;
  time?: string;
  highlight?: boolean;
  /** 2人以上のクルーまたは混成表記があるか（シングルスカル単騎では重複表示を避ける） */
  isMultiCrew: boolean;
};

/** 氏名比較用の正規化（空白除去・異体字統一・大小文字統一） */
export function normalizeMemberName(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(/[\s\u3000]+/g, "")
    .replace(/渡邊|渡邉/g, "渡辺")
    .replace(/﨑/g, "崎")
    .replace(/髙/g, "高")
    .replace(/齋|齊/g, "斎")
    .replace(/邊|邉/g, "辺")
    .toLowerCase();
}

/** 英語氏名の前後入れ替え（"Taisei Watanabe" <-> "Watanabe Taisei"）用キー生成 */
function buildNameMatchKeys(name?: string): Set<string> {
  const keys = new Set<string>();
  if (!name) return keys;
  const trimmed = name.trim();
  if (!trimmed) return keys;
  keys.add(normalizeMemberName(trimmed));

  // 英字2語の場合は "First Last" と "Last First" の両方を許容
  const asciiParts = trimmed.split(/\s+/).filter(Boolean);
  if (asciiParts.length === 2 && /^[a-zA-Z-]+$/.test(asciiParts[0]) && /^[a-zA-Z-]+$/.test(asciiParts[1])) {
    keys.add(normalizeMemberName(`${asciiParts[1]} ${asciiParts[0]}`));
  }
  return keys;
}

/** クルー文字列から個々の選手名トークンを抽出 */
export function extractCrewMemberNames(crew?: string): string[] {
  if (!crew) return [];
  // 括弧内の混成注記やシート表記（例：（東大医・中大理工混成）、(Cox)）を除外
  const withoutParens = crew.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "");
  return withoutParens
    .split(/[／/・、,，&\n]+/)
    .map((part) =>
      part
        .trim()
        // シート記号プレフィックス除去（例：S: 渡部雄斗、C: 本間太陽、Cox 渡部）
        .replace(/^(?:cox|c|s|b|str|bow|stroke|\d)\s*[:：.\-]\s*/i, "")
        .replace(/^(?:cox|整調|バウ|コックス|舵手)\s*[:：.\-\s]\s*/i, "")
        .trim(),
    )
    .filter(Boolean);
}

const EN_MONTH_MAP: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

/** 大会日付文字列から同年度内の新しい順ソート用スコアを算出 */
function parseMonthDayScore(dateStr?: string): number {
  if (!dateStr) return -1;
  const jpMatch = dateStr.match(/(\d{1,2})\s*[/月]\s*(\d{1,2})?/);
  if (jpMatch) {
    const month = Number(jpMatch[1]);
    const day = jpMatch[2] ? Number(jpMatch[2]) : 1;
    if (Number.isFinite(month) && month >= 1 && month <= 12) {
      return month * 100 + (Number.isFinite(day) ? day : 1);
    }
  }
  const enMatch = dateStr.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})?/i);
  if (enMatch) {
    const month = EN_MONTH_MAP[enMatch[1].toLowerCase().slice(0, 3)];
    const day = enMatch[2] ? Number(enMatch[2]) : 1;
    if (month) return month * 100 + (Number.isFinite(day) ? day : 1);
  }
  return -1;
}

/**
 * 部員1名に対して、全年度の大会結果（seasonResults）から自動で実績を抽出し、
 * 新しい大会順に並べて返します。
 *
 * - 基準データ（日本語の site-data.json）で氏名照合を行うため、英語表示でも正確に紐付きます。
 * - 管理画面（/admin）から新しい年度・大会・クルー結果を追加すれば、手動紐付け不要で自動反映されます。
 */
export function getMemberRaceResults(
  memberIndex: number,
  localizedMember: Member,
  jaMembers: Member[],
  jaSeasons: SeasonResults[],
  localizedSeasons: SeasonResults[],
): MemberRaceRecord[] {
  const jaMember = jaMembers[memberIndex];
  const jaKeys = buildNameMatchKeys(jaMember?.name);
  const locKeys = buildNameMatchKeys(localizedMember.name);

  if (jaKeys.size === 0 && locKeys.size === 0) return [];

  const locSeasonsByYear = new Map(localizedSeasons.map((s) => [s.year, s]));
  const matched: (MemberRaceRecord & { dateScore: number; compIdx: number; entryIdx: number })[] = [];

  for (const jaSeason of jaSeasons) {
    const locSeason = locSeasonsByYear.get(jaSeason.year) ?? jaSeason;
    jaSeason.competitions.forEach((jaComp, compIdx) => {
      const locComp = locSeason.competitions[compIdx] ?? jaComp;
      const jaEntries = jaComp.entries ?? [];
      const dateScore = parseMonthDayScore(jaComp.date ?? locComp.date);

      jaEntries.forEach((jaEntry, entryIdx) => {
        const locEntry = locComp.entries?.[entryIdx] ?? jaEntry;
        const jaTokens = extractCrewMemberNames(jaEntry.crew);
        const locTokens = extractCrewMemberNames(locEntry.crew);

        const matchedJa =
          jaKeys.size > 0 && jaTokens.some((tok) => jaKeys.has(normalizeMemberName(tok)));
        const matchedLoc =
          !matchedJa &&
          locKeys.size > 0 &&
          locTokens.some((tok) => locKeys.has(normalizeMemberName(tok)));

        if (!matchedJa && !matchedLoc) return;

        const displayCrew = locEntry.crew ?? jaEntry.crew;
        const displayTokens = extractCrewMemberNames(displayCrew);
        const hasParenNote = Boolean(displayCrew && /[（(]/.test(displayCrew));

        matched.push({
          year: jaSeason.year,
          competition: locComp.name,
          date: locComp.date,
          venue: locComp.venue,
          event: locEntry.event,
          crew: displayCrew,
          result: locEntry.result,
          time: locEntry.time,
          highlight: locEntry.highlight ?? jaEntry.highlight,
          isMultiCrew: displayTokens.length > 1 || hasParenNote,
          dateScore,
          compIdx,
          entryIdx,
        });
      });
    });
  }

  matched.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    if (b.dateScore !== a.dateScore) return b.dateScore - a.dateScore;
    if (b.compIdx !== a.compIdx) return b.compIdx - a.compIdx;
    return a.entryIdx - b.entryIdx;
  });

  return matched.map(
    ({ year, competition, date, venue, event, crew, result, time, highlight, isMultiCrew }) => ({
      year,
      competition,
      date,
      venue,
      event,
      crew,
      result,
      time,
      highlight,
      isMultiCrew,
    }),
  );
}
