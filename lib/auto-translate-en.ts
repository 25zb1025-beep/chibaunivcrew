import {
  findCaptainMemberIndex,
  type Competition,
  type FAQ,
  type HeroSlide,
  type Highlight,
  type HistoryChapter,
  type HistoryItem,
  type HistoryPhoto,
  type ImageSlot,
  type Member,
  type NewsArticle,
  type NewsBlock,
  type NewsPhoto,
  type RecruitPhoto,
  type ResultEntry,
  type ScheduleItem,
  type SeasonResults,
  type SiteData,
  type SiteLayoutConfig,
} from "@/lib/data";

export type TranslationProvider = "gemini" | "deepl" | "mymemory" | "dictionary" | "none";

export type AutoTranslateSummary = {
  provider: TranslationProvider;
  translatedCount: number;
  reusedCount: number;
  warning?: string;
};

export function getConfiguredTranslationProvider(): "gemini" | "deepl" | "free" {
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.DEEPL_API_KEY?.trim()) return "deepl";
  return "free";
}

const JP_CHAR_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

function hasJapanese(text?: string | null): boolean {
  return Boolean(text && JP_CHAR_RE.test(text));
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/* ---------- 固定用語の完全一致辞書（API呼び出しゼロで即訳） ---------- */

const EXACT_DICT: Record<string, string> = {
  // 学年
  "1年": "1st Year",
  "2年": "2nd Year",
  "3年": "3rd Year",
  "4年": "4th Year",
  "5年": "5th Year",
  "6年": "6th Year",
  "M1": "Master's 1st Year",
  "M2": "Master's 2nd Year",
  "修士1年": "Master's 1st Year",
  "修士2年": "Master's 2nd Year",
  // 役職
  "主将": "Captain",
  "副将": "Vice Captain",
  "副代表": "Vice Captain",
  "主務": "General Manager",
  "副務": "Assistant Manager",
  "会計": "Treasurer",
  "広報": "PR Officer",
  "新歓隊長": "Recruitment Lead",
  "部員": "Member",
  "マネージャー": "Manager",
  "漕手": "Rower",
  "コックス": "Coxswain",
  // 学部
  "理学部": "Faculty of Science",
  "国際教養部": "College of Liberal Arts and Sciences",
  "国際教養学部": "College of Liberal Arts and Sciences",
  "法政経学部": "Faculty of Law, Politics and Economics",
  "園芸学部": "Faculty of Horticulture",
  "工学部": "Faculty of Engineering",
  "教育学部": "Faculty of Education",
  "文学部": "Faculty of Letters",
  "医学部": "School of Medicine",
  "薬学部": "Faculty of Pharmaceutical Sciences",
  "看護学部": "School of Nursing",
  "情報・データサイエンス学部": "Faculty of Informatics",
  // 月表記
  "1月": "Jan",
  "2月": "Feb",
  "3月": "Mar",
  "4月": "Apr",
  "5月": "May",
  "6月": "Jun",
  "7月": "Jul",
  "8月": "Aug",
  "9月": "Sep",
  "10月": "Oct",
  "11月": "Nov",
  "12月": "Dec",
  "4〜5月": "Apr–May",
  "4–5月": "Apr–May",
  "2〜3月": "Feb–Mar",
  "2–3月": "Feb–Mar",
  "7月下旬〜8月": "Late Jul–Aug",
  "8月下旬〜9月": "Late Aug–Sep",
  "10月下旬〜11月": "Late Oct–Nov",
  // 会場
  "戸田ボートコース": "Toda Rowing Course",
  "海の森水上競技場": "Sea Forest Waterway",
  "江戸川": "Edogawa River",
  "松戸艇庫": "Matsudo Boathouse",
  "千葉大学松戸艇庫": "Chiba University Matsudo Boathouse",
  "相模湖": "Lake Sagami",
  "彩湖": "Lake Saiko",
  "長沼ボート場": "Naganuma Rowing Course",
  // 種目
  "男子シングルスカル": "Men's Single Sculls (M1x)",
  "女子シングルスカル": "Women's Single Sculls (W1x)",
  "男子ダブルスカル": "Men's Double Sculls (M2x)",
  "女子ダブルスカル": "Women's Double Sculls (W2x)",
  "男子クォドルプル": "Men's Quadruple Sculls (M4x)",
  "男子舵手なしクォドルプル": "Men's Quadruple Sculls (M4x)",
  "女子クォドルプル": "Women's Quadruple Sculls (W4x)",
  "女子舵手なしクォドルプル": "Women's Quadruple Sculls (W4x)",
  "男子舵手付きフォア": "Men's Coxed Four (M4+)",
  "男子舵手なしフォア": "Men's Coxless Four (M4-)",
  "女子舵手付きフォア": "Women's Coxed Four (W4+)",
  "女子舵手なしフォア": "Women's Coxless Four (W4-)",
  "男子舵手なしペア": "Men's Coxless Pair (M2-)",
  "男子舵手付きペア": "Men's Coxed Pair (M2+)",
  "女子舵手なしペア": "Women's Coxless Pair (W2-)",
  "男子エイト": "Men's Eight (M8+)",
  "女子エイト": "Women's Eight (W8+)",
  "混成エイト": "Composite Eight (8+)",
  // 結果
  "優勝": "1st Place (Champion)",
  "準優勝": "2nd Place (Runner-up)",
  "1位": "1st Place",
  "2位": "2nd Place",
  "3位": "3rd Place",
  "4位": "4th Place",
  "5位": "5th Place",
  "6位": "6th Place",
  "7位": "7th Place",
  "8位": "8th Place",
  "決勝進出": "Finalist",
  "準決勝進出": "Semifinalist",
  "敗復敗退": "Eliminated in Repechage",
  "予選敗退": "Eliminated in Heat",
  "出漕": "Entered",
  "出場": "Entered",
  // クラブ基本・記事見出し・表見出し
  "千葉大学体育会漕艇部": "Chiba University Rowing Club",
  "千葉大学漕艇部": "Chiba University Rowing Club",
  "一漕入魂": "ONE STROKE, ONE SOUL",
  "種目": "Event",
  "クルー": "Crew",
  "クルー名": "Crew",
  "選手": "Athlete",
  "結果": "Result",
  "順位": "Rank",
  "タイム": "Time",
  "記録": "Record",
  "大会": "Regatta",
  "大会名": "Regatta",
  "大会結果": "Regatta Results",
  "レース結果": "Race Results",
  "出漕クルー": "Entered Crews",
  "日程": "Date",
  "日時": "Date & Time",
  "場所": "Location",
  "会場": "Venue",
  "備考": "Notes",
  "概要": "Overview",
  "スケジュール": "Schedule",
  "持ち物": "What to Bring",
  "参加方法": "How to Join",
  "申し込み方法": "How to Apply",
  "お問い合わせ": "Contact",
  "アクセス": "Access",
  "最後に": "Closing",
};

/** 部分置換用のボート用語辞書（フォールバック／前処理用） */
const PARTIAL_ROWING_DICT: [RegExp, string][] = [
  [/千葉大学体育会漕艇部|千葉大学漕艇部/g, "Chiba University Rowing Club"],
  [/千葉大学松戸艇庫/g, "Chiba University Matsudo Boathouse"],
  [/松戸艇庫/g, "Matsudo Boathouse"],
  [/戸田ボートコース/g, "Toda Rowing Course"],
  [/海の森水上競技場/g, "Sea Forest Waterway"],
  [/江戸川/g, "Edogawa River"],
  [/全日本大学ローイング選手権大会|全日本大学選手権|インカレ/g, "All-Japan Intercollegiate Rowing Championships"],
  [/全日本ローイング選手権大会|全日本選手権/g, "All-Japan Rowing Championships"],
  [/全日本新人選手権|全日本新人/g, "All-Japan Freshman Rowing Championships"],
  [/東日本選手権/g, "East Japan Rowing Championships"],
  [/東日本新人/g, "East Japan Freshman Regatta"],
  [/東日本夏季競漕大会/g, "East Japan Summer Regatta"],
  [/お花見レガッタ/g, "Ohanami Regatta"],
  [/東日本理工系レガッタ|理工系レガッタ/g, "East Japan Science & Engineering Regatta"],
  [/オックスフォード盾レガッタ|OX盾/g, "Oxford Shield Regatta"],
  [/戸田ロング/g, "Toda Long Distance"],
  [/戸田スプリント/g, "Toda Sprint"],
  [/戸田レガッタ/g, "Toda Regatta"],
  [/市川市民レガッタ|市川カップ/g, "Ichikawa Cup Regatta"],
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
  [/順位決定戦/g, "Ranking Final"],
  [/敗者復活戦|敗復/g, "Repechage"],
  [/準決勝/g, "Semifinal"],
  [/決勝/g, "Final"],
  [/予選/g, "Heat"],
  [/準優勝/g, "2nd Place (Runner-up)"],
  [/優勝/g, "1st Place (Champion)"],
  [/1位/g, "1st Place"],
  [/2位/g, "2nd Place"],
  [/3位/g, "3rd Place"],
  [/(\d+)位/g, "$1th Place"],
];

function applyRowingDictionaryFallback(text: string): string {
  const trimmed = text.trim();
  if (EXACT_DICT[trimmed]) return EXACT_DICT[trimmed];
  let out = text;
  for (const [re, rep] of PARTIAL_ROWING_DICT) {
    out = out.replace(re, rep);
  }
  return out;
}

/* ---------- ひらがな／カタカナ → ヘボン式ローマ字（新入部員名の正確な英訳用） ---------- */

const KANA_DIGRAPHS: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo",
};

const KANA_MONO: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "o", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ポ: "po", ぽ: "po",
};

function toHiragana(input: string): string {
  return input.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60),
  );
}

function kanaWordToRomaji(raw: string): string {
  const s = toHiragana(raw.trim());
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "っ") {
      const nextPair = s.slice(i + 1, i + 3);
      const nextRom = KANA_DIGRAPHS[nextPair] ?? KANA_MONO[s[i + 1]] ?? "";
      if (nextRom) out += nextRom.startsWith("ch") ? "t" : nextRom[0];
      continue;
    }
    if (ch === "ー") {
      continue;
    }
    const pair = s.slice(i, i + 2);
    if (KANA_DIGRAPHS[pair]) {
      out += KANA_DIGRAPHS[pair];
      i++;
      continue;
    }
    if (KANA_MONO[ch]) {
      out += KANA_MONO[ch];
      continue;
    }
    out += ch;
  }
  // ヘボン式長音簡略化 (ou -> o, oo -> o, uu -> u)
  out = out.replace(/ou/g, "o").replace(/oo/g, "o").replace(/uu/g, "u");
  return out ? out[0].toUpperCase() + out.slice(1) : "";
}

/** 例: "わたなべ たいせい" → "Taisei Watanabe" */
export function kanaToEnglishName(kana?: string): string | null {
  if (!kana || !hasJapanese(kana)) return null;
  const parts = kana
    .trim()
    .split(/[\s\u3000]+/)
    .filter(Boolean);
  if (parts.length === 2) {
    const surname = kanaWordToRomaji(parts[0]);
    const given = kanaWordToRomaji(parts[1]);
    if (surname && given) return `${given} ${surname}`;
  }
  if (parts.length === 1) {
    const single = kanaWordToRomaji(parts[0]);
    if (single) return single;
  }
  return null;
}

/* ---------- 翻訳プロバイダ実装 ---------- */

type QueueItem = {
  context: string;
  text: string;
  kanaHint?: string;
  apply: (translated: string) => void;
};

async function translateBatchWithGemini(
  items: QueueItem[],
  apiKey: string,
): Promise<string[]> {
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  const CHUNK_SIZE = 35;
  const results: string[] = new Array(items.length);

  for (let start = 0; start < items.length; start += CHUNK_SIZE) {
    const slice = items.slice(start, start + CHUNK_SIZE);
    const payloadItems = slice.map((item, idx) => ({
      index: idx,
      context: item.context,
      text: item.text,
      ...(item.kanaHint ? { kanaReading: item.kanaHint } : {}),
    }));

    const prompt = [
      "You are the official English translator for Chiba University Rowing Club (千葉大学体育会漕艇部, founded 1924).",
      "Translate each Japanese item in the JSON array into natural, idiomatic collegiate rowing English.",
      "Rules:",
      "- Return ONLY a JSON object: {\"translations\": [\"...\", ...]} with the EXACT same length and order as input.",
      "- Zero Japanese characters (Hiragana, Katakana, Kanji) may remain in any output string.",
      "- Use standard collegiate rowing terms: 千葉大学体育会漕艇部 -> Chiba University Rowing Club, 松戸艇庫 -> Matsudo Boathouse, 戸田ボートコース -> Toda Rowing Course, 海の森水上競技場 -> Sea Forest Waterway, 江戸川 -> Edogawa River, インカレ/全日本大学ローイング選手権 -> All-Japan Intercollegiate Rowing Championships, 東日本選手権 -> East Japan Rowing Championships, 東日本新人 -> East Japan Freshman Regatta, お花見レガッタ -> Ohanami Regatta, 理工系レガッタ -> East Japan Science & Engineering Regatta, 舵手なしクォドルプル -> Quadruple Sculls (4x), 敗復 -> Repechage, 順位決定戦 -> Ranking Final, 主務 -> General Manager, 銀ねず -> Silver Gray (Gin-nezu).",
      "- For Japanese personal names, use Given Surname Romaji order (follow kanaReading when provided).",
      "- Preserve line breaks (\\n) and tone (warm, energetic, proud collegiate rowing voice).",
      "- For historyChapter titles, use 'Short Title — Subtitle' format with an em dash.",
      "",
      "Input JSON:",
      JSON.stringify(payloadItems),
    ].join("\n");

    let chunkOut: string[] | null = null;
    let lastErr: Error | null = null;

    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: "application/json",
                responseSchema: {
                  type: "OBJECT",
                  properties: {
                    translations: {
                      type: "ARRAY",
                      items: { type: "STRING" },
                    },
                  },
                  required: ["translations"],
                },
              },
            }),
            signal: AbortSignal.timeout(25000),
          },
        );
        if (!res.ok) {
          const errText = await res.text();
          lastErr = new Error(`Gemini ${model} (${res.status}): ${errText.slice(0, 180)}`);
          continue;
        }
        const json = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          lastErr = new Error(`Gemini ${model} returned empty content`);
          continue;
        }
        const parsed = JSON.parse(rawText) as { translations?: unknown };
        if (!Array.isArray(parsed.translations) || parsed.translations.length !== slice.length) {
          lastErr = new Error(`Gemini ${model} length mismatch`);
          continue;
        }
        chunkOut = parsed.translations.map((v, idx) =>
          typeof v === "string" && v.trim() ? v.trim() : applyRowingDictionaryFallback(slice[idx].text),
        );
        break;
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
      }
    }

    if (!chunkOut) {
      throw lastErr ?? new Error("Gemini translation failed");
    }

    for (let i = 0; i < chunkOut.length; i++) {
      results[start + i] = chunkOut[i];
    }
  }

  return results;
}

async function translateBatchWithDeepL(
  items: QueueItem[],
  apiKey: string,
): Promise<string[]> {
  const endpoint = apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const results: string[] = new Array(items.length);
  const toTranslateIndices: number[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kanaHint) {
      const romaji = kanaToEnglishName(item.kanaHint);
      if (romaji) {
        results[i] = romaji;
        continue;
      }
    }
    toTranslateIndices.push(i);
  }

  const CHUNK_SIZE = 40;
  for (let start = 0; start < toTranslateIndices.length; start += CHUNK_SIZE) {
    const idxs = toTranslateIndices.slice(start, start + CHUNK_SIZE);
    const texts = idxs.map((i) => items[i].text);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: texts,
        source_lang: "JA",
        target_lang: "EN-US",
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`DeepL (${res.status}): ${errText.slice(0, 180)}`);
    }
    const json = (await res.json()) as { translations?: { text: string }[] };
    if (!json.translations || json.translations.length !== idxs.length) {
      throw new Error("DeepL returned unexpected response");
    }
    for (let j = 0; j < idxs.length; j++) {
      results[idxs[j]] = json.translations[j].text.trim();
    }
  }

  return results;
}

/** MyMemory 公式パブリック翻訳API（APIキー不要の無料フォールバック） */
async function translateOneWithMyMemory(text: string): Promise<string> {
  // 改行を保持しながら、1リクエストあたり安全長（約140文字）に分割して翻訳
  const paragraphs = text.split("\n");
  const translatedParagraphs: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      translatedParagraphs.push("");
      continue;
    }
    if (!hasJapanese(trimmed)) {
      translatedParagraphs.push(trimmed);
      continue;
    }

    // 句点「。」や改行で文分割して 450 UTF-8 バイト以内に収める
    const sentences = trimmed.match(/[^。！？!?]+[。！？!?]?/g) ?? [trimmed];
    const chunks: string[] = [];
    let current = "";
    for (const sent of sentences) {
      const candidate = current + sent;
      if (Buffer.byteLength(candidate, "utf8") > 420 && current) {
        chunks.push(current);
        current = sent;
      } else {
        current = candidate;
      }
    }
    if (current) chunks.push(current);

    const outChunks: string[] = [];
    for (const chunk of chunks) {
      const pre = applyRowingDictionaryFallback(chunk);
      if (!hasJapanese(pre)) {
        outChunks.push(pre);
        continue;
      }
      const url = new URL("https://api.mymemory.translated.net/get");
      url.searchParams.set("q", pre);
      url.searchParams.set("langpair", "ja|en");
      url.searchParams.set("de", "chiba-rowing@hotmail.co.jp");

      const res = await fetch(url.toString(), {
        headers: { "User-Agent": "chibaunivcrew-admin/1.0" },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        throw new Error(`MyMemory (${res.status})`);
      }
      const json = (await res.json()) as {
        responseStatus?: number;
        responseData?: { translatedText?: string };
      };
      const translated = json.responseData?.translatedText?.trim();
      if (!translated || json.responseStatus === 429 || translated.toUpperCase().includes("MYMEMORY WARNING")) {
        throw new Error("MyMemory rate limit or empty response");
      }
      outChunks.push(translated);
    }
    translatedParagraphs.push(outChunks.join(" "));
  }

  return translatedParagraphs.join("\n");
}

async function translateBatchWithMyMemory(items: QueueItem[]): Promise<string[]> {
  const results: string[] = new Array(items.length);
  // 同時実行数を 4 に抑えて安定動作させる
  const CONCURRENCY = 4;
  let cursor = 0;

  const worker = async () => {
    while (cursor < items.length) {
      const i = cursor++;
      const item = items[i];
      if (item.kanaHint) {
        const romaji = kanaToEnglishName(item.kanaHint);
        if (romaji) {
          results[i] = romaji;
          continue;
        }
      }
      results[i] = await translateOneWithMyMemory(item.text);
    }
  };

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => worker()));
  return results;
}

/* ---------- 差分ベース SiteData → site-data-en.json 同期エンジン ---------- */

/**
 * 既存の英訳済み `prevEn` を最大限保持しつつ、`prevJa → nextJa` で
 * 新規追加・編集された日本語テキストだけを自動英訳して新しい `site-data-en.json` を生成します。
 */
export async function syncEnglishSiteData(
  prevJa: SiteData,
  nextJa: SiteData,
  prevEn: SiteData,
): Promise<{ dataEn: SiteData; summary: AutoTranslateSummary }> {
  const queue: QueueItem[] = [];
  let reusedCount = 0;
  let dictCount = 0;

  /**
   * 1つの文字列フィールドを同期。
   * - prevJaVal と一致し、対応する prevEnVal が有効（英語）ならそのまま再利用（API消費ゼロ）
   * - 日本語が含まれなければそのままコピー
   * - 固定辞書に完全一致すれば即翻訳
   * - それ以外は翻訳キューへ登録
   */
  const syncText = (
    nextVal: string,
    prevVal: string | undefined,
    prevEnVal: string | undefined,
    context: string,
    apply: (v: string) => void,
    kanaHint?: string,
  ): string => {
    if (!nextVal) {
      apply("");
      return "";
    }
    if (prevVal !== undefined && prevVal === nextVal && prevEnVal !== undefined && !hasJapanese(prevEnVal)) {
      reusedCount++;
      apply(prevEnVal);
      return prevEnVal;
    }
    if (!hasJapanese(nextVal)) {
      apply(nextVal);
      return nextVal;
    }
    const exact = EXACT_DICT[nextVal.trim()];
    if (exact && !kanaHint) {
      dictCount++;
      apply(exact);
      return exact;
    }
    const fallback = applyRowingDictionaryFallback(nextVal);
    if (!hasJapanese(fallback) && !kanaHint) {
      dictCount++;
      apply(fallback);
      return fallback;
    }
    queue.push({ context, text: nextVal, kanaHint, apply });
    return fallback;
  };

  const syncImageSlot = (
    nextImg: ImageSlot,
    prevImg: ImageSlot | undefined,
    prevEnImg: ImageSlot | undefined,
    context: string,
  ): ImageSlot => {
    const out: ImageSlot = {
      ...(nextImg.src !== undefined ? { src: nextImg.src } : {}),
      alt: nextImg.alt,
    };
    syncText(nextImg.alt, prevImg?.alt, prevEnImg?.alt, context, (v) => {
      out.alt = v;
    });
    return out;
  };

  /* ----- 1. site ----- */
  const nextSite = {
    ...nextJa.site,
    name: nextJa.site.nameEn || "Chiba University Rowing Club",
    boathouse: {
      ...nextJa.site.boathouse,
      postal: nextJa.site.boathouse.postal.replace(/^〒\s*/, ""),
    },
    hero: {
      ...nextJa.site.hero,
      catchcopy: [...nextJa.site.hero.catchcopy],
      slides: nextJa.site.hero.slides.map((s): HeroSlide => ({ ...s })),
    },
  };

  syncText(
    nextJa.site.boathouse.name,
    prevJa.site.boathouse.name,
    prevEn.site.boathouse.name,
    "boathouse name",
    (v) => {
      nextSite.boathouse.name = v;
    },
  );
  syncText(
    nextJa.site.boathouse.address,
    prevJa.site.boathouse.address,
    prevEn.site.boathouse.address,
    "boathouse street address in Japan",
    (v) => {
      nextSite.boathouse.address = v;
    },
  );
  if (sameJson(nextJa.site.hero.catchcopy, prevJa.site.hero.catchcopy)) {
    reusedCount++;
    nextSite.hero.catchcopy = [...prevEn.site.hero.catchcopy];
  } else {
    nextSite.hero.catchcopy = nextJa.site.hero.catchcopy.map((line, i) =>
      syncText(line, prevJa.site.hero.catchcopy[i], prevEn.site.hero.catchcopy[i], "hero catchcopy", (v) => {
        nextSite.hero.catchcopy[i] = v.toUpperCase();
      }),
    );
  }
  syncText(nextJa.site.hero.sub, prevJa.site.hero.sub, prevEn.site.hero.sub, "hero subtitle", (v) => {
    nextSite.hero.sub = v;
  });
  nextSite.hero.slides = nextJa.site.hero.slides.map((s, idx) => {
    const prevIdx = prevJa.site.hero.slides.findIndex((p) => p.src === s.src);
    const prevSlide = prevIdx >= 0 ? prevJa.site.hero.slides[prevIdx] : undefined;
    const prevEnSlide = prevIdx >= 0 ? prevEn.site.hero.slides[prevIdx] : undefined;
    const out: HeroSlide = { ...s };
    syncText(s.alt, prevSlide?.alt, prevEnSlide?.alt, `hero slide ${idx + 1} alt text`, (v) => {
      out.alt = v;
    });
    return out;
  });

  /* ----- 2. members (clubProfile.captain 参照のため先に処理) ----- */
  const memberNameEnMap = new Map<string, string>();
  const nextMembers: Member[] = nextJa.members.map((m) => {
    let prevIdx = prevJa.members.findIndex((p) => p.name === m.name);
    if (prevIdx < 0 && m.image.src) {
      prevIdx = prevJa.members.findIndex((p) => p.image.src === m.image.src);
    }
    const prevM = prevIdx >= 0 ? prevJa.members[prevIdx] : undefined;
    const prevEnM = prevIdx >= 0 ? prevEn.members[prevIdx] : undefined;

    const out: Member = {
      ...m,
      kana: "",
      image: { ...m.image },
    };

    const resolvedName = syncText(
      m.name,
      prevM?.name,
      prevEnM?.name,
      "member full name (Given Surname Romaji)",
      (v) => {
        out.name = v;
        memberNameEnMap.set(m.name, v);
      },
      m.kana,
    );
    memberNameEnMap.set(m.name, resolvedName);

    syncText(m.role, prevM?.role, prevEnM?.role, "club role", (v) => {
      out.role = v;
    });
    syncText(m.grade, prevM?.grade, prevEnM?.grade, "university year", (v) => {
      out.grade = v;
    });
    syncText(m.faculty, prevM?.faculty, prevEnM?.faculty, "Chiba University faculty", (v) => {
      out.faculty = v;
    });
    if (m.department !== undefined) {
      syncText(m.department, prevM?.department, prevEnM?.department, "university faculty and department", (v) => {
        out.department = v;
      });
    }
    if (m.highSchool !== undefined) {
      syncText(m.highSchool, prevM?.highSchool, prevEnM?.highSchool, "Japanese high school name", (v) => {
        out.highSchool = v;
      });
    }
    if (m.sportsHistory !== undefined) {
      syncText(m.sportsHistory, prevM?.sportsHistory, prevEnM?.sportsHistory, "prior sports / club history", (v) => {
        out.sportsHistory = v;
      });
    }
    if (m.hobbies !== undefined) {
      syncText(m.hobbies, prevM?.hobbies, prevEnM?.hobbies, "member hobbies and favorites", (v) => {
        out.hobbies = v;
      });
    }
    if (m.bio !== undefined) {
      syncText(m.bio, prevM?.bio, prevEnM?.bio, "member bio / introduction message", (v) => {
        out.bio = v;
      });
    }
    syncText(m.image.alt, prevM?.image.alt, prevEnM?.image.alt, "member portrait alt text", (v) => {
      out.image.alt = v;
    });

    return out;
  });

  /* ----- 3. clubProfile ----- */
  const nextClubProfile = {
    ...nextJa.clubProfile,
    intro: [...nextJa.clubProfile.intro],
    mottos: nextJa.clubProfile.mottos.map((m) => ({ ...m })),
  };
  const roleCaptainIdx = findCaptainMemberIndex(nextJa.members);
  const nameCaptainIdx = nextJa.members.findIndex(
    (m) => m.name.replace(/\s+/g, "") === nextJa.clubProfile.captain.replace(/\s+/g, ""),
  );
  const captainMemberIdx = roleCaptainIdx >= 0 ? roleCaptainIdx : nameCaptainIdx;
  const effectiveJaCaptain =
    roleCaptainIdx >= 0 ? nextJa.members[roleCaptainIdx].name : nextJa.clubProfile.captain;
  if (captainMemberIdx >= 0 && effectiveJaCaptain !== prevJa.clubProfile.captain) {
    // キャプテン名が部員一覧に一致する場合は同じローマ字名を使用（後段で反映）
    const matchedMember = nextJa.members[captainMemberIdx];
    syncText(
      effectiveJaCaptain,
      prevJa.clubProfile.captain,
      prevEn.clubProfile.captain,
      "club captain full name (Given Surname Romaji)",
      (v) => {
        nextClubProfile.captain = v;
      },
      matchedMember.kana,
    );
  } else {
    syncText(
      effectiveJaCaptain,
      prevJa.clubProfile.captain,
      prevEn.clubProfile.captain,
      "club captain full name (Given Surname Romaji)",
      (v) => {
        nextClubProfile.captain = v;
      },
    );
  }
  syncText(
    nextJa.clubProfile.practiceDays,
    prevJa.clubProfile.practiceDays,
    prevEn.clubProfile.practiceDays,
    "club practice days",
    (v) => {
      nextClubProfile.practiceDays = v;
    },
  );
  syncText(nextJa.clubProfile.goal, prevJa.clubProfile.goal, prevEn.clubProfile.goal, "club goal", (v) => {
    nextClubProfile.goal = v;
  });
  nextClubProfile.intro = nextJa.clubProfile.intro.map((p, i) => {
    const prevIdx = prevJa.clubProfile.intro.indexOf(p);
    if (prevIdx >= 0 && prevEn.clubProfile.intro[prevIdx]) {
      reusedCount++;
      return prevEn.clubProfile.intro[prevIdx];
    }
    return syncText(p, prevJa.clubProfile.intro[i], prevEn.clubProfile.intro[i], "club introduction paragraph", (v) => {
      nextClubProfile.intro[i] = v;
    });
  });
  nextClubProfile.mottos = nextJa.clubProfile.mottos.map((m, i) => {
    const prevIdx = prevJa.clubProfile.mottos.findIndex((pm) => pm.en === m.en);
    const prevM = prevIdx >= 0 ? prevJa.clubProfile.mottos[prevIdx] : undefined;
    const prevEnM = prevIdx >= 0 ? prevEn.clubProfile.mottos[prevIdx] : undefined;
    const out = { ...m };
    syncText(m.ja, prevM?.ja, prevEnM?.ja, `club motto subtitle for ${m.en}`, (v) => {
      out.ja = v;
    });
    syncText(m.text, prevM?.text, prevEnM?.text, `club motto description for ${m.en}`, (v) => {
      out.text = v;
    });
    return out;
  });

  /* ----- 4. highlights ----- */
  const nextHighlights: Highlight[] = nextJa.highlights.map((h) => {
    const exactIdx = prevJa.highlights.findIndex((p) => sameJson(p, h));
    if (exactIdx >= 0 && prevEn.highlights[exactIdx]) {
      reusedCount++;
      return { ...prevEn.highlights[exactIdx] };
    }
    const out: Highlight = { ...h };
    syncText(h.competition, undefined, undefined, "rowing competition name", (v) => {
      out.competition = v;
    });
    syncText(h.event, undefined, undefined, "rowing boat event", (v) => {
      out.event = v;
    });
    syncText(h.result, undefined, undefined, "rowing race result/placement", (v) => {
      out.result = v;
    });
    if (h.athlete !== undefined) {
      syncText(h.athlete, undefined, undefined, "rower name(s) in Romaji", (v) => {
        out.athlete = v;
      });
    }
    return out;
  });

  /* ----- 5. seasonResults ----- */
  const nextSeasons: SeasonResults[] = nextJa.seasonResults.map((season) => {
    const prevSeasonIdx = prevJa.seasonResults.findIndex((s) => s.year === season.year);
    const prevSeason = prevSeasonIdx >= 0 ? prevJa.seasonResults[prevSeasonIdx] : undefined;
    const prevEnSeason = prevSeasonIdx >= 0 ? prevEn.seasonResults[prevSeasonIdx] : undefined;

    if (prevSeason && prevEnSeason && sameJson(season, prevSeason)) {
      reusedCount += season.competitions.length;
      return structuredClone(prevEnSeason);
    }

    const nextComps: Competition[] = season.competitions.map((comp) => {
      if (prevSeason && prevEnSeason) {
        const exactIdx = prevSeason.competitions.findIndex((pc) => sameJson(pc, comp));
        if (exactIdx >= 0 && prevEnSeason.competitions[exactIdx]) {
          reusedCount++;
          return structuredClone(prevEnSeason.competitions[exactIdx]);
        }
      }

      const prevCompIdx = prevSeason?.competitions.findIndex((pc) => pc.name === comp.name) ?? -1;
      const prevComp = prevCompIdx >= 0 ? prevSeason?.competitions[prevCompIdx] : undefined;
      const prevEnComp = prevCompIdx >= 0 ? prevEnSeason?.competitions[prevCompIdx] : undefined;

      const outComp: Competition = {
        ...comp,
        ...(comp.entries ? { entries: comp.entries.map((e) => ({ ...e })) } : {}),
      };

      syncText(comp.name, prevComp?.name, prevEnComp?.name, "rowing regatta name", (v) => {
        outComp.name = v;
      });
      if (comp.date !== undefined) {
        syncText(comp.date, prevComp?.date, prevEnComp?.date, "regatta date (concise English e.g. Sep 4-7)", (v) => {
          outComp.date = v;
        });
      }
      if (comp.venue !== undefined) {
        syncText(comp.venue, prevComp?.venue, prevEnComp?.venue, "rowing venue name", (v) => {
          outComp.venue = v;
        });
      }
      if (comp.note !== undefined) {
        syncText(comp.note, prevComp?.note, prevEnComp?.note, "regatta note", (v) => {
          outComp.note = v;
        });
      }
      if (comp.entries && outComp.entries) {
        outComp.entries = comp.entries.map((entry): ResultEntry => {
          if (prevComp?.entries && prevEnComp?.entries) {
            const eIdx = prevComp.entries.findIndex((pe) => sameJson(pe, entry));
            if (eIdx >= 0 && prevEnComp.entries[eIdx]) {
              reusedCount++;
              return { ...prevEnComp.entries[eIdx] };
            }
          }
          const outEntry: ResultEntry = { ...entry };
          syncText(entry.event, undefined, undefined, "rowing boat class/event", (v) => {
            outEntry.event = v;
          });
          if (entry.crew !== undefined) {
            syncText(entry.crew, undefined, undefined, "rowing crew roster (Romaji names & seats)", (v) => {
              outEntry.crew = v;
            });
          }
          syncText(entry.result, undefined, undefined, "rowing race placement/result", (v) => {
            outEntry.result = v;
          });
          if (entry.time !== undefined) {
            syncText(entry.time, undefined, undefined, "race time", (v) => {
              outEntry.time = v;
            });
          }
          return outEntry;
        });
      }

      return outComp;
    });

    return { year: season.year, competitions: nextComps };
  });

  /* ----- 6. historyChapters ----- */
  const nextChapters: HistoryChapter[] = nextJa.historyChapters.map((ch) => {
    const prevIdx = prevJa.historyChapters.findIndex((p) => p.id === ch.id);
    const prevCh = prevIdx >= 0 ? prevJa.historyChapters[prevIdx] : undefined;
    const prevEnCh = prevIdx >= 0 ? prevEn.historyChapters[prevIdx] : undefined;
    const out: HistoryChapter = { ...ch };
    syncText(
      ch.title,
      prevCh?.title,
      prevEnCh?.title,
      "history chapter title in 'Short Label — Subtitle' format",
      (v) => {
        out.title = v;
      },
    );
    syncText(ch.subtitle, prevCh?.subtitle, prevEnCh?.subtitle, "history chapter subtitle", (v) => {
      out.subtitle = v;
    });
    return out;
  });

  /* ----- 7. history ----- */
  const syncHistoryPhoto = (
    photo: HistoryPhoto,
    prevPhoto: HistoryPhoto | undefined,
    prevEnPhoto: HistoryPhoto | undefined,
  ): HistoryPhoto => {
    const out: HistoryPhoto = { ...photo };
    syncText(photo.alt, prevPhoto?.alt, prevEnPhoto?.alt, "archival rowing photo alt text", (v) => {
      out.alt = v;
    });
    if (photo.caption !== undefined) {
      syncText(photo.caption, prevPhoto?.caption, prevEnPhoto?.caption, "archival rowing photo caption", (v) => {
        out.caption = v;
      });
    }
    return out;
  };

  const nextHistory: HistoryItem[] = nextJa.history.map((item) => {
    const exactIdx = prevJa.history.findIndex((p) => sameJson(p, item));
    if (exactIdx >= 0 && prevEn.history[exactIdx]) {
      reusedCount++;
      return structuredClone(prevEn.history[exactIdx]);
    }
    const matchIdx = prevJa.history.findIndex((p) => p.year === item.year && p.chapter === item.chapter);
    const prevItem = matchIdx >= 0 ? prevJa.history[matchIdx] : undefined;
    const prevEnItem = matchIdx >= 0 ? prevEn.history[matchIdx] : undefined;

    const out: HistoryItem = { ...item };
    syncText(item.title, prevItem?.title, prevEnItem?.title, "club history milestone title", (v) => {
      out.title = v;
    });
    syncText(item.description, prevItem?.description, prevEnItem?.description, "club history summary", (v) => {
      out.description = v;
    });
    if (item.details !== undefined) {
      syncText(item.details, prevItem?.details, prevEnItem?.details, "club history detailed story", (v) => {
        out.details = v;
      });
    }
    if (item.image) {
      out.image = syncHistoryPhoto(item.image, prevItem?.image, prevEnItem?.image);
    }
    if (item.images) {
      out.images = item.images.map((img, i) => {
        const pIdx = prevItem?.images?.findIndex((p) => p.src === img.src) ?? -1;
        return syncHistoryPhoto(
          img,
          pIdx >= 0 ? prevItem?.images?.[pIdx] : prevItem?.images?.[i],
          pIdx >= 0 ? prevEnItem?.images?.[pIdx] : prevEnItem?.images?.[i],
        );
      });
    }
    return out;
  });

  /* ----- 8. schedule ----- */
  const nextSchedule: ScheduleItem[] = nextJa.schedule.map((item, idx) => {
    const exactIdx = prevJa.schedule.findIndex((p) => sameJson(p, item));
    if (exactIdx >= 0 && prevEn.schedule[exactIdx]) {
      reusedCount++;
      return structuredClone(prevEn.schedule[exactIdx]);
    }
    const matchIdx = prevJa.schedule.findIndex((p) => p.title === item.title);
    const prevIdx = matchIdx >= 0 ? matchIdx : idx;
    const prevItem = prevJa.schedule[prevIdx];
    const prevEnItem = prevEn.schedule[prevIdx];

    const out: ScheduleItem = {
      ...item,
      details: item.details.map((d) => ({ ...d })),
      ...(item.photos ? { photos: item.photos.map((p) => ({ ...p })) } : {}),
    };

    syncText(item.month, prevItem?.month, prevEnItem?.month, "short English month (e.g. Apr, Late Aug–Sep)", (v) => {
      out.month = v;
    });
    syncText(item.title, prevItem?.title, prevEnItem?.title, "annual schedule event title", (v) => {
      out.title = v;
    });
    syncText(item.description, prevItem?.description, prevEnItem?.description, "annual schedule card summary", (v) => {
      out.description = v;
    });
    out.details = item.details.map((d, dIdx) => {
      const prevD = prevItem?.details[dIdx];
      const prevEnD = prevEnItem?.details[dIdx];
      const outD = { ...d };
      if (d.heading !== undefined) {
        syncText(d.heading, prevD?.heading, prevEnD?.heading, "schedule detail section heading", (v) => {
          outD.heading = v;
        });
      }
      syncText(d.text, prevD?.text, prevEnD?.text, "schedule event description", (v) => {
        outD.text = v;
      });
      return outD;
    });
    if (item.photos && out.photos) {
      out.photos = item.photos.map((p) => {
        const pIdx = prevItem?.photos?.findIndex((pp) => pp.src === p.src) ?? -1;
        const prevP = pIdx >= 0 ? prevItem?.photos?.[pIdx] : undefined;
        const prevEnP = pIdx >= 0 ? prevEnItem?.photos?.[pIdx] : undefined;
        const outP = { ...p };
        syncText(p.alt, prevP?.alt, prevEnP?.alt, "rowing event photo alt text", (v) => {
          outP.alt = v;
        });
        return outP;
      });
    }
    return out;
  });

  /* ----- 9. recruitPhotos / recruitPoints / recruitSteps / faqs ----- */
  const nextRecruitPhotos: RecruitPhoto[] = nextJa.recruitPhotos.map((rp) => {
    const prevIdx = prevJa.recruitPhotos.findIndex((p) => p.id === rp.id);
    const prevRp = prevIdx >= 0 ? prevJa.recruitPhotos[prevIdx] : undefined;
    const prevEnRp = prevIdx >= 0 ? prevEn.recruitPhotos[prevIdx] : undefined;
    const out: RecruitPhoto = {
      ...rp,
      image: syncImageSlot(rp.image, prevRp?.image, prevEnRp?.image, "recruitment photo alt text"),
    };
    syncText(rp.title, prevRp?.title, prevEnRp?.title, "recruitment photo title", (v) => {
      out.title = v;
    });
    syncText(rp.caption, prevRp?.caption, prevEnRp?.caption, "recruitment photo caption", (v) => {
      out.caption = v;
    });
    return out;
  });

  const nextRecruitPoints = nextJa.recruitPoints.map((pt, idx) => {
    const exactIdx = prevJa.recruitPoints.findIndex((p) => sameJson(p, pt));
    if (exactIdx >= 0 && prevEn.recruitPoints[exactIdx]) {
      reusedCount++;
      return { ...prevEn.recruitPoints[exactIdx] };
    }
    const prevPt = prevJa.recruitPoints[idx];
    const prevEnPt = prevEn.recruitPoints[idx];
    const out = { ...pt };
    syncText(pt.title, prevPt?.title, prevEnPt?.title, "why-join-rowing point title", (v) => {
      out.title = v;
    });
    syncText(pt.text, prevPt?.text, prevEnPt?.text, "why-join-rowing point description", (v) => {
      out.text = v;
    });
    return out;
  });

  const nextRecruitSteps = nextJa.recruitSteps.map((st, idx) => {
    const exactIdx = prevJa.recruitSteps.findIndex((p) => sameJson(p, st));
    if (exactIdx >= 0 && prevEn.recruitSteps[exactIdx]) {
      reusedCount++;
      return { ...prevEn.recruitSteps[exactIdx] };
    }
    const prevSt = prevJa.recruitSteps[idx];
    const prevEnSt = prevEn.recruitSteps[idx];
    const out = { ...st };
    syncText(st.title, prevSt?.title, prevEnSt?.title, "visit step title", (v) => {
      out.title = v;
    });
    syncText(st.text, prevSt?.text, prevEnSt?.text, "visit step description", (v) => {
      out.text = v;
    });
    return out;
  });

  const nextFaqs: FAQ[] = nextJa.faqs.map((faq, idx) => {
    const exactIdx = prevJa.faqs.findIndex((p) => sameJson(p, faq));
    if (exactIdx >= 0 && prevEn.faqs[exactIdx]) {
      reusedCount++;
      return { ...prevEn.faqs[exactIdx] };
    }
    const prevFaq = prevJa.faqs[idx];
    const prevEnFaq = prevEn.faqs[idx];
    const out: FAQ = { ...faq };
    syncText(faq.q, prevFaq?.q, prevEnFaq?.q, "FAQ question", (v) => {
      out.q = v;
    });
    syncText(faq.a, prevFaq?.a, prevEnFaq?.a, "FAQ answer", (v) => {
      out.a = v;
    });
    return out;
  });

  /* ----- 10. support ----- */
  const nextSupport = {
    giving: { ...nextJa.support.giving },
    eight: {
      ...nextJa.support.eight,
      links: nextJa.support.eight.links.map((l) => ({ ...l })),
    },
    image: syncImageSlot(nextJa.support.image, prevJa.support.image, prevEn.support.image, "support photo alt"),
  };
  syncText(nextJa.support.giving.title, prevJa.support.giving.title, prevEn.support.giving.title, "campaign title", (v) => {
    nextSupport.giving.title = v;
  });
  syncText(nextJa.support.giving.rank, prevJa.support.giving.rank, prevEn.support.giving.rank, "campaign rank", (v) => {
    nextSupport.giving.rank = v;
  });
  syncText(nextJa.support.giving.text, prevJa.support.giving.text, prevEn.support.giving.text, "campaign thank-you text", (v) => {
    nextSupport.giving.text = v;
  });
  syncText(nextJa.support.eight.title, prevJa.support.eight.title, prevEn.support.eight.title, "project title", (v) => {
    nextSupport.eight.title = v;
  });
  syncText(nextJa.support.eight.text, prevJa.support.eight.text, prevEn.support.eight.text, "project description", (v) => {
    nextSupport.eight.text = v;
  });
  nextSupport.eight.links = nextJa.support.eight.links.map((l, i) => {
    const outL = { ...l };
    syncText(l.label, prevJa.support.eight.links[i]?.label, prevEn.support.eight.links[i]?.label, "link button label", (v) => {
      outL.label = v;
    });
    return outL;
  });

  /* ----- 11. news (category は正規の日本語キーを維持) ----- */
  const syncNewsPhoto = (
    photo: NewsPhoto,
    prevPhoto: NewsPhoto | undefined,
    prevEnPhoto: NewsPhoto | undefined,
  ): NewsPhoto => {
    const out: NewsPhoto = { ...photo };
    syncText(photo.alt, prevPhoto?.alt, prevEnPhoto?.alt, "news photo alt text", (v) => {
      out.alt = v;
    });
    if (photo.caption !== undefined) {
      syncText(photo.caption, prevPhoto?.caption, prevEnPhoto?.caption, "news photo caption", (v) => {
        out.caption = v;
      });
    }
    return out;
  };

  const nextNews: NewsArticle[] = nextJa.news.map((article) => {
    const prevIdx = prevJa.news.findIndex((p) => p.id === article.id);
    const prevArt = prevIdx >= 0 ? prevJa.news[prevIdx] : undefined;
    const prevEnArt = prevIdx >= 0 ? prevEn.news[prevIdx] : undefined;

    if (prevArt && prevEnArt && sameJson(article, prevArt)) {
      reusedCount++;
      return structuredClone(prevEnArt);
    }

    const out: NewsArticle = {
      id: article.id,
      date: article.date,
      category: article.category, // フィルタ用の正規キーを維持
      title: article.title,
      excerpt: article.excerpt,
      image: syncImageSlot(article.image, prevArt?.image, prevEnArt?.image, "news cover alt text"),
      ...(article.images
        ? {
            images: article.images.map((img, i) => {
              const pIdx = prevArt?.images?.findIndex((p) => p.src === img.src) ?? -1;
              return syncNewsPhoto(
                img,
                pIdx >= 0 ? prevArt?.images?.[pIdx] : prevArt?.images?.[i],
                pIdx >= 0 ? prevEnArt?.images?.[pIdx] : prevEnArt?.images?.[i],
              );
            }),
          }
        : {}),
      body: article.body.map((block, bIdx): NewsBlock => {
        // 既存記事で完全一致する本文ブロックは英訳をそのまま再利用
        if (prevArt && prevEnArt) {
          const exactBlockIdx = prevArt.body.findIndex((pb) => sameJson(pb, block));
          if (exactBlockIdx >= 0 && prevEnArt.body[exactBlockIdx]) {
            reusedCount++;
            return structuredClone(prevEnArt.body[exactBlockIdx]);
          }
        }
        const prevB = prevArt?.body[bIdx];
        const prevEnB = prevEnArt?.body[bIdx];

        switch (block.type) {
          case "p":
          case "h2": {
            const outB: { type: "p" | "h2"; text: string } = { type: block.type, text: block.text };
            syncText(
              block.text,
              prevB?.type === block.type ? prevB.text : undefined,
              prevEnB?.type === block.type ? prevEnB.text : undefined,
              block.type === "h2" ? "news article section heading" : "news article paragraph",
              (v) => {
                outB.text = v;
              },
            );
            return outB;
          }
          case "ul": {
            const outB: { type: "ul"; items: string[] } = { type: "ul", items: [...block.items] };
            block.items.forEach((it, i) => {
              syncText(
                it,
                prevB?.type === "ul" ? prevB.items[i] : undefined,
                prevEnB?.type === "ul" ? prevEnB.items[i] : undefined,
                "news article bullet point",
                (v) => {
                  outB.items[i] = v;
                },
              );
            });
            return outB;
          }
          case "table": {
            const outB: { type: "table"; head: string[]; rows: string[][] } = {
              type: "table",
              head: [...block.head],
              rows: block.rows.map((r) => [...r]),
            };
            block.head.forEach((h, i) => {
              syncText(
                h,
                prevB?.type === "table" ? prevB.head[i] : undefined,
                prevEnB?.type === "table" ? prevEnB.head[i] : undefined,
                "news table header",
                (v) => {
                  outB.head[i] = v;
                },
              );
            });
            block.rows.forEach((row, rIdx) => {
              row.forEach((cell, cIdx) => {
                syncText(
                  cell,
                  prevB?.type === "table" ? prevB.rows[rIdx]?.[cIdx] : undefined,
                  prevEnB?.type === "table" ? prevEnB.rows[rIdx]?.[cIdx] : undefined,
                  "news table cell (race result / crew / info)",
                  (v) => {
                    outB.rows[rIdx][cIdx] = v;
                  },
                );
              });
            });
            return outB;
          }
          case "link": {
            const outB: { type: "link"; label: string; href: string } = {
              type: "link",
              label: block.label,
              href: block.href,
            };
            syncText(
              block.label,
              prevB?.type === "link" ? prevB.label : undefined,
              prevEnB?.type === "link" ? prevEnB.label : undefined,
              "news link button label",
              (v) => {
                outB.label = v;
              },
            );
            return outB;
          }
          case "images": {
            return {
              type: "images",
              images: block.images.map((img, i) => {
                const prevImgs = prevB?.type === "images" ? prevB.images : undefined;
                const prevEnImgs = prevEnB?.type === "images" ? prevEnB.images : undefined;
                const pIdx = prevImgs?.findIndex((p) => p.src === img.src) ?? -1;
                return syncNewsPhoto(
                  img,
                  pIdx >= 0 ? prevImgs?.[pIdx] : prevImgs?.[i],
                  pIdx >= 0 ? prevEnImgs?.[pIdx] : prevEnImgs?.[i],
                );
              }),
            };
          }
        }
      }),
    };

    syncText(article.title, prevArt?.title, prevEnArt?.title, "news article title", (v) => {
      out.title = v;
    });
    syncText(article.excerpt, prevArt?.excerpt, prevEnArt?.excerpt, "news article summary excerpt", (v) => {
      out.excerpt = v;
    });

    return out;
  });

  /* ----- 12. layout（サイト構成・配置設定の同期＋alt自動英訳） ----- */
  let nextLayout: SiteLayoutConfig | undefined;
  if (nextJa.layout) {
    nextLayout = structuredClone(nextJa.layout);
    const syncSlideAlt = (
      slide: HeroSlide | undefined,
      prevSlide: HeroSlide | undefined,
      prevEnSlide: HeroSlide | undefined,
      ctx: string,
    ) => {
      if (!slide) return;
      syncText(slide.alt, prevSlide?.alt, prevEnSlide?.alt, ctx, (v) => {
        slide.alt = v;
      });
    };
    syncSlideAlt(
      nextLayout.home?.aboutImage,
      prevJa.layout?.home?.aboutImage,
      prevEn.layout?.home?.aboutImage,
      "home about section photo alt text",
    );
    syncSlideAlt(
      nextLayout.home?.supportFundImage,
      prevJa.layout?.home?.supportFundImage,
      prevEn.layout?.home?.supportFundImage,
      "support donation card photo alt text",
    );
    if (nextLayout.about?.introStripPhotos) {
      nextLayout.about.introStripPhotos.forEach((p, idx) => {
        const pIdx = prevJa.layout?.about?.introStripPhotos?.findIndex((x) => x.src === p.src) ?? -1;
        syncSlideAlt(
          p,
          pIdx >= 0 ? prevJa.layout?.about?.introStripPhotos?.[pIdx] : prevJa.layout?.about?.introStripPhotos?.[idx],
          pIdx >= 0 ? prevEn.layout?.about?.introStripPhotos?.[pIdx] : prevEn.layout?.about?.introStripPhotos?.[idx],
          "club intro photo strip alt text",
        );
      });
    }
  }

  /* ----- キューに積まれた新規・変更テキストのみ一括翻訳 ----- */
  let provider: TranslationProvider = dictCount > 0 ? "dictionary" : "none";
  let warning: string | undefined;

  if (queue.length > 0) {
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const deeplKey = process.env.DEEPL_API_KEY?.trim();
    let translated: string[] | null = null;
    const errors: string[] = [];

    if (geminiKey) {
      try {
        translated = await translateBatchWithGemini(queue, geminiKey);
        provider = "gemini";
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    if (!translated && deeplKey) {
      try {
        translated = await translateBatchWithDeepL(queue, deeplKey);
        provider = "deepl";
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    if (!translated) {
      try {
        translated = await translateBatchWithMyMemory(queue);
        provider = "mymemory";
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
    }

    if (translated) {
      for (let i = 0; i < queue.length; i++) {
        queue[i].apply(translated[i]);
      }
      if (errors.length > 0) {
        warning = `一部フォールバック翻訳を使用しました (${errors[0]})`;
      }
    } else {
      // すべての外部翻訳に失敗した場合も日本語公開は止めず、辞書変換＋かなローマ字でフォールバック
      provider = "dictionary";
      warning = `自動翻訳APIに一時接続できなかったため用語辞書で仮反映しました (${errors[0] ?? "network error"})`;
      for (const item of queue) {
        const fallback = item.kanaHint
          ? kanaToEnglishName(item.kanaHint) ?? applyRowingDictionaryFallback(item.text)
          : applyRowingDictionaryFallback(item.text);
        item.apply(fallback);
      }
    }
  }

  // 主将名が部員一覧の日本語名と一致する場合、部員側の確定ローマ字と完全同期
  if (captainMemberIdx >= 0) {
    const resolvedCaptain = memberNameEnMap.get(nextJa.members[captainMemberIdx].name);
    if (resolvedCaptain) {
      nextClubProfile.captain = resolvedCaptain;
    }
  }

  const dataEn: SiteData = {
    site: nextSite,
    clubProfile: nextClubProfile,
    highlights: nextHighlights,
    seasonResults: nextSeasons,
    historyChapters: nextChapters,
    history: nextHistory,
    schedule: nextSchedule,
    members: nextMembers,
    recruitPhotos: nextRecruitPhotos,
    recruitPoints: nextRecruitPoints,
    recruitSteps: nextRecruitSteps,
    faqs: nextFaqs,
    support: nextSupport,
    news: nextNews,
    ...(nextLayout ? { layout: nextLayout } : {}),
  };

  return {
    dataEn,
    summary: {
      provider,
      translatedCount: queue.length + dictCount,
      reusedCount,
      ...(warning ? { warning } : {}),
    },
  };
}
