import type { HeroSlide, HomeSectionId, SiteLayoutConfig } from "@/lib/data";

export const DEFAULT_HOME_SECTION_ORDER: HomeSectionId[] = [
  "news",
  "about",
  "highlights",
  "support",
  "sns",
  "recruitCta",
];

export const DEFAULT_INTRO_STRIP_PHOTOS_JA: HeroSlide[] = [
  { src: "/images/events/intercollege/02.jpg", alt: "戸田ボートコースで力漕するダブルスカル", position: "center 40%" },
  { src: "/images/events/ichikawa-cup/09.jpg", alt: "江戸川の水面を漕ぐエイト艇", position: "center 50%" },
  { src: "/images/events/intercollege/01.jpg", alt: "インカレで力漕する男子クォドルプル", position: "center 45%" },
  { src: "/images/events/ohanami/01.jpg", alt: "お花見レガッタで競り合う男子ダブルスカル", position: "center 42%" },
  { src: "/images/events/rikokei/02.jpg", alt: "理工系レガッタで挑む男子舵手付きフォア", position: "center 45%" },
  { src: "/images/events/shinjin/02.jpg", alt: "東日本新人で息を合わせる男子クォドルプル", position: "center 40%" },
  { src: "/images/events/intercollege/04.jpg", alt: "インカレ会場で笑顔を見せる部員たち", position: "center 40%" },
  { src: "/images/events/hatsukogi/03.jpg", alt: "新年の江戸川を漕ぎ出すエイト艇", position: "center 45%" },
  { src: "/images/events/toda-sprint/03.jpg", alt: "陽光を浴びて漕ぐ男子クォドルプル", position: "center 45%" },
  { src: "/images/events/chibadaisai/02.jpg", alt: "千葉大祭の模擬店で盛り上がる部員たち", position: "center 40%" },
];

export const DEFAULT_INTRO_STRIP_PHOTOS_EN: HeroSlide[] = [
  { src: "/images/events/intercollege/02.jpg", alt: "Men's Double Sculls racing at Toda Rowing Course", position: "center 40%" },
  { src: "/images/events/ichikawa-cup/09.jpg", alt: "Men's Eight rowing along the Edogawa River", position: "center 50%" },
  { src: "/images/events/intercollege/01.jpg", alt: "Men's Quadruple Sculls racing at Intercollegiates", position: "center 45%" },
  { src: "/images/events/ohanami/01.jpg", alt: "Men's Double Sculls competing at the Ohanami Regatta", position: "center 42%" },
  { src: "/images/events/rikokei/02.jpg", alt: "Men's Coxed Four at the Science & Engineering Regatta", position: "center 45%" },
  { src: "/images/events/shinjin/02.jpg", alt: "Men's Quadruple Sculls at the East Japan Freshman Regatta", position: "center 40%" },
  { src: "/images/events/intercollege/04.jpg", alt: "Club teammates smiling at the Intercollegiate Championships", position: "center 40%" },
  { src: "/images/events/hatsukogi/03.jpg", alt: "Men's Eight launching on the Edogawa River for New Year's First Row", position: "center 45%" },
  { src: "/images/events/toda-sprint/03.jpg", alt: "Men's Quadruple Sculls rowing in bright sunlight", position: "center 45%" },
  { src: "/images/events/chibadaisai/02.jpg", alt: "Club members running a food booth at the Chiba University Festival", position: "center 40%" },
];

export type ResolvedSiteLayout = {
  home: {
    sectionOrder: HomeSectionId[];
    hiddenSections: HomeSectionId[];
    heroTextAlign: "left" | "center" | "right";
    heroVerticalAlign: "bottom" | "center";
    heroRandomize: boolean;
    heroIntervalSec: number;
    showCrestWatermark: boolean;
    show100thWatermark: boolean;
    showScrollIndicator: boolean;
    splashEnabled: boolean;
    splashDurationSec: number;
    aboutLayout: "image-left" | "image-right";
    aboutImage: HeroSlide;
    showAboutBadge: boolean;
    newsCount: number;
    highlightsCount: number;
    supportLayout: "giving-left" | "fund-left";
    supportFundImage: HeroSlide;
  };
  about: {
    introLayout: "profile-right" | "profile-left";
    introStripPhotos: HeroSlide[];
    introStripSpeed: "slow" | "normal" | "fast";
    memberColumns: 3 | 4;
  };
  pageHeroes: {
    about?: string;
    history?: string;
    results?: string;
    news?: string;
    recruit?: string;
    contact?: string;
  };
};

/** セクション順配列を安全に正規化（欠落したIDを末尾に補完・重複除去） */
export function normalizeHomeSectionOrder(order?: HomeSectionId[]): HomeSectionId[] {
  const validSet = new Set<HomeSectionId>(DEFAULT_HOME_SECTION_ORDER);
  const out: HomeSectionId[] = [];
  for (const id of order ?? []) {
    if (validSet.has(id) && !out.includes(id)) out.push(id);
  }
  for (const id of DEFAULT_HOME_SECTION_ORDER) {
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** 未設定フィールドへ安全なデフォルト値を補完して返す */
export function resolveLayoutConfig(
  raw?: SiteLayoutConfig,
  isEn = false,
): ResolvedSiteLayout {
  const h = raw?.home;
  const a = raw?.about;
  const p = raw?.pageHeroes;

  const defaultAboutImage: HeroSlide = {
    src: "/images/events/intercollege/04.jpg",
    alt: isEn
      ? "Chiba University Rowing Club members smiling at the Intercollegiate Championships"
      : "インカレ会場で笑顔を見せる千葉大学体育会漕艇部の部員たち",
    position: "center 45%",
  };

  const defaultSupportFundImage: HeroSlide = {
    src: "/images/events/ichikawa-cup/09.jpg",
    alt: isEn
      ? "Chiba University Rowing Club crew rowing along the Edogawa River"
      : "江戸川の水面を漕ぐ千葉大学漕艇部のクルー",
    position: "center 50%",
  };

  const defaultStrip = isEn ? DEFAULT_INTRO_STRIP_PHOTOS_EN : DEFAULT_INTRO_STRIP_PHOTOS_JA;
  const customStrip = a?.introStripPhotos?.filter((item) => Boolean(item.src));

  return {
    home: {
      sectionOrder: normalizeHomeSectionOrder(h?.sectionOrder),
      hiddenSections: (h?.hiddenSections ?? []).filter((id) =>
        DEFAULT_HOME_SECTION_ORDER.includes(id),
      ),
      heroTextAlign: h?.heroTextAlign ?? "left",
      heroVerticalAlign: h?.heroVerticalAlign ?? "bottom",
      heroRandomize: h?.heroRandomize ?? true,
      heroIntervalSec: Math.min(12, Math.max(3, Number(h?.heroIntervalSec) || 5.5)),
      showCrestWatermark: h?.showCrestWatermark ?? true,
      show100thWatermark: h?.show100thWatermark ?? true,
      showScrollIndicator: h?.showScrollIndicator ?? true,
      splashEnabled: h?.splashEnabled ?? true,
      splashDurationSec: Math.min(6, Math.max(2, Number(h?.splashDurationSec) || 4)),
      aboutLayout: h?.aboutLayout ?? "image-left",
      aboutImage: h?.aboutImage?.src ? h.aboutImage : defaultAboutImage,
      showAboutBadge: h?.showAboutBadge ?? true,
      newsCount: Math.min(8, Math.max(2, Number(h?.newsCount) || 4)),
      highlightsCount: Math.min(9, Math.max(3, Number(h?.highlightsCount) || 6)),
      supportLayout: h?.supportLayout ?? "giving-left",
      supportFundImage: h?.supportFundImage?.src ? h.supportFundImage : defaultSupportFundImage,
    },
    about: {
      introLayout: a?.introLayout ?? "profile-right",
      introStripPhotos: customStrip && customStrip.length > 0 ? customStrip : defaultStrip,
      introStripSpeed: a?.introStripSpeed ?? "normal",
      memberColumns: a?.memberColumns === 3 ? 3 : 4,
    },
    pageHeroes: {
      about: p?.about !== undefined ? p.about || undefined : "/images/events/ichikawa-cup/09.jpg",
      history: p?.history !== undefined ? p.history || undefined : "/images/history/1924.jpg",
      results: p?.results !== undefined ? p.results || undefined : "/images/events/intercollege/01.jpg",
      news: p?.news !== undefined ? p.news || undefined : "/images/events/intercollege/02.jpg",
      recruit: p?.recruit !== undefined ? p.recruit || undefined : "/images/events/rikokei/02.jpg",
      contact: p?.contact !== undefined ? p.contact || undefined : "/images/events/hatsukogi/03.jpg",
    },
  };
}
