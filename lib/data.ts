/**
 * =============================================================
 *  千葉大学体育会漕艇部 公式サイト — コンテンツデータ
 * =============================================================
 *  サイトに表示される文章・戦績・お知らせ等はすべてこのファイルで管理します。
 *  - お知らせを追加 → `news` 配列の先頭に1件追加（id はURLになるので半角英数字とハイフン）
 *  - 戦績を追加     → `seasonResults` に年度を追加 / `highlights` に主な実績を追加
 *  - 歴史を追加     → `history` に { year, title, description } を追加（年順に自動ソート）
 *  - 写真を差し替え → 画像を /public/images/ に置き、各データの `image` にパスを指定
 *                     （未指定の場合はラベル付きのプレースホルダーが表示されます）
 * =============================================================
 */

/* ---------- 型定義 ---------- */

export type ImageSlot = {
  /** 例: "/images/hero.jpg"。未指定ならプレースホルダーを表示 */
  src?: string;
  /** 代替テキスト兼、プレースホルダーに表示する「入れるべき写真」の説明 */
  alt: string;
};

export type NewsCategory = "大会" | "新歓" | "活動報告" | "ご支援";

export type NewsBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "link"; label: string; href: string };

export type NewsArticle = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: NewsCategory;
  excerpt: string;
  image: ImageSlot;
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

export type HistoryChapterId =
  | "ch1"
  | "ch2"
  | "ch3"
  | "ch4"
  | "ch5"
  | "ch6";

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

/* ---------- サイト基本情報 ---------- */

export const site = {
  name: "千葉大学体育会漕艇部",
  nameEn: "Chiba University Rowing Club",
  founded: 1924,
  email: "chiba-rowing@hotmail.co.jp",
  instagram: {
    main: {
      handle: "@chibauniv.crew",
      url: "https://www.instagram.com/chibauniv.crew",
    },
    shinkan: {
      handle: "@chibarowing_shinkan2026",
      url: "https://www.instagram.com/chibarowing_shinkan2026",
    },
  },
  boathouse: {
    name: "千葉大学松戸艇庫",
    postal: "〒271-0061",
    address: "千葉県松戸市栄町西5丁目1310",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent("千葉県松戸市栄町西5丁目1310"),
    mapEmbed:
      "https://www.google.com/maps?q=" +
      encodeURIComponent("千葉県松戸市栄町西5丁目1310") +
      "&output=embed",
  },
  hero: {
    catchcopy: ["一漕入魂"],
    sub: "Chiba University Rowing Club — Since 1924",
    slides: [
      { src: "/images/events/intercollege/01.jpg", alt: "インカレで力漕する男子クォドルプル", position: "center 45%" },
      { src: "/images/events/shinjin/05.jpg", alt: "水しぶきを上げて漕ぐ男子シングルスカル", position: "center 35%" },
      { src: "/images/events/ohanami/02.jpg", alt: "息を合わせて漕ぐ女子ダブルスカル", position: "center 35%" },
      { src: "/images/events/intercollege/02.jpg", alt: "インカレのレースに挑む男子ダブルスカル", position: "center 35%" },
      { src: "/images/events/shinjin/06.jpg", alt: "水面を進む女子シングルスカル", position: "center 42%" },
      { src: "/images/events/ichikawa-cup/09.jpg", alt: "青空の下、江戸川を進むエイト艇", position: "center 55%" },
      { src: "/images/events/rikokei/06.jpg", alt: "理工系レガッタで疾走するダブルスカル", position: "center 40%" },
      { src: "/images/events/intercollege/08.jpg", alt: "インカレで単艇に挑む男子シングルスカル", position: "center 45%" },
    ],
  },
};

export const navItems = [
  { href: "/", label: "ホーム" },
  { href: "/about", label: "部について" },
  { href: "/history", label: "歴史" },
  { href: "/results", label: "戦績" },
  { href: "/news", label: "お知らせ" },
  { href: "/contact", label: "お問い合わせ" },
] as const;

export const recruitNav = { href: "/recruit", label: "入部・見学" } as const;

/* ---------- 部の概要 ---------- */

export const clubProfile = {
  members: 16,
  captain: "黒崎遼大",
  practiceDays: "毎週土・日曜日（夏休み期間は週5日）",
  goal: "全日本大学ローイング選手権大会（インカレ）",
  intro: [
    "千葉大学体育会漕艇部は、1924年に創部した歴史あるボート部です。2024年には創部100周年を迎え、記念式典の開催や記念誌の作成を行いました。",
    "現在は部員16名で、主将・黒崎遼大を中心に活動しています。松戸艇庫を拠点に江戸川で練習を重ね、夏のインカレ（全日本大学ローイング選手権大会）を最大の目標に、一年を通して大会に挑戦しています。",
    "ボート競技は、多くの選手が大学から始める競技です。初心者からでも全国の舞台を目指せることが、この競技の大きな魅力です。選手・マネージャーともに、男女・学年を問わず新しい仲間を募集しています。",
  ],
  /** 部章に刻まれた3つの言葉 */
  mottos: [
    { en: "JUSTICE", ja: "正義", text: "ルールと仲間を尊重し、誠実に競技と向き合う。" },
    { en: "FORTITUDE", ja: "不屈", text: "2000mの苦しさにも、最後のひと漕ぎまで屈しない。" },
    { en: "LOVE", ja: "愛", text: "クルー、OB・OG、支えてくださる皆さまへの感謝を力に。" },
  ],
};

/* ---------- 主な実績（ハイライト） ---------- */

export const highlights: Highlight[] = [
  {
    year: 2025,
    competition: "インカレ（第52回全日本大学ローイング選手権大会）",
    event: "男子シングルスカル",
    result: "準優勝",
    athlete: "羽賀直喜",
    rank: "silver",
  },
  {
    year: 2025,
    competition: "東日本選手権",
    event: "男子シングルスカル",
    result: "優勝",
    athlete: "羽賀直喜",
    rank: "gold",
  },
  {
    year: 2025,
    competition: "理工系レガッタ",
    event: "男子シングルスカル・男子ダブルスカル",
    result: "優勝",
    rank: "gold",
  },
  {
    year: 2024,
    competition: "インカレ（第51回全日本大学ローイング選手権大会）",
    event: "男子シングルスカル",
    result: "6位入賞",
    athlete: "羽賀直喜",
    rank: "prize",
  },
  {
    year: 2024,
    competition: "東日本新人選手権",
    event: "女子シングルスカル",
    result: "決勝A 3位",
    athlete: "森原那英",
    rank: "bronze",
  },
  {
    year: 2022,
    competition: "東日本新人選手権",
    event: "男子シングルスカル",
    result: "全体3位",
    athlete: "羽賀直喜",
    rank: "bronze",
  },
];

/* ---------- 年度別 大会結果 ---------- */

export const seasonResults: SeasonResults[] = [
  {
    year: 2026,
    competitions: [
      {
        name: "第53回全日本大学ローイング選手権大会（インカレ）",
        date: "8/26〜8/30",
        venue: "戸田ボートコース",
        entries: [
          { event: "男子ダブルスカル", crew: "松岡亮汰／川喜多紘介", result: "Final C 1着", time: "7:18.21", highlight: true },
          { event: "男子舵手なしクォドルプル", crew: "渡部泰世／渡部雄斗／三浦優人／黒崎遼大", result: "Final E 1着", time: "6:49.42", highlight: true },
          { event: "男子ペア", crew: "鈴木心丈／後藤啓佑", result: "Final D 3着", time: "7:56.25" },
          { event: "男子シングルスカル", crew: "石﨑正悟", result: "Final F 4着", time: "8:13.33" },
        ],
      },
      {
        name: "第49回東日本新人選手権競漕大会",
        date: "10/10〜10/11",
        entries: [
          { event: "男子シングルスカル", crew: "椎名克仁", result: "Final A 5着" },
          { event: "男子ダブルスカル", crew: "橋口真明／中村健太郎", result: "Final A 5着" },
          { event: "男子舵手付きフォア", crew: "本間太陽／渡部雄斗／三浦優人／渡部泰世／後藤啓佑", result: "Final A 6着" },
          { event: "女子シングルスカル", crew: "鈴木陽莉", result: "Final A 出場" },
        ],
      },
      {
        name: "全日本新人ローイング選手権大会",
        date: "10/23〜10/25",
        entries: [
          { event: "男子舵手付きフォア", crew: "本間太陽／渡部雄斗／三浦優人／渡部泰世／後藤啓佑", result: "Final E 出場" },
        ],
      },
      {
        name: "戸田スプリント／クリスマスレガッタ",
        date: "11/22",
        note: "年内最後の大会として出場し、普段とは違うクルー・種目に挑戦しました。",
      },
    ],
  },
  {
    year: 2025,
    competitions: [
      {
        name: "第52回全日本大学ローイング選手権大会（インカレ）",
        date: "9/3〜9/7",
        venue: "戸田ボートコース",
        entries: [
          { event: "男子シングルスカル", crew: "羽賀直喜", result: "準優勝", time: "7:15.69", highlight: true },
          { event: "男子ダブルスカル", crew: "松岡亮汰／石﨑正悟", result: "準々決勝進出" },
        ],
      },
      {
        name: "オックスフォード盾レガッタ",
        date: "9/4〜9/7",
        entries: [
          { event: "男子エイト（混成）", crew: "青山学院大学・東京海洋大学との混成クルー", result: "決勝B組 3位" },
        ],
        note: "1年生4名が出場し、最終日まで進出しました。",
      },
      {
        name: "東日本新人選手権",
        date: "10/11〜10/12",
        entries: [
          { event: "男子舵手付きフォア", crew: "工藤楓雅／渡部雄斗／三浦優人／山下慧／橋口真明", result: "Final B 1着", highlight: true },
          { event: "男子シングルスカル", crew: "黒崎遼大", result: "Final B 2着" },
          { event: "男子シングルスカル", crew: "川喜多紘介", result: "Final B 3着" },
          { event: "女子シングルスカル", crew: "池田彩花", result: "Final B 4着" },
          { event: "男子ダブルスカル", crew: "後藤啓佑／渡部泰世", result: "Final C 6着" },
        ],
      },
      {
        name: "東日本選手権",
        entries: [{ event: "男子シングルスカル", crew: "羽賀直喜", result: "優勝", highlight: true }],
      },
      {
        name: "理工系レガッタ",
        date: "6月",
        entries: [
          { event: "男子シングルスカル", crew: "松岡亮汰", result: "優勝", highlight: true },
          { event: "男子ダブルスカル", crew: "羽賀直喜／喜多野龍之介", result: "優勝", highlight: true },
        ],
        note: "新入生にとって初めての大会となりました。",
      },
      {
        name: "国民スポーツ大会 関東ブロック大会",
        date: "7月",
        venue: "相模湖",
        entries: [
          { event: "男子舵手付きフォア", result: "出場" },
          { event: "男子シングルスカル", result: "出場" },
        ],
        note: "部員11名が大会運営スタッフとしても参加しました。",
      },
    ],
  },
  {
    year: 2024,
    competitions: [
      {
        name: "第51回全日本大学ローイング選手権大会（インカレ）",
        date: "9月",
        venue: "戸田ボートコース",
        entries: [{ event: "男子シングルスカル", crew: "羽賀直喜", result: "A決勝 6位入賞", highlight: true }],
        note: "男子ダブルスカル、男子舵手なしクォドルプル、女子ダブルスカルも出場しました。",
      },
      {
        name: "第47回東日本新人選手権",
        date: "秋",
        entries: [
          { event: "女子シングルスカル", crew: "森原那英", result: "決勝A 3位", highlight: true },
          { event: "男子舵手付きフォア", result: "決勝A 4位" },
          { event: "女子ダブルスカル", result: "決勝B 1位" },
        ],
      },
      {
        name: "お花見レガッタ",
        date: "4月",
        entries: [{ event: "4人クルー（千葉大学A）", result: "決勝A 3位" }],
      },
      {
        name: "全日本新人ローイング選手権大会",
        date: "10/18〜10/20",
        note: "シーズン最後の大会として出場しました。",
      },
      {
        name: "戸田スプリント（旧クリスマスレガッタ）",
        entries: [{ event: "エイト（混成）", crew: "青山学院大学との混成クルー", result: "3位" }],
      },
    ],
  },
  {
    year: 2022,
    competitions: [
      {
        name: "東日本新人選手権",
        date: "11月",
        entries: [{ event: "男子シングルスカル", crew: "羽賀直喜", result: "全体3位", highlight: true }],
        note: "1・2年生の4クルーが出場し、多くの1年生にとってデビュー戦となりました。",
      },
    ],
  },
];

/* ---------- 部の歴史（年表・創部100周年記念誌準拠） ---------- */

export const historyChapters: HistoryChapter[] = [
  {
    id: "ch1",
    number: "CHAPTER 01",
    title: "創部 〜千葉医科大学漕艇部の誕生〜",
    period: "1924 – 1960",
    subtitle: "隅田川の水面で始まった100年の物語と、戦時・空白の時代。",
    backdropSrc: "/images/history/1924.jpg",
  },
  {
    id: "ch2",
    number: "CHAPTER 02",
    title: "再興 〜千葉大学漕艇部の復活〜",
    period: "1961 – 1971",
    subtitle: "大先輩たちと学生の情熱で「銀ねず」のブレードが蘇り、江戸川へ。",
    backdropSrc: "/images/history/1972.jpg",
  },
  {
    id: "ch3",
    number: "CHAPTER 03",
    title: "エイトでオックスフォード盾へ",
    period: "1972 – 1987",
    subtitle: "念願のエイト出漕、江戸川艇庫の新築、そして部歌「弥生大河」誕生。",
    backdropSrc: "/images/history/1977.jpg",
  },
  {
    id: "ch4",
    number: "CHAPTER 04",
    title: "フォアでインカレへ",
    period: "1988 – 1999",
    subtitle: "小艇強化への転換と新艇「里見」導入。千葉大史上初のインカレ表彰台へ。",
    backdropSrc: "/images/history/1991_a.jpg",
  },
  {
    id: "ch5",
    number: "CHAPTER 05",
    title: "少数危機 〜白鬚会と共に繋いだ灯〜",
    period: "2000 – 2012",
    subtitle: "部員不足の苦難をOB・OGとの絆と艇庫環境の整備で乗り越えた時代。",
    backdropSrc: "/images/history/2006.jpg",
  },
  {
    id: "ch6",
    number: "CHAPTER 06",
    title: "少数精鋭、そして次の100年へ",
    period: "2013 – PRESENT",
    subtitle: "インカレでのメダルと準優勝、創部100周年を越え、単独エイト復活へ。",
    backdropSrc: "/images/history/2013.jpg",
  },
];

export const history: HistoryItem[] = [
  /* ===== 第1章 創部 (1924–1960) ===== */
  {
    year: 1924,
    chapter: "ch1",
    title: "千葉医科大学漕艇部 創部",
    description:
      "1924年、金虎雄・森本一善・朝岡唯夫らを中心に「千葉医科大学ボートクラブ」が誕生。翌1925年の第2回明治神宮競技大会（隅田川3,200m）にフォアで初出場すると、予選で優勝候補の日大を1尺差で撃破し、決勝でも1尺差の準優勝という快挙を達成しました。",
    details:
      "スクールカラーの「銀ねず」をブレードカラーに掲げた初陣の活躍を契機に、大学当局から正式承認され「千葉医科大学漕艇部」が発足。以来1世紀にわたり受け継がれる千葉大学ボート部の礎が築かれました。",
    major: true,
    image: {
      src: "/images/history/1924.jpg",
      alt: "1924年創部当時の千葉医科大学漕艇部 乗艇風景",
      caption: "創部期、水面を力強く漕ぎ進む先輩たち（1924年頃）",
      archival: true,
    },
  },
  {
    year: 1926,
    yearLabel: "1926–27",
    chapter: "ch1",
    title: "エイト初レース・関東インターカレッジ初出漕",
    description:
      "1926年の第3回明治神宮競技大会でエイトでの公式戦初出漕を達成。翌1927年には第7回関東大学選手権（インターカレッジ）にもエイトで初出場しました。",
    details:
      "創部間もない時期から花形種目であるエイトに挑み続け、強豪校がひしめく隅田川で「千葉医大ボート部」の名を広く知られる存在へと押し上げました。",
  },
  {
    year: 1942,
    yearLabel: "1942–60",
    chapter: "ch1",
    title: "戦時下の中断と空白の時代",
    description:
      "戦時中に多くの部員が戦地へ赴き活動が中断。戦後に一時「水上部」として活動したものの、1948年から1960年は休眠期となりました。",
    details:
      "この間に隅田川の護岸工事と戸田オリンピックコースの整備が進み、日本のボート界の中心は隅田川から戸田へと移行。白鬚橋近くにあった旧千葉医大艇庫も失われましたが、先輩方の誇りはOB会「白鬚会」の記憶として受け継がれました。",
  },

  /* ===== 第2章 再興 (1961–1971) ===== */
  {
    year: 1964,
    chapter: "ch2",
    title: "全学組織「千葉大学漕艇部」復活",
    description:
      "1961年からの3年間にわたる渡邊攻氏ら学生と戦前の大先輩たちの奔走が実を結び、1964年4月に全学組織としての「千葉大学漕艇部」復活第1回総会を開催。新艇ナックルフォア「MC001」とエイト「C801」を納艇し、伝統の「銀ねず」ブレードが蘇りました。",
    details:
      "部長には中山恒明教授が就任。翌1965年には市川・里見公園に艇を置いて江戸川での練習をスタートし、1966年から現在の拠点につながる松戸・江戸川での活動が本格化しました。",
    major: true,
  },
  {
    year: 1969,
    yearLabel: "1969–70",
    chapter: "ch2",
    title: "女子部創設・相模湖レガッタ優勝",
    description:
      "1969年、2名の部員（塚田あや子・吉田礼子）により女子部が創設。翌1970年には第13回全日本大学女子選手権に初出場し、秋の相模湖レガッタで優勝を果たしました。",
    details:
      "創部翌年には関東大学女子ローイングクラブ（KRC）にも加盟。男子部と肩を並べて江戸川で練習に励み、千葉大学漕艇部女子部の歴史を切り拓きました。",
  },

  /* ===== 第3章 エイトでオックスフォード盾へ (1972–1987) ===== */
  {
    year: 1972,
    chapter: "ch3",
    title: "復活後初のエイト出漕（オックスフォード盾）",
    description:
      "1972年8月、第12回オックスフォード盾レガッタ（戸田オリンピックコース）に、復活後の千葉大学漕艇部として初めて「エイト」（レース艇 C801）で出漕。先輩たちが夢見たエイトでの大舞台を実現しました。",
    details:
      "予選タイムは7分05秒3（3着）。この挑戦を皮切りに、千葉大学漕艇部は1970〜80年代にかけてエイトを軸に全国大会へ挑み続ける「エイト時代」へと突入します。",
    major: true,
    image: {
      src: "/images/history/1972.jpg",
      alt: "1972年 初めてオックスフォード盾レガッタにエイトで出漕したクルー",
      caption: "復活後初となるオックスフォード盾エイト出漕クルー（1972年）",
      archival: true,
    },
  },
  {
    year: 1973,
    chapter: "ch3",
    title: "オックスフォード盾準決勝進出＆相模湖レガッタ男女優勝",
    description:
      "第13回オックスフォード盾レガッタで男子エイト（レース艇「矢切」）が敗者復活1位から初の準決勝進出。さらに10月の相模湖レガッタでは男女アベック優勝を達成しました。",
    details:
      "女子部は補欠なしの1クルーぎりぎりの体制ながら、「勝ちたい」一心で漕ぎ切り共立女子大を抑えて優勝。男女ともに部の勢いを大きく加速させた一年となりました。",
    image: {
      src: "/images/history/1973.jpg",
      alt: "1973年 相模湖レガッタ男女優勝の集合写真",
      caption: "相模湖レガッタ男女アベック優勝を喜ぶ部員たち（1973年）",
      archival: true,
    },
  },
  {
    year: 1977,
    chapter: "ch3",
    title: "江戸川艇庫（松戸艇庫）新築・インカレ初出漕",
    description:
      "江戸川河川敷に待望の「江戸川艇庫（現在の松戸艇庫）」を新築。部員不足の苦境を乗り越え、舵手付きフォア「白龍」で第4回全日本大学選手権（インカレ）への初出漕も果たしました。",
    details:
      "それまでの仮設環境から自前の艇庫を手に入れたことで、練習と合宿の拠点が確立。現在の部員たちも受け継ぐ松戸艇庫の歴史は、この年から始まっています。",
    major: true,
    image: {
      src: "/images/history/1977.jpg",
      alt: "1977年 新築された江戸川艇庫（松戸艇庫）の外観",
      caption: "1977年に新築された江戸川艇庫（現在の松戸艇庫）",
      archival: true,
    },
  },
  {
    year: 1982,
    chapter: "ch3",
    title: "創部60周年・部歌「弥生大河」誕生・女子部復活",
    description:
      "東京駅八重洲で創部60周年祝賀会を開催し、早川和生氏作詞・本岡信祐（下條）氏作曲による部歌「弥生大河」が初披露。また4名の入部により6年ぶりに女子部が復活しました。",
    details:
      "西千葉キャンパスの部室も、思い出の詰まった木造旧部室「赤い扉」から新サークル会館へ移転。秋の全日本新人戦ではオール2年生のエイトクルーが東京大学をゴール前で差し切る快漕を見せました。",
    image: {
      src: "/images/history/1982.jpg",
      alt: "1982年 西千葉キャンパスの旧部室「赤い扉」での集合写真",
      caption: "1982年、移転直前の旧部室（「赤い扉」）に集う部員たち",
      archival: true,
    },
  },

  /* ===== 第4章 フォアでインカレへ (1988–1999) ===== */
  {
    year: 1988,
    chapter: "ch4",
    title: "「フォアでインカレへ」小艇主体への転換",
    description:
      "エイト中心の体制から、舵手付きフォアをはじめとする小艇で全国の上位を狙う戦略へと大きく舵を切りました。第15回インカレでは対抗舵手付きフォアが準決勝へ進出。",
    details:
      "部員数や練習環境を見据えた現実的かつ野心的な転換が功を奏し、翌年以降、千葉大学はフォア・ペア種目で戸田の強豪校と渡り合う実力校へと成長していきます。",
  },
  {
    year: 1991,
    chapter: "ch4",
    title: "戸田定期合宿で躍進・全日本＆インカレ準決勝進出",
    description:
      "戸田にアパートを借りて定期合宿を実施し、強豪校に対して名前負けしない意識改革を推進。第69回全日本選手権およびインカレの舵手付きフォアでともに準決勝進出を果たしました。",
    details:
      "冬場からのロング漕で鍛えたコンスタント力を武器に、水郷レガッタでは参加クルーが軒並み表彰台へ。東日本レガッタではNTT・警視庁に次ぐ3位に入り、次代の大躍進への土台を築きました。",
    image: {
      src: "/images/history/1991_a.jpg",
      alt: "1991年 第69回全日本選手権・第18回インカレで力漕する舵手付きフォア",
      caption: "戸田オリンピックコースで力漕する舵手付きフォア（1991年）",
      archival: true,
    },
  },
  {
    year: 1993,
    chapter: "ch4",
    title: "インカレペア5位入賞、そして「最後の単独エイト」",
    description:
      "第20回インカレで男子舵手なしペア（浅和・中山）が5位入賞、対抗フォア「伏姫」も準決勝進出。また同年のオックスフォード盾レガッタには千葉大学単独エイトが出漕しました。",
    details:
      "このオックスフォード盾レガッタのエイトが、千葉大学単独クルーとして全日本クラスの大会に出漕した最後のエイトとなりました。33年後の2026年に始動した「単独エイト復活プロジェクト」は、この日のバトンを再び繋ぐ挑戦でもあります。",
    image: {
      src: "/images/history/1993.jpg",
      alt: "1993年 艇庫前に集う千葉大学漕艇部員たち",
      caption: "艇庫前で撮影された1993年度の部員たち",
      archival: true,
    },
  },
  {
    year: 1994,
    chapter: "ch4",
    title: "千葉大学史上初のインカレ表彰台（M2+ 3位・M4+ 5位）",
    description:
      "現役部員と白鬚会（OB・OG会）の力を結集し、イタリア・フィリッピ社製の新艇舵手付きフォア「里見」を導入。第21回インカレで男子舵手付きペア（花岡・中村・杉村）が千葉大史上初のインカレ表彰台となる3位入賞、男子舵手付きフォア「里見」も順位決定戦1位・総合5位入賞（千葉大フォア史上最高成績）の快挙を成し遂げました。",
    details:
      "前哨戦の東日本選手権でも男子舵手付きペア優勝、男子舵手付きフォア準優勝（出場大学中トップ）と圧倒的な実力を発揮。現役部員のお歳暮梱包アルバイトと白鬚会の支援で手に入れた新艇が、千葉大ボート部の歴史に輝く1ページを刻みました。",
    major: true,
    images: [
      {
        src: "/images/history/1994_2plus.jpg",
        alt: "1994年 第21回インカレ 男子舵手付きペア3位（千葉大学史上初のインカレ表彰台）",
        caption: "インカレ 男子舵手付きペア3位 — 千葉大史上初のインカレ表彰台（1994年）",
        archival: true,
      },
      {
        src: "/images/history/1994_4plus.jpg",
        alt: "1994年 第21回インカレ 男子舵手付きフォア「里見」総合5位入賞クルー",
        caption: "新艇「里見」で挑んだ男子舵手付きフォア — 総合5位・歴代最高成績（1994年）",
        archival: true,
      },
    ],
  },
  {
    year: 1997,
    chapter: "ch4",
    title: "創部75周年記念祝賀パーティーと新藤杯の広がり",
    description:
      "創部75周年記念祝賀パーティーにOB・OGや現役ら約60名が集い、白鬚会より新艇「BOSO」が寄贈されました。新藤杯レガッタには地元の国府台高校ボート部を招待し地域交流を深めました。",
    details:
      "同年には男子ダブルスカルが千葉大レコードを更新し、女子ダブルスカルも東日本インカレでメダルを獲得。また約20年にわたり部を支えた廣橋亮部長が退任されるなど、一つの節目を迎えました。",
  },

  /* ===== 第5章 少数危機 (2000–2012) ===== */
  {
    year: 2000,
    yearLabel: "2000–02",
    chapter: "ch5",
    title: "少数危機の踏ん張りと創部80周年・矢切RC誕生",
    description:
      "部員数減少により対抗フォア編成すら難しい「少数危機」に直面しながらも、スカル種目でインカレ準決勝進出など少数の部員が部の灯を守り抜きました。",
    details:
      "2002年10月には江戸川艇庫で創部80周年記念パーティーを開催し、OBからの寄贈艇「岬」などを披露。さらに同年の卒業生を中心にOBクラブ「矢切ローイングクラブ」が発足し、卒業後もボートを漕ぎ続ける新たな文化が生まれました。",
  },
  {
    year: 2006,
    chapter: "ch5",
    title: "白鬚会との絆と1年生女子ダブルスカルの躍進",
    description:
      "OB・OGが集う新藤杯をはじめ白鬚会との強い結束に支えられながら活動。1年生女子ダブルスカル（大根千尋・五味なぎさ）がインカレ準決勝進出、全日本新人選手権でも予選1位通過・順位決定戦進出と大健闘しました。",
    details:
      "全日本新人選手権の予選では一橋大・東京大といった強豪校を抑えてトップでフィニッシュ。少人数でも着実に力を伸ばし、次世代へ希望を繋ぎました。",
    image: {
      src: "/images/history/2006.jpg",
      alt: "2006年 新藤杯でのOB・OGと現役部員の集合写真",
      caption: "新藤杯にて、白鬚会OB・OGと現役部員の集合写真（2006年）",
      archival: true,
    },
  },
  {
    year: 2009,
    chapter: "ch5",
    title: "江戸川艇庫の環境刷新（プレハブ増設・空調完備）",
    description:
      "白鬚会OB・OGの多大な尽力により、江戸川艇庫に休憩用プレハブ1棟とエアコンを増設。合宿や日々の練習を支える住環境が大きく改善されました。",
    details:
      "電気容量の増設や建築条件の課題を一つひとつ乗り越え、従来の居室を食事・ミーティング・学習に使えるリビングルームとして整備。艇庫入口に掲げられた「一漕入魂」の看板とともに、今の部員たちが活動する拠点の礎が整いました。",
  },

  /* ===== 第6章 少数精鋭・次の100年へ (2013–現在) ===== */
  {
    year: 2013,
    chapter: "ch6",
    title: "「少数精鋭」の幕開け・インカレ＆全日本新人準決勝",
    description:
      "少人数体制ながらも、首都大・早稲田理工との合同練習などで切磋琢磨。男子ダブルスカル（金子桂太・樋口庸介）がインカレ・全日本新人選手権ともに準決勝へ進出しました。",
    details:
      "他大学とのネットワークや積極的な新歓活動によって活気を取り戻し、2年後の歴史的なインカレメダル獲得へと繋がる「少数精鋭」の時代が幕を開けました。",
    image: {
      src: "/images/history/2013.jpg",
      alt: "2013年 戸田ボートコースでの部員集合写真",
      caption: "大会会場・戸田ボートコースでの部員たち（2013年）",
      archival: true,
    },
  },
  {
    year: 2015,
    chapter: "ch6",
    title: "21年ぶりのインカレメダル獲得（M2x 3位）",
    description:
      "武田泰明新監督のもと強化が進み、夏のインカレで対抗男子ダブルスカル（金子桂太・村井真也）が決勝進出・3位入賞。1994年以来21年ぶりとなる悲願のインカレメダルを千葉大学にもたらしました。",
    details:
      "元ラグビー日本代表トレーナーによる陸トレ指導や、静岡での高校生との合同合宿、オリンピック日本代表・武田大作氏との練習会などから大きな刺激を吸収。少数精鋭のチーム力で全国の表彰台を掴み取りました。",
    major: true,
    image: {
      src: "/images/history/2015_m2x.jpg",
      alt: "2015年 インカレ男子ダブルスカル3位 表彰台での集合写真（金子桂太・村井真也ほか）",
      caption: "インカレ 男子ダブルスカル3位 — 21年ぶりのメダル獲得（2015年）",
      archival: true,
    },
  },
  {
    year: 2019,
    chapter: "ch6",
    title: "創部95周年記念式典・新艇「九十九里」寄贈",
    description:
      "西千葉キャンパスけやき会館にて創部95周年記念祝賀会を開催。白鬚会よりフィリッピ社製ダブルスカル「九十九里」が寄贈され、令和の新たな幕開けを祝いました。",
    details:
      "大学祭出店でも過去最高クラスの売上を達成しConcept2エルゴバイクを導入するなど、100周年に向けた体制づくりを着実に進めました。",
    image: {
      src: "/images/history/2019.jpg",
      alt: "2019年 艇庫内でエルゴメータートレーニングに励む部員たち",
      caption: "艇庫内でのエルゴメータートレーニング風景（2019年）",
      archival: true,
    },
  },
  {
    year: 2020,
    yearLabel: "2020–21",
    chapter: "ch6",
    title: "コロナ禍の試練を乗り越え、次世代へ繋いだバトン",
    description:
      "新型コロナウイルス禍により対面練習や新歓、大会が相次いで制限される未曾有の危機に直面。部員の自宅へエルゴを配布してZoom合同トレーニングやオンライン新歓を実施し、部の活動を繋ぎ止めました。",
    details:
      "2021年には選手わずか2名という存続の危機を迎えながらも、秋の新入部員獲得や白鬚会寄贈のコースタル艇「Canoa」進水によって再び勢いを取り戻し、100周年世代へと確かなバトンを手渡しました。",
  },
  {
    year: 2024,
    chapter: "ch6",
    title: "創部100周年",
    description:
      "1924年の創部から100周年を迎え、OB・OGの皆さまを中心に記念祝賀会を開催。1世紀の歩みを記録した『創部100周年記念誌』を編纂し、翌年3月の総会でお披露目しました。",
    details:
      "競技面でも第51回インカレで羽賀直喜が男子シングルスカルA決勝6位入賞、第47回東日本新人選手権で森原那英が女子シングルスカル決勝A 3位と節目の年を鮮やかに飾りました。",
    major: true,
    image: {
      src: "/images/history/2024_100th.jpg",
      alt: "千葉大学漕艇部創部100周年記念祝賀会 集合写真",
      caption: "世代を超えて一堂に会した「千葉大学漕艇部創部100周年記念祝賀会」（2024年）",
    },
  },
  {
    year: 2025,
    chapter: "ch6",
    title: "インカレ 男子シングルスカル準優勝",
    description:
      "第52回全日本大学ローイング選手権大会（インカレ）で、羽賀直喜が男子シングルスカル準優勝（7:15.69）の快挙を達成。東日本選手権優勝、理工系レガッタ男子1x・2x優勝など、全国の舞台で千葉大学の名を高らかに刻みました。",
    details:
      "オックスフォード盾レガッタでも青山学院大・東京海洋大との混成エイトで決勝B組3位。初心者から始めた選手たちが全国の頂点に迫る力を証明し、101年目のチームに大きな誇りをもたらしました。",
    major: true,
    image: {
      src: "/images/events/intercollege/09.jpg",
      alt: "第52回インカレ 男子シングルスカル準優勝の表彰台で銀メダルを掲げる羽賀直喜選手",
      caption: "第52回インカレ 男子シングルスカル準優勝・表彰台（羽賀直喜）",
    },
  },
  {
    year: 2026,
    chapter: "ch6",
    title: "約30年ぶりの単独エイト復活プロジェクト始動",
    description:
      "1993年以来、約30年ぶりとなる「千葉大学単独エイト」の復活を目指し、自チームのエイト艇保有に向けたプロジェクトが始動。Giving Campaign 2026では応援投票1,507票・学内連合3位という温かいご声援をいただきました。",
    details:
      "現在16名の部員が松戸艇庫を拠点に切磋琢磨し、第53回インカレでは男子ダブルスカル・男子クォドルプルが順位決定戦1着、東日本新人選手権では4クルーがFinal A進出。先輩方が繋いできた100年の軌跡を胸に、次の世紀へ漕ぎ出しています。",
    major: true,
    image: {
      src: "/images/history/2026_eight.jpg",
      alt: "THE EIGHT REVIVAL — 100年の軌跡、次なる悲願へ。千葉大学漕艇部エイト復活プロジェクト",
      caption: "「THE EIGHT REVIVAL」— 単独エイト復活プロジェクト公式ビジュアル",
    },
  },
];

/* ---------- 年間スケジュール ---------- */

const makeEventPhotos = (
  slug: string,
  title: string,
  order: number[],
  portraits: number[] = [],
): SchedulePhoto[] =>
  order.map((n, idx) => ({
    src: `/images/events/${slug}/${String(n).padStart(2, "0")}.jpg`,
    alt: `${title}の写真 ${idx + 1}`,
    ...(portraits.includes(n) ? { portrait: true } : {}),
  }));

export const schedule: ScheduleItem[] = [
  {
    month: "1月",
    title: "初漕ぎ・新年会",
    description: "OB・OGの皆さまとエイトに乗艇し、新年のスタートを切ります。",
    details: [
      {
        text: "新年最初の乗艇行事です。OB・OGの皆さまと一緒にエイトに乗り、その後は新年会で交流を深めます。先輩方とのつながりを感じながら、一年のスタートを切ります。",
      },
    ],
    kind: "event",
    photos: makeEventPhotos("hatsukogi", "初漕ぎ・新年会", [1, 3, 2], [2]),
  },
  {
    month: "3月",
    title: "総会・懇親会",
    description: "現役部員とOB・OGが集まり、前年度の振り返りと懇親を行います。",
    details: [
      {
        text: "現役部員とOB・OGの皆さまが集まる行事です。前半は総会で前年度の活動や予算を振り返り、後半は懇親会で世代を超えた交流を行います。",
      },
    ],
    kind: "event",
    photos: makeEventPhotos("sokai", "総会・懇親会", [5, 3, 4, 6, 1, 2], [2]),
  },
  {
    month: "4〜5月",
    title: "新歓活動",
    description: "土日を中心にボート体験会を開催し、新しい仲間を迎えます。",
    details: [
      {
        text: "新しい仲間を迎える時期です。土日を中心にボート体験会を開催し、選手・マネージャーともに募集しています。ボート未経験者も大歓迎です。",
      },
    ],
    kind: "recruit",
    photos: makeEventPhotos("shinkan", "新歓活動", [8, 2, 3, 5, 1, 6, 7, 4], [1, 4, 6, 7]),
  },
  {
    month: "4月",
    title: "お花見レガッタ",
    description: "冬のトレーニングの成果を試す、シーズン序盤の大会です。",
    details: [
      {
        text: "シーズン序盤の大会です。冬のトレーニングの成果を試しながら、本格的なシーズンに向けてクルーの状態を確認します。",
      },
    ],
    kind: "race",
    photos: makeEventPhotos("ohanami", "お花見レガッタ", [2, 1, 3, 4]),
  },
  {
    month: "6月",
    title: "理工系レガッタ／新歓コンパ",
    description: "新入生の初大会と、新入部員を迎える歓迎会を行います。",
    details: [
      {
        heading: "理工系レガッタ",
        text: "新入生にとって初めての大会です。入部して間もない1年生が、先輩たちと一緒にレースの緊張感や楽しさを経験します。2025年は男子シングルスカルと男子ダブルスカルで優勝しました。",
      },
      {
        heading: "新歓コンパ",
        text: "新入部員を迎える歓迎会です。新入生が自己紹介や今後の抱負を語り、OBの方からお話をいただくなど、部の一員としての第一歩を踏み出します。",
      },
    ],
    kind: "race",
    photos: makeEventPhotos("rikokei", "理工系レガッタ／新歓コンパ", [1, 6, 7, 2, 3, 4, 5], [5]),
  },
  {
    month: "7月下旬〜8月",
    title: "夏合宿",
    description: "インカレに向けて、数日間集中的に漕ぎ込む合宿です。",
    details: [
      {
        text: "インカレに向けて集中的に練習する合宿です。宮城県の長沼ボート場や岐阜県の川辺漕艇場などで数日間漕ぎ込み、クルーの完成度を高めます。",
      },
    ],
    kind: "camp",
    photos: makeEventPhotos("natsugasshuku", "夏合宿", [11, 8, 7, 1, 2, 3, 9, 10, 4, 5, 6], [3, 4, 6]),
  },
  {
    month: "8月",
    title: "インカレ直前合宿（戸田）",
    description: "大会会場の戸田ボートコースで最終調整を行います。",
    details: [
      {
        text: "大会会場である戸田ボートコースに入り、レースに向けた最終調整を行います。OB・OGの皆さまからの差し入れや応援も、選手の大きな力になります。",
      },
    ],
    kind: "camp",
    photos: makeEventPhotos("intercollege-camp", "インカレ直前合宿（戸田）", [1, 2, 3, 5, 4, 6], [4, 6]),
  },
  {
    month: "8月下旬〜9月",
    title: "インカレ（全日本大学ローイング選手権大会）",
    description: "全国の大学が集まる、年間最大の目標大会です。",
    details: [
      {
        text: "全国の大学が集まる、年間最大の目標大会です。2025年は男子シングルスカルで準優勝を果たしました。一年間の練習の成果を、全国の舞台で発揮します。",
      },
    ],
    kind: "race",
    featured: true,
    photos: makeEventPhotos("intercollege", "インカレ（全日本大学ローイング選手権大会）", [1, 2, 4, 9, 5, 6, 7, 8, 3], [5]),
  },
  {
    month: "10月",
    title: "東日本新人選手権／全日本新人選手権",
    description: "1・2年生を中心とした新人戦に挑戦します。",
    details: [
      {
        text: "1・2年生を中心とした新人戦です。次世代を担う選手たちが、東日本、そして全国のライバルと競い合い、経験を積みます。",
      },
    ],
    kind: "race",
    photos: makeEventPhotos("shinjin", "東日本新人選手権／全日本新人選手権", [3, 1, 2, 4, 5, 6]),
  },
  {
    month: "10月下旬〜11月",
    title: "千葉大祭出店",
    description: "大学祭で「Rowing Napolitan」としてナポリタンを販売します。",
    details: [
      {
        text: "大学祭で「Rowing Napolitan」としてナポリタンを販売します。部員みんなで準備から販売まで行い、来場者の皆さまと交流する、部の恒例イベントです。",
      },
    ],
    kind: "event",
    photos: makeEventPhotos("chibadaisai", "千葉大祭出店", [2, 3, 1, 4, 5, 6, 7], [6]),
  },
  {
    month: "11月",
    title: "市川杯",
    description: "OB・OGの皆さまと江戸川でエイトに乗艇する交流会です。",
    details: [
      {
        text: "OB・OGの皆さまとの交流会です。江戸川で一緒にエイトに乗艇し、恒例の豚汁や手作りおにぎりを囲みながら、世代を超えたつながりを深めます。",
      },
    ],
    kind: "event",
    photos: makeEventPhotos("ichikawa-cup", "市川杯", [9, 6, 1, 2, 10, 3, 4, 5, 7, 8]),
  },
  {
    month: "11月",
    title: "戸田スプリント",
    description: "普段とは違うクルー・種目にも挑戦する年内最後の大会です。",
    details: [
      {
        text: "年内最後の大会です。普段とは違うクルーや種目にも挑戦し、シーズンの締めくくりとしてレースを楽しみます。",
      },
    ],
    kind: "race",
    photos: makeEventPhotos("toda-sprint", "戸田スプリント", [2, 1, 3, 4, 5, 6, 7, 8, 9]),
  },
  {
    month: "12月",
    title: "クリスマスパーティー／オフシーズン",
    description: "一年を締めくくるイベントの後、冬の陸上トレーニングへ入ります。",
    details: [
      {
        text: "ビンゴ大会やプレゼント交換で一年を締めくくります。その後はオフシーズンに入り、陸上トレーニングを中心に、来シーズンに向けた体づくりを行います。",
      },
    ],
    kind: "off",
    photos: makeEventPhotos("christmas", "クリスマスパーティー／オフシーズン", [4, 5, 1, 2, 3, 7, 8, 9, 6], [3, 5, 6]),
  },
];

/* ---------- 部員紹介（名簿・部員写真・詳細プロフィール準拠・全16名） ---------- */

export const members: Member[] = [
  {
    name: "黒崎 遼大",
    kana: "くろさき りょうた",
    role: "主将",
    officer: true,
    grade: "3年",
    faculty: "工学部",
    department: "工学部 総合工学科 共生応用化学コース",
    highSchool: "岡山県立岡山操山高等学校",
    sportsHistory: "空手（5歳〜中3）・ボート部（高校3年間）",
    bio: "5歳の頃から中3まで空手をしており、高校では3年間ボートをしていました。主将としてチームを引っ張り、精一杯頑張ります！",
    image: { src: "/images/members/kurosaki.jpg", alt: "黒崎 遼大", position: "50% 26%" },
  },
  {
    name: "川喜多 紘介",
    kana: "かわきた こうすけ",
    role: "副代表",
    officer: true,
    grade: "3年",
    faculty: "園芸学部",
    department: "園芸学部 緑地環境学科",
    highSchool: "津高校",
    sportsHistory: "サッカー（高校まで）",
    bio: "高校までサッカーをやっていました。2年からの入部ですが、結果を残せるよう精一杯頑張ります！",
    image: { src: "/images/members/kawakita.jpg", alt: "川喜多 紘介", position: "48% 22%" },
  },
  {
    name: "渡部 雄斗",
    kana: "わたべ ゆうと",
    role: "副代表",
    officer: true,
    grade: "2年",
    faculty: "国際教養学部",
    department: "国際教養学部 国際教養学科",
    sportsHistory: "カヌー部（高校）",
    hobbies: "洋楽を聴くこと",
    bio: "高校ではカヌー部に所属し、大学からボート部に転向。大学に入って趣味の合う仲間が増えて喜んでいます（他人に心を開くまでは少し長め）。カヌーで培った経験をボートに活かして、結果を残せるよう頑張ります！",
    image: { src: "/images/members/watanabe-yuto.jpg", alt: "渡部 雄斗", position: "50% 50%" },
  },
  {
    name: "渡部 泰世",
    kana: "わたなべ たいせい",
    role: "主務",
    officer: true,
    grade: "2年",
    faculty: "国際教養学部",
    department: "国際教養学部",
    sportsHistory: "水泳（高校まで13年間）",
    bio: "高校まで13年間水泳をしていました。ボートは大学から始めたので、めっちゃ頑張りたいです！よろしくお願いします！",
    image: { src: "/images/members/watanabe-taisei.jpg", alt: "渡部 泰世", position: "52% 28%" },
  },
  {
    name: "三浦 優人",
    kana: "みうら ゆうと",
    role: "会計",
    officer: true,
    grade: "2年",
    faculty: "法政経学部",
    department: "法政経学部",
    sportsHistory: "野球（小・中・高）",
    hobbies: "美味しい店を見つけること（好物：ハンバーグ）",
    bio: "小中高で野球をやってきて、野球で鍛えた根性で頑張ります！楽しみながら切磋琢磨していきたいです！",
    image: { src: "/images/members/miura.jpg", alt: "三浦 優人", position: "50% 62%" },
  },
  {
    name: "藤井 心遥",
    kana: "ふじい こはる",
    role: "部員",
    grade: "3年",
    faculty: "文学部",
    department: "文学部 人文学科 日本・ユーラシア文化コース",
    highSchool: "福岡県立小倉南高等学校",
    sportsHistory: "バレー部（中・高）",
    bio: "中高バレー部でポテンシャルはピカイチ！愛嬌全開の愛されキャラで、その場にいるだけでみんなが明るくなります。やる気なら誰にも負けません！",
    image: { src: "/images/members/fujii.jpg", alt: "藤井 心遥", position: "50% 42%" },
  },
  {
    name: "工藤 楓雅",
    kana: "くどう ふうが",
    role: "部員",
    grade: "3年",
    faculty: "教育学部",
    department: "教育学部 小学校コース 理科選修",
    highSchool: "青森高校",
    sportsHistory: "野球部（小・中）・ボート部（高校）",
    bio: "標準語未履修。小中では野球部、高校ではボート部に所属していました。初心を忘れず頑張ります！",
    image: { src: "/images/members/kudo.jpg", alt: "工藤 楓雅", position: "50% 58%", cardScale: 1.25 },
  },
  {
    name: "石井 朝陽",
    kana: "いしい あさひ",
    role: "部員",
    grade: "3年",
    faculty: "理学部",
    department: "理学部 生物学科",
    highSchool: "成田高校",
    bio: "元漕手　現マネージャー(?)\n成田が生んでしまった変わり者。石井朝陽を“石井朝陽”以外の言葉で形容するのは不可能に等しい。\n通常の練習では激レアキャラクターと化しているが、合宿やイベント事には必ず駆けつける。",
    image: { src: "/images/members/ishii.jpg", alt: "石井 朝陽", position: "50% 35%" },
  },
  {
    name: "後藤 啓佑",
    kana: "ごとう けいすけ",
    role: "部員",
    grade: "2年",
    faculty: "理学部",
    department: "理学部 化学科",
    highSchool: "攻玉社高校",
    sportsHistory: "空手（幼稚園〜小6）",
    hobbies: "サイクリング",
    bio: "趣味はサイクリングです。幼稚園から小6まで空手をやっていました！",
    image: { src: "/images/members/goto.jpg", alt: "後藤 啓佑", position: "50% 22%" },
  },
  {
    name: "橋口 真明",
    kana: "はしぐち まさはる",
    role: "部員",
    grade: "2年",
    faculty: "法政経学部",
    department: "法政経学部",
    highSchool: "宮崎大宮高校",
    sportsHistory: "野球・水泳・卓球など",
    hobbies: "カラオケ・ランニング・読書・散歩（好物：ナス・カツオ）",
    bio: "これまで野球、水泳、卓球などいろんなスポーツを経験してきました。大学ではそこにボートが加わります。戸田住みの利点を活かしてボートを極めようと思います。未経験ですが結果を出せるよう楽しみながら頑張ります！",
    image: { src: "/images/members/hashiguchi.jpg", alt: "橋口 真明", position: "50% 28%" },
  },
  {
    name: "増子 歩美",
    role: "部員",
    grade: "2年",
    faculty: "国際教養学部",
    department: "国際教養学部",
    highSchool: "新潟高校",
    sportsHistory: "ボート部（高校）",
    bio: "2年から入部して漕手復帰！高校ボート部で培った経験と情熱を胸に、仲間とともに再び水上へ挑みます！",
    image: { src: "/images/members/mashiko.jpg", alt: "増子 歩美", position: "47% 60%", cardScale: 1.32 },
  },
  {
    name: "渡邊 結衣",
    kana: "わたなべ ゆい",
    role: "部員",
    grade: "1年",
    faculty: "園芸学部",
    department: "園芸学部 緑地環境学科",
    highSchool: "新潟高等学校",
    hobbies: "平日の朝極限まで寝るためのお弁当の作り置き",
    bio: "趣味は平日の朝極限まで寝るためのお弁当の作り置きです。ボート部でもいっぱいご飯作ります！",
    image: { src: "/images/members/watanabe-yui.jpg", alt: "渡邊 結衣", position: "68% 82%" },
  },
  {
    name: "鈴木 陽莉",
    kana: "すずき ひまり",
    role: "部員",
    grade: "1年",
    faculty: "園芸学部",
    department: "園芸学部 緑地環境学科",
    highSchool: "千葉東高校",
    sportsHistory: "剣道（8年間）",
    hobbies: "散歩・食べること",
    bio: "散歩と食べることが大好きです。8年間剣道で鍛えた根性でがんばります！",
    image: { src: "/images/members/suzuki.jpg", alt: "鈴木 陽莉", position: "50% 45%" },
  },
  {
    name: "本間 太陽",
    kana: "ほんま たいよう",
    role: "部員",
    grade: "1年",
    faculty: "教育学部",
    department: "教育学部 中学校コース 数学科",
    highSchool: "新潟高校",
    bio: "4年間よろしくお願いします！",
    image: { src: "/images/members/honma.jpg", alt: "本間 太陽", position: "52% 48%" },
  },
  {
    name: "椎名 克人",
    kana: "しいな かつひと",
    role: "部員",
    grade: "1年",
    faculty: "工学部",
    department: "工学部 機械工学",
    highSchool: "県立船橋高校",
    bio: "デカい筋肉を手に入れたい！",
    image: { src: "/images/members/shiina.jpg", alt: "椎名 克人", position: "55% 28%" },
  },
  {
    name: "中村 健太郎",
    kana: "なかむら けんたろう",
    role: "部員",
    grade: "1年",
    faculty: "工学部",
    department: "工学部 総合工学科（機械工学コース）",
    highSchool: "利晶学園大阪立命館高校",
    sportsHistory: "野球（中学）",
    bio: "中学は野球をしていました。久しぶりの運動なので、体力づくりから頑張りたいです。よろしくお願いします！",
    image: { src: "/images/members/nakamura.jpg", alt: "中村 健太郎", position: "50% 42%" },
  },
];

/* ---------- 入部・見学 ---------- */

export const recruitPhotos: RecruitPhoto[] = [
  {
    id: "exchange",
    title: "新歓交流",
    caption:
      "みんなでご飯を囲んだり、ビンゴ大会で盛り上がったりと、新入生と部員が楽しく交流できる時間を用意しています。部活のことだけでなく、大学生活や授業の相談も気軽に話せる温かい雰囲気です。",
    image: {
      src: "/images/recruit/shinkan-koryu.jpg",
      alt: "新歓交流で笑顔を見せる部員と新入生たち",
    },
  },
  {
    id: "rowing",
    title: "ボート体験",
    caption:
      "実際にボートに乗って江戸川の水面へ漕ぎ出します。先輩部員が一緒に乗艇して基礎からサポートするので、未経験の方でも安心して水上の爽快感を体験できます。",
    image: {
      src: "/images/recruit/boat-experience.jpg",
      alt: "新歓のボート体験で江戸川の水面を進む新入生と部員",
    },
  },
  {
    id: "ergo",
    title: "エルゴ体験",
    caption:
      "ローイングマシン（エルゴメーター）を使って、陸上でボートの動きを気軽に体験できます。みんなでタイムを競ったりフォームを教わったりしながら、楽しく体を動かせます。",
    image: {
      src: "/images/recruit/ergo-experience.jpg",
      alt: "艇庫内でエルゴメーターを体験する新入生と部員",
    },
  },
];

export const recruitPoints = [
  {
    title: "仲間と深まる艇庫生活",
    text: "練習や合宿を通して仲間と寝食を共にする艇庫生活で、一生の絆が深まります。今この時しか過ごせないかけがえのない日々が、ここにあります。",
  },
  { title: "初心者から全国へ", text: "経験がなくても、努力次第でインカレなど全国の舞台を目指せます。" },
  { title: "週末中心の練習", text: "練習は毎週土・日曜日（夏休みは週5日）。学業との両立もしやすい環境です。" },
  { title: "100年の絆", text: "1924年創部。OB・OGとのつながりが、日々の活動を支えています。" },
];

export const recruitSteps = [
  { title: "Instagram DM またはメールで連絡", text: "新歓Instagramへのメッセージ、またはメールで「見学したい」と気軽にご連絡ください。" },
  { title: "日程の調整", text: "部員からご返信し、見学・体験会の日時と集合場所をご案内します。" },
  { title: "松戸艇庫で見学", text: "艇庫や練習の様子を見学。部員と話しながら、部の雰囲気を感じてください。" },
  { title: "ボートに試乗", text: "実際にボートやエルゴ（ローイングマシン）を体験。初めてでも部員がサポートします。" },
  { title: "入部", text: "「やってみたい！」と思ったら入部。選手・マネージャーどちらも大歓迎です。" },
];

export const faqs: FAQ[] = [
  {
    q: "ボート未経験・運動経験がなくても大丈夫ですか？",
    a: "大丈夫です。ボート競技は多くの選手が大学から始める競技で、部員のほとんどが未経験からのスタートです。基礎から段階的に練習するので、体力に自信がない方も安心してください。",
  },
  {
    q: "練習日と練習場所を教えてください。",
    a: "練習は毎週土・日曜日で、夏休み期間は週5日です。練習場所は千葉大学松戸艇庫（千葉県松戸市栄町西5丁目1310）で、江戸川で練習しています。",
  },
  {
    q: "アルバイトや学業と両立できますか？",
    a: "練習は基本的に土・日曜日のため、平日は授業や研究、アルバイトに時間を使えます。試験期間などは部員同士で相談しながら、無理なく続けられるようにしています。",
  },
  {
    q: "マネージャーはどんな仕事をしますか？",
    a: "練習や大会のサポート、合宿での食事づくりなど、部の活動を幅広く支える大切な役割です。男女・学年を問わず募集しています。",
  },
  {
    q: "2年生以上でも入部できますか？",
    a: "はい。選手・マネージャーともに、男女・学年を問わず募集しています。",
  },
  {
    q: "見学に必要な持ち物はありますか？",
    a: "動きやすい服装、タオル、飲み物があれば十分です。試乗する場合は濡れてもよい服装・着替えがあると安心です。詳細は日程調整の際にご案内します。",
  },
  {
    q: "費用はどのくらいかかりますか？",
    a: "部費や合宿費などについては、見学時やDMでお気軽にお尋ねください。部員が詳しくご説明します。",
  },
];

/* ---------- ご支援 ---------- */

export const support = {
  giving: {
    title: "Giving Campaign 2026",
    votes: 1507,
    rank: "学内連合3位",
    text: "2026年のGiving Campaignでは、応援投票1,507票をいただき、学内連合3位となりました。いただいたご支援は、ボートの整備や練習環境の向上に活用させていただいています。2027年も参加を予定しています。",
  },
  eight: {
    title: "単独エイト復活プロジェクト",
    years: 30,
    text: "現在、エイト艇は他大学からお借りしている状況です。約30年ぶりの単独エイト復活を目指し、自チームのエイト艇保有に向けたプロジェクトに挑戦しています。",
    links: [
      { label: "プロジェクト詳細ページ", href: "https://chibaunivpj.jimdofree.com/" },
    ],
  },
  image: { alt: "支援セクション写真：エイトでの練習風景、またはOB・OGとの集合写真（4:3）" } as ImageSlot,
};

/* ---------- お知らせ ---------- */

export const newsCategories: NewsCategory[] = ["大会", "新歓", "活動報告", "ご支援"];

export const news: NewsArticle[] = [
  {
    id: "shinkan-boat-experience",
    title: "【新入生の皆さまへ】新歓・ボート体験会のご案内",
    date: "2026-12-10",
    category: "新歓",
    excerpt:
      "春の新歓期間に、松戸艇庫でボート体験会を開催予定です。未経験の方も大歓迎。日程は新歓Instagramで随時お知らせします。",
    image: { src: "/images/events/shinkan/08.jpg", alt: "新歓活動で集まった部員と新入生の集合写真" },
    body: [
      { type: "p", text: "千葉大学体育会漕艇部では、毎年4月から5月にかけての新歓期間に、松戸艇庫でボート体験会を開催しています。実際にボートに乗って江戸川の水面を進む爽快感を、ぜひ体験してください。" },
      { type: "h2", text: "こんな方を待っています" },
      {
        type: "ul",
        items: [
          "大学で新しいことに挑戦したい方",
          "未経験から全国の舞台を目指してみたい方",
          "選手を支えるマネージャーに興味がある方",
          "男女・学年は問いません",
        ],
      },
      { type: "h2", text: "参加方法" },
      { type: "p", text: "新歓Instagram（@chibarowing_shinkan2026）へのDM、または公式メールアドレス（chiba-rowing@hotmail.co.jp）までご連絡ください。メールの場合は「氏名・学部学科・希望日」をご記入ください。" },
      { type: "p", text: "体験会の具体的な日程は、決まり次第、新歓Instagramでお知らせします。見学のみの参加も大歓迎です。" },
      { type: "link", label: "新歓Instagramを見る", href: "https://www.instagram.com/chibarowing_shinkan2026" },
    ],
  },
  {
    id: "ichikawa-cup-2026",
    title: "市川杯を開催しました",
    date: "2026-11-22",
    category: "活動報告",
    excerpt:
      "11月21日、OB・OGの皆さまと江戸川でエイトに乗艇する恒例の交流会「市川杯」を開催しました。",
    image: { src: "/images/events/ichikawa-cup/09.jpg", alt: "市川杯で江戸川を漕ぐエイト艇" },
    body: [
      { type: "p", text: "11月21日、OB・OGの皆さまとの交流会「市川杯」を開催しました。毎年多くのOB・OGの皆さまにご参加いただいている、漕艇部恒例の行事です。" },
      { type: "p", text: "当日は江戸川で現役部員とOB・OGが一緒にエイトに乗艇し、世代を超えてボートを漕ぐ時間を楽しみました。乗艇後は、恒例の豚汁と手作りおにぎりを囲んで交流を深めました。" },
      { type: "p", text: "ご参加いただいたOB・OGの皆さま、誠にありがとうございました。今後とも温かいご支援をよろしくお願いいたします。" },
    ],
  },
  {
    id: "giving-campaign-2026-thanks",
    title: "Giving Campaign 2026 ご支援の御礼",
    date: "2026-11-07",
    category: "ご支援",
    excerpt:
      "Giving Campaign 2026では、応援投票1,507票をいただき、学内連合3位となりました。温かいご支援に心より御礼申し上げます。",
    image: { src: "/images/events/giving-campaign/01.jpg", alt: "Giving Campaign 2026 千葉大学漕艇部ビジュアル" },
    body: [
      { type: "p", text: "10月16日から10月25日まで実施された「Giving Campaign 2026」において、たくさんの応援をいただき、誠にありがとうございました。" },
      {
        type: "table",
        head: ["項目", "結果"],
        rows: [
          ["応援投票数", "1,507票"],
          ["順位", "学内連合 3位"],
        ],
      },
      { type: "p", text: "いただいたご支援は、ボートの整備や練習環境の向上に活用させていただきます。老朽化が進む艇や道具を大切に整備しながら、より良い環境で競技に打ち込んでまいります。" },
      { type: "p", text: "2027年もGiving Campaignへの参加を予定しております。引き続き、温かいご声援をよろしくお願いいたします。" },
    ],
  },
  {
    id: "intercollege-2026-results",
    title: "第53回全日本大学ローイング選手権大会（インカレ）結果報告",
    date: "2026-09-04",
    category: "大会",
    excerpt:
      "8月26日〜30日に戸田ボートコースで開催されたインカレに4クルーが出場。男子ダブルスカル・男子舵手なしクォドルプルが順位決定戦で1着となりました。",
    image: { src: "/images/events/intercollege/01.jpg", alt: "インカレ 戸田ボートコースで力漕するクルー" },
    body: [
      { type: "p", text: "8月26日から30日にかけて戸田ボートコースで開催された「第53回全日本大学ローイング選手権大会」に、千葉大学から4クルーが出場しました。結果は以下のとおりです。" },
      {
        type: "table",
        head: ["種目", "クルー", "結果"],
        rows: [
          ["男子ダブルスカル", "松岡亮汰／川喜多紘介", "Final C 1着（7:18.21）"],
          ["男子舵手なしクォドルプル", "渡部泰世／渡部雄斗／三浦優人／黒崎遼大", "Final E 1着（6:49.42）"],
          ["男子ペア", "鈴木心丈／後藤啓佑", "Final D 3着（7:56.25）"],
          ["男子シングルスカル", "石﨑正悟", "Final F 4着（8:13.33）"],
        ],
      },
      { type: "p", text: "大会期間中は、OB・OGの皆さまをはじめ多くの方々から温かいご声援や差し入れをいただきました。心より御礼申し上げます。" },
      { type: "p", text: "この経験を糧に、来シーズンのさらなる飛躍を目指して練習に励んでまいります。今後とも応援よろしくお願いいたします。" },
    ],
  },
  {
    id: "eight-revival-project",
    title: "約30年ぶりの単独エイト復活プロジェクトに挑戦します",
    date: "2026-07-04",
    category: "ご支援",
    excerpt:
      "自チームのエイト艇保有を目指し、約30年ぶりの単独エイト復活に向けたプロジェクトをスタートしました。",
    image: { src: "/images/events/hatsukogi/03.jpg", alt: "エイト艇に乗艇する千葉大学漕艇部クルー" },
    body: [
      { type: "p", text: "千葉大学体育会漕艇部は、約30年ぶりとなる「単独エイト」の復活を目指すプロジェクトに挑戦します。" },
      { type: "h2", text: "プロジェクトの背景" },
      { type: "p", text: "エイトは、8人の漕手と1人のコックスが乗り込む、ボート競技の花形種目です。現在、漕艇部には自前のエイト艇がなく、他大学からお借りして乗艇している状況です。" },
      { type: "p", text: "創部100周年を越え、次の100年へ。自分たちのエイトで、千葉大学単独のクルーとしてレースに挑むことが私たちの目標です。" },
      { type: "h2", text: "ご支援のお願い" },
      { type: "p", text: "プロジェクトの詳細は下記ページをご覧ください。皆さまの温かいご支援・ご声援を、心よりお願い申し上げます。" },
      { type: "link", label: "プロジェクト詳細ページを見る", href: "https://chibaunivpj.jimdofree.com/" },
    ],
  },
];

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
