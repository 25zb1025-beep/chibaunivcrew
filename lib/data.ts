/**
 * =============================================================
 *  千葉大学体育会漕艇部 公式サイト — コンテンツデータ定義
 * =============================================================
 *  実データは `content/site-data.json` に保存されています。
 *  管理画面（/admin）からの更新も `content/site-data.json` に自動反映されます。
 * =============================================================
 */

import rawSiteData from "@/content/site-data.json";
import rawArchiveResults from "@/content/archive-results.json";

/* ---------- 型定義 ---------- */

export type ImageSlot = {
  /** 例: "/images/hero.jpg"。未指定ならプレースホルダーを表示 */
  src?: string;
  /** 代替テキスト兼、プレースホルダーに表示する「入れるべき写真」の説明 */
  alt: string;
};

export type NewsCategory = "大会" | "新歓" | "活動報告" | "ご支援";

export type NewsPhoto = {
  src: string;
  alt: string;
  caption?: string;
};

export type NewsBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "link"; label: string; href: string }
  | { type: "images"; images: NewsPhoto[] };

export type NewsArticle = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: NewsCategory;
  excerpt: string;
  image: ImageSlot;
  /** 記事の写真一覧（1枚目は表紙 image と同期。複数枚ある場合は記事詳細でギャラリー表示） */
  images?: NewsPhoto[];
  body: NewsBlock[];
};

export type Highlight = {
  year: number;
  competition: string;
  event: string;
  result: string;
  athlete?: string;
  rank: "gold" | "silver" | "bronze" | "prize";
};

export type ResultEntry = {
  event: string;
  crew?: string;
  result: string;
  time?: string;
  highlight?: boolean;
};

export type Competition = {
  name: string;
  date?: string;
  venue?: string;
  entries?: ResultEntry[];
  note?: string;
};

export type SeasonResults = {
  year: number;
  competitions: Competition[];
};

export type HistoryChapterId = "ch1" | "ch2" | "ch3" | "ch4" | "ch5" | "ch6";

export type HistoryChapter = {
  id: HistoryChapterId;
  number: string;
  title: string;
  period: string;
  subtitle: string;
  /** 章の背景にうっすら重ねるアーカイブ写真 */
  backdropSrc?: string;
};

export type HistoryPhoto = ImageSlot & {
  caption?: string;
  /** モノクロ・戦前〜平成のアーカイブ写真として額装表示 */
  archival?: boolean;
};

export type HistoryItem = {
  /** ソート用の基準年 */
  year: number;
  /** 表示用の年表記（例: "1942–60"）。未指定なら year をそのまま表示 */
  yearLabel?: string;
  chapter: HistoryChapterId;
  title: string;
  /** 年表カードに常に表示する要約（またはメイン年の本文） */
  description: string;
  /** クリック展開時に追加表示する詳しいエピソード */
  details?: string;
  /** 大きな節目として最初から展開表示する */
  major?: boolean;
  /** 対応する写真（1枚の場合） */
  image?: HistoryPhoto;
  /** 対応する写真（複数枚の場合） */
  images?: HistoryPhoto[];
};

export type SchedulePhoto = {
  src: string;
  alt: string;
  /** 縦長写真の場合 true（モーダル内で顔や被写体が切れないよう自動レイアウト） */
  portrait?: boolean;
};

export type ScheduleDetailSection = {
  heading?: string;
  text: string;
};

export type ScheduleItem = {
  month: string;
  title: string;
  /** 一覧カード用の簡潔な説明 */
  description: string;
  /** クリック時のモーダルに写真と同時に表示する詳しい説明 */
  details: ScheduleDetailSection[];
  kind: "race" | "event" | "camp" | "recruit" | "off";
  /** 年間最大目標などを強調 */
  featured?: boolean;
  /** イベントクリック時にギャラリーで表示する写真一覧（先頭がカードカバー） */
  photos?: SchedulePhoto[];
};

export type Member = {
  name: string;
  kana?: string;
  /** 役職（主将・副代表・主務・会計・部員） */
  role: string;
  /** 幹部・役職ありの場合は true（臙脂バッジで強調） */
  officer?: boolean;
  grade: string;
  faculty: string;
  /** 詳細モーダル用の学部・学科・コース表記 */
  department?: string;
  highSchool?: string;
  sportsHistory?: string;
  hobbies?: string;
  bio?: string;
  image: ImageSlot & {
    /** 1:1カード内で顔が見えやすい object-position（例: "50% 25%"） */
    position?: string;
    /** 引きの写真でカード内のみ少しズームしたい場合の倍率 */
    cardScale?: number;
  };
};

export type RecruitPhoto = {
  id: string;
  title: string;
  caption: string;
  image: ImageSlot;
};

export type FAQ = { q: string; a: string };

export type HeroSlide = {
  src: string;
  alt: string;
  position?: string;
};

export type SiteConfig = {
  name: string;
  nameEn: string;
  founded: number;
  email: string;
  instagram: {
    main: { handle: string; url: string };
    shinkan: { handle: string; url: string };
  };
  boathouse: {
    name: string;
    postal: string;
    address: string;
    mapUrl: string;
    mapEmbed: string;
  };
  hero: {
    catchcopy: string[];
    sub: string;
    slides: HeroSlide[];
  };
};

export type ClubProfile = {
  members: number;
  captain: string;
  practiceDays: string;
  goal: string;
  intro: string[];
  mottos: { en: string; ja: string; text: string }[];
};

export type SupportConfig = {
  giving: {
    title: string;
    votes: number;
    rank: string;
    text: string;
  };
  eight: {
    title: string;
    years: number;
    text: string;
    links: { label: string; href: string }[];
  };
  image: ImageSlot;
};

export type HomeSectionId =
  | "news"
  | "about"
  | "highlights"
  | "support"
  | "sns"
  | "recruitCta";

export type SiteLayoutConfig = {
  home?: {
    /** トップページのセクション並び順 */
    sectionOrder?: HomeSectionId[];
    /** 非表示にするセクションID */
    hiddenSections?: HomeSectionId[];
    /** ヒーロー内テキスト・ボタンの横位置 */
    heroTextAlign?: "left" | "center" | "right";
    /** ヒーロー内テキスト・ボタンの縦位置（PC/横画面） */
    heroVerticalAlign?: "bottom" | "center";
    /** ヒーロー写真を毎回ランダム表示するか */
    heroRandomize?: boolean;
    /** ヒーロー写真の切替間隔（秒） */
    heroIntervalSec?: number;
    /** ヒーローの部章透かし表示 */
    showCrestWatermark?: boolean;
    /** ヒーローの100周年ロゴ透かし表示 */
    show100thWatermark?: boolean;
    /** ヒーロー下部のSCROLL表示 */
    showScrollIndicator?: boolean;
    /** 初回訪問時のオープニング演出 */
    splashEnabled?: boolean;
    splashDurationSec?: number;
    /** 「千葉大学漕艇部とは」セクションの左右配置と写真 */
    aboutLayout?: "image-left" | "image-right";
    aboutImage?: HeroSlide;
    showAboutBadge?: boolean;
    /** 表示件数 */
    newsCount?: number;
    highlightsCount?: number;
    /** 応援・ご支援カードの左右配置と写真 */
    supportLayout?: "giving-left" | "fund-left";
    supportFundImage?: HeroSlide;
  };
  about?: {
    /** 部紹介（文章＋横流れ写真）と CLUB PROFILE の左右配置 */
    introLayout?: "profile-right" | "profile-left";
    /** CLUB PROFILE 上部の横流れフォトスライド写真一覧 */
    introStripPhotos?: HeroSlide[];
    /** 横流れフォトスライドのスピード */
    introStripSpeed?: "slow" | "normal" | "fast";
    /** 部員紹介グリッドのPC表示列数 */
    memberColumns?: 3 | 4;
  };
  /** 各下層ページのヘッダー背景写真（空欄ならデフォルトの臙脂グラデーション） */
  pageHeroes?: {
    about?: string;
    history?: string;
    results?: string;
    news?: string;
    recruit?: string;
    contact?: string;
  };
};

export type SiteData = {
  site: SiteConfig;
  clubProfile: ClubProfile;
  highlights: Highlight[];
  seasonResults: SeasonResults[];
  historyChapters: HistoryChapter[];
  history: HistoryItem[];
  schedule: ScheduleItem[];
  members: Member[];
  recruitPhotos: RecruitPhoto[];
  recruitPoints: { title: string; text: string }[];
  recruitSteps: { title: string; text: string }[];
  faqs: FAQ[];
  support: SupportConfig;
  news: NewsArticle[];
  layout?: SiteLayoutConfig;
};

/* ---------- データ本体（content/site-data.json から読み込み） ---------- */

const data = rawSiteData as unknown as SiteData;

export const site: SiteConfig = data.site;
export const clubProfile: ClubProfile = data.clubProfile;
export const highlights: Highlight[] = data.highlights;
export const seasonResults: SeasonResults[] = data.seasonResults;
export const archiveResults: SeasonResults[] = rawArchiveResults as unknown as SeasonResults[];
export const historyChapters: HistoryChapter[] = data.historyChapters;
export const history: HistoryItem[] = data.history;
export const schedule: ScheduleItem[] = data.schedule;
export const members: Member[] = data.members;
export const recruitPhotos: RecruitPhoto[] = data.recruitPhotos;
export const recruitPoints = data.recruitPoints;
export const recruitSteps = data.recruitSteps;
export const faqs: FAQ[] = data.faqs;
export const support: SupportConfig = data.support;
export const news: NewsArticle[] = data.news;
export const layout: SiteLayoutConfig | undefined = data.layout;

export const navItems = [
  { href: "/", label: "ホーム" },
  { href: "/about", label: "部について" },
  { href: "/history", label: "歴史" },
  { href: "/results", label: "戦績" },
  { href: "/news", label: "お知らせ" },
  { href: "/contact", label: "お問い合わせ" },
] as const;

export const recruitNav = { href: "/recruit", label: "入部・見学" } as const;

export const newsCategories: NewsCategory[] = ["大会", "新歓", "活動報告", "ご支援"];

/**
 * トップページのヒーロー背景用：ボートを漕いでいるシーンのみを厳選した高解像度横長プール。
 * ページを開くたびにランダムに選出・シャッフル表示されます。
 */
const curatedRowingHeroPhotos: HeroSlide[] = [
  { src: "/images/events/intercollege/01.jpg", alt: "インカレで力漕する男子クォドルプル", position: "center 45%" },
  { src: "/images/events/intercollege/02.jpg", alt: "インカレのレースに挑む男子ダブルスカル", position: "center 35%" },
  { src: "/images/events/intercollege/03.jpg", alt: "水面を突き進む男子ダブルスカル", position: "center 40%" },
  { src: "/images/events/intercollege/07.jpg", alt: "戸田で力漕するエイトクルー", position: "center 42%" },
  { src: "/images/events/intercollege/08.jpg", alt: "インカレで単艇に挑む男子シングルスカル", position: "center 45%" },
  { src: "/images/events/shinjin/02.jpg", alt: "東日本新人で息を合わせる男子クォドルプル", position: "center 40%" },
  { src: "/images/events/shinjin/04.jpg", alt: "水上を滑る男子ダブルスカル", position: "center 40%" },
  { src: "/images/events/shinjin/05.jpg", alt: "水しぶきを上げて漕ぐ男子シングルスカル", position: "center 35%" },
  { src: "/images/events/shinjin/06.jpg", alt: "水面を進む女子シングルスカル", position: "center 42%" },
  { src: "/images/events/ohanami/01.jpg", alt: "お花見レガッタで競り合う男子ダブルスカル", position: "center 42%" },
  { src: "/images/events/ohanami/02.jpg", alt: "息を合わせて漕ぐ女子ダブルスカル", position: "center 35%" },
  { src: "/images/events/ohanami/03.jpg", alt: "力強いストロークで進む男子ダブルスカル", position: "center 38%" },
  { src: "/images/events/ohanami/04.jpg", alt: "朝の水面を進むクォドルプル", position: "center 48%" },
  { src: "/images/events/rikokei/01.jpg", alt: "理工系レガッタで力漕する女子ダブルスカル", position: "center 42%" },
  { src: "/images/events/rikokei/02.jpg", alt: "理工系レガッタで挑む男子舵手付きフォア", position: "center 45%" },
  { src: "/images/events/rikokei/03.jpg", alt: "レース水面を駆け抜ける男子フォア", position: "center 42%" },
  { src: "/images/events/rikokei/06.jpg", alt: "理工系レガッタで疾走するダブルスカル", position: "center 40%" },
  { src: "/images/events/rikokei/07.jpg", alt: "戸田ボートコースを漕ぐシングルスカル", position: "center 48%" },
  { src: "/images/events/ichikawa-cup/06.jpg", alt: "江戸川で息を合わせるエイトクルー", position: "center 38%" },
  { src: "/images/events/ichikawa-cup/09.jpg", alt: "青空の下、江戸川を進むエイト艇", position: "center 55%" },
  { src: "/images/events/toda-sprint/03.jpg", alt: "陽光を浴びて漕ぐ男子クォドルプル", position: "center 45%" },
  { src: "/images/events/toda-sprint/07.jpg", alt: "青い水面を進むダブルスカル", position: "center 45%" },
  { src: "/images/events/toda-sprint/08.jpg", alt: "冬の戸田を力漕するシングルスカル", position: "center 45%" },
  { src: "/images/events/toda-sprint/09.jpg", alt: "澄み渡る空の下、コースを進むシングルスカル", position: "center 48%" },
  { src: "/images/events/hatsukogi/03.jpg", alt: "新年の江戸川を漕ぎ出すエイト艇", position: "center 45%" },
  { src: "/images/events/event-2-mxlo40zz-pe1l.jpg", alt: "緑の河川敷を背に江戸川を進むエイト艇", position: "center 48%" },
];

export const heroRowingPool: HeroSlide[] = (() => {
  const seen = new Set<string>();
  const merged: HeroSlide[] = [];
  for (const s of [...site.hero.slides, ...curatedRowingHeroPhotos]) {
    if (!s.src || seen.has(s.src)) continue;
    seen.add(s.src);
    merged.push(s);
  }
  return merged;
})();

/* ---------- ヘルパー ---------- */

export function getSortedNews(): NewsArticle[] {
  return [...news].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getNewsById(id: string): NewsArticle | undefined {
  return news.find((n) => n.id === id);
}

export function getSortedHistory(): HistoryItem[] {
  return [...history].sort((a, b) => a.year - b.year);
}

/** 記事トップのギャラリー写真一覧を返します（未指定時はアイキャッチ1枚） */
export function getArticleGallery(article: NewsArticle): NewsPhoto[] {
  if (article.images && article.images.length > 0) {
    return article.images.filter((p) => Boolean(p.src));
  }
  if (article.image?.src) {
    return [{ src: article.image.src, alt: article.image.alt }];
  }
  return [];
}

/** 部員一覧から「主将（Captain）」の役職を持つ部員のインデックスを返します */
export function findCaptainMemberIndex(memberList: Member[]): number {
  const exact = memberList.findIndex(
    (m) => m.role.trim() === "主将" || /^captain$/i.test(m.role.trim()),
  );
  if (exact >= 0) return exact;
  return memberList.findIndex((m) => m.role.includes("主将"));
}

/** 部員一覧から自動で現在の主将名を解決（該当者がいない場合はフォールバック値を返す） */
export function resolveCaptainName(memberList: Member[], fallback: string): string {
  const idx = findCaptainMemberIndex(memberList);
  if (idx >= 0 && memberList[idx]?.name.trim()) {
    return memberList[idx].name.trim();
  }
  return fallback;
}

/** 記事に含まれる写真枚数（トップギャラリー＋本文内の写真ブロック） */
export function countArticlePhotos(article: NewsArticle): number {
  const galleryCount = getArticleGallery(article).length;
  const bodyCount = article.body.reduce(
    (sum, b) => (b.type === "images" ? sum + b.images.filter((p) => Boolean(p.src)).length : sum),
    0,
  );
  return galleryCount + bodyCount;
}
