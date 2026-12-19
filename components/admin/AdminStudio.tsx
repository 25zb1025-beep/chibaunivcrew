"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  LayoutGrid,
  Lock,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  Users,
} from "lucide-react";
import { resolveCaptainName, type SiteData } from "@/lib/data";
import { cn } from "@/lib/utils";
import AdminGuideModal from "./AdminGuideModal";
import LayoutEditor from "./LayoutEditor";
import MembersEditor from "./MembersEditor";
import { HistoryEditor, RecruitEditor, ScheduleEditor, SettingsEditor } from "./MoreEditors";
import NewsEditor from "./NewsEditor";
import ResultsEditor from "./ResultsEditor";
import type { StagedUpload } from "./imageUpload";

type TabId =
  | "news"
  | "members"
  | "results"
  | "schedule"
  | "history"
  | "recruit"
  | "settings"
  | "layout";

type StoreInfo = {
  mode: "github" | "local" | "unconfigured";
  repo: string;
  branch: string;
  hasDeployHook: boolean;
  canPublish: boolean;
  translationProvider?: "gemini" | "deepl" | "free";
};

type TabDef = {
  id: TabId;
  group: "content" | "site";
  en: string;
  label: string;
  Icon: typeof FileText;
  desc: string;
};

const tabs: TabDef[] = [
  {
    id: "news",
    group: "content",
    en: "NEWS",
    label: "お知らせ",
    Icon: FileText,
    desc: "大会結果や新歓のニュース記事を作成・編集",
  },
  {
    id: "members",
    group: "content",
    en: "MEMBERS",
    label: "部員紹介",
    Icon: Users,
    desc: "新入部員追加・学年繰り上げ・顔写真とプロフィール編集",
  },
  {
    id: "results",
    group: "content",
    en: "RESULTS",
    label: "戦績",
    Icon: Trophy,
    desc: "年度別の大会結果・主な実績ハイライトの追加と編集",
  },
  {
    id: "schedule",
    group: "content",
    en: "SCHEDULE",
    label: "年間スケジュール",
    Icon: CalendarDays,
    desc: "年間イベントの説明と写真ギャラリー・表紙設定",
  },
  {
    id: "history",
    group: "content",
    en: "HISTORY",
    label: "部の歴史",
    Icon: BookOpen,
    desc: "1924年からの年表とアーカイブ写真の追加・編集",
  },
  {
    id: "recruit",
    group: "content",
    en: "JOIN US & FAQ",
    label: "新歓・FAQ",
    Icon: Sparkles,
    desc: "入部ページの写真3枚・魅力・見学の流れ・よくある質問",
  },
  {
    id: "settings",
    group: "site",
    en: "SETTINGS",
    label: "基本情報・SNS",
    Icon: Settings,
    desc: "部員数・新歓Instagram・トップ背景・千葉大学基金などのご支援情報",
  },
  {
    id: "layout",
    group: "site",
    en: "SITE DESIGN",
    label: "サイト構成・配置",
    Icon: LayoutGrid,
    desc: "セクション順番・写真差し替え・左右配置・ロゴ透かし・部紹介フェード写真",
  },
];

export default function AdminStudio() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [store, setStore] = useState<StoreInfo | null>(null);

  /* ログインフォーム */
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  /* コンテンツ編集ステート */
  const [activeTab, setActiveTab] = useState<TabId>("news");
  const [data, setData] = useState<SiteData | null>(null);
  const [dirty, setDirty] = useState(false);
  const [stagedImages, setStagedImages] = useState<StagedUpload[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [guideTab, setGuideTab] = useState<"basics" | "yearly" | "handover">("basics");
  const [showGuide, setShowGuide] = useState(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string; url?: string } | null>(
    null,
  );

  const stagedPreviews = Object.fromEntries(
    stagedImages.map((img) => [img.publicPath, img.dataUrl]),
  );

  const loadContent = useCallback(async () => {
    setLoadingData(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const json = (await res.json()) as { data?: SiteData; store?: StoreInfo; error?: string };
      if (!res.ok || !json.data) {
        throw new Error(json.error ?? "データの読み込みに失敗しました。");
      }
      const syncedData: SiteData = {
        ...json.data,
        clubProfile: {
          ...json.data.clubProfile,
          captain: resolveCaptainName(json.data.members, json.data.clubProfile.captain),
        },
      };
      setData(syncedData);
      if (json.store) setStore(json.store);
      setDirty(false);
      setStagedImages([]);
    } catch (e) {
      setBanner({
        type: "error",
        text: e instanceof Error ? e.message : "データの読み込みに失敗しました。",
      });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const json = (await res.json()) as {
          authenticated: boolean;
          configured: boolean;
          store?: StoreInfo;
        };
        setAuthenticated(json.authenticated);
        setConfigured(json.configured);
        setStore(json.store ?? null);
        if (json.authenticated) {
          await loadContent();
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [loadContent]);

  /* 未保存離脱警告 */
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setLoginError(json.error ?? "ログインに失敗しました。");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadContent();
    } catch {
      setLoginError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (dirty && !window.confirm("未公開の変更が失われますが、ログアウトしますか？")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
    setDirty(false);
    setStagedImages([]);
  };

  const updateData = (updater: (prev: SiteData) => SiteData) => {
    setData((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
    setBanner(null);
  };

  const stageImage = (upload: StagedUpload) => {
    setStagedImages((prev) => [
      ...prev.filter((x) => x.publicPath !== upload.publicPath),
      upload,
    ]);
    setDirty(true);
  };

  const handlePublish = async () => {
    if (!data) return;
    setPublishing(true);
    setBanner(null);
    try {
      const serialized = JSON.stringify(data);
      const activeImages = stagedImages.filter((img) => serialized.includes(img.publicPath));
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data,
          images: activeImages.map(({ publicPath, base64 }) => ({ publicPath, base64 })),
        }),
      });
      if (res.status === 413) {
        throw new Error(
          "1回に送信する写真の合計容量が大きすぎます。写真を5〜8枚ずつに分けて「変更をサイトに公開する」を押してください。",
        );
      }
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        result?: {
          mode: string;
          commitUrl?: string;
          deployHookTriggered?: boolean;
          uploadedCount: number;
          englishSynced?: boolean;
        };
        translation?: {
          provider: string;
          translatedCount: number;
          reusedCount: number;
          warning?: string;
        };
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "公開に失敗しました。");
      }
      setDirty(false);
      setStagedImages([]);
      const r = json.result;
      const tr = json.translation;
      const enNote = r?.englishSynced
        ? tr && tr.translatedCount > 0
          ? `・変更${tr.translatedCount}項目を自動英訳して英語版も同時更新`
          : "・英語版も同期済み"
        : "";
      const warnNote = tr?.warning ? `（※${tr.warning}）` : "";
      setBanner({
        type: "success",
        text:
          r?.mode === "github"
            ? `保存・公開リクエストを送信しました（新規写真 ${r.uploadedCount}枚${enNote}）。約1分後に本番サイトへ反映されます！${warnNote}`
            : `ローカルファイルへ保存しました（新規写真 ${r?.uploadedCount ?? 0}枚${enNote}）。${warnNote}`,
        url: r?.commitUrl,
      });
    } catch (e) {
      setBanner({
        type: "error",
        text: e instanceof Error ? e.message : "公開処理中にエラーが発生しました。",
      });
    } finally {
      setPublishing(false);
    }
  };

  const openGuideOn = (tab: "basics" | "yearly" | "handover") => {
    setGuideTab(tab);
    setShowGuide(true);
  };

  /* ===== ロード中 ===== */
  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f5f0e6]">
        <div className="flex flex-col items-center gap-3">
          <Image src="/images/logo.png" alt="部章" width={48} height={48} className="h-12 w-12 animate-pulse" />
          <p className="text-xs font-bold tracking-widest text-nezumi-dark">STUDIO LOADING...</p>
        </div>
      </div>
    );
  }

  /* ===== ログイン画面（公式サイトのオープニング演出と調和した洗練デザイン） ===== */
  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,#faf6ef_0%,#f5f0e6_58%,#ebe2d3_100%)] px-4 py-12">
        <Image
          src="/images/logo.png"
          alt=""
          width={560}
          height={560}
          aria-hidden
          className="pointer-events-none absolute opacity-[0.07]"
        />
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-black/8 bg-[#fdfbf7]/95 shadow-[0_24px_60px_-24px_rgba(20,33,61,0.28)] backdrop-blur-md">
          <div className="h-1.5 w-full bg-gradient-to-r from-enji via-[#c9a961] to-enji" />
          <div className="p-8 sm:p-9">
            <div className="flex flex-col items-center text-center">
              <Image
                src="/images/logo.png"
                alt="千葉大学体育会漕艇部 部章"
                width={60}
                height={60}
                className="h-15 w-15 drop-shadow-xs"
              />
              <p className="mt-4 font-display text-[11px] font-medium tracking-[0.34em] text-enji">
                OFFICIAL STUDIO
              </p>
              <Image
                src="/images/calligraphy-title.png"
                alt="千葉大学漕艇部"
                width={955}
                height={156}
                className="mt-2 h-9 w-auto object-contain"
              />
              <p className="mt-2.5 text-xs leading-relaxed text-nezumi-dark">
                お知らせ・部員・戦績・写真・サイト構成まで、プレビューを見ながら直感的に更新できます。
              </p>
            </div>

            {!configured && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                管理パスワード（環境変数 <code className="font-mono font-bold">ADMIN_PASSWORD</code>）がまだ設定されていません。Vercel の環境変数に設定してください。
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-ink">管理パスワード</span>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nezumi" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="パスワードを入力"
                    autoFocus
                    required
                    className="w-full rounded-xl border border-black/15 bg-white py-3 pl-10 pr-10 text-sm text-ink focus:border-enji focus:outline-none focus:ring-2 focus:ring-enji/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "パスワードを隠す" : "パスワードを表示"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-nezumi hover:text-ink"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {loginError && (
                <p className="flex items-center gap-1.5 text-xs font-bold text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn || !configured}
                className="w-full cursor-pointer rounded-full bg-enji py-3.5 text-sm font-bold text-white shadow-lg shadow-enji/25 transition hover:-translate-y-0.5 hover:bg-enji-dark disabled:opacity-50"
              >
                {loggingIn ? "確認中..." : "管理スタジオを開く"}
              </button>
            </form>

            <div className="mt-6 border-t border-black/8 pt-4 text-center">
              <Link href="/" className="text-xs font-bold text-nezumi-dark transition hover:text-enji">
                ← 公式サイトに戻る
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ===== 管理スタジオ本体（左ダークサイドバー × 暖色アイボリーワークスペース） ===== */
  const currentTabMeta = tabs.find((t) => t.id === activeTab)!;
  const contentTabs = tabs.filter((t) => t.group === "content");
  const siteTabs = tabs.filter((t) => t.group === "site");

  const getTabCount = (id: TabId): number | null => {
    if (!data) return null;
    if (id === "news") return data.news.length;
    if (id === "members") return data.members.length;
    if (id === "schedule") return data.schedule.length;
    if (id === "history") return data.history.length;
    return null;
  };

  return (
    <div className="flex min-h-screen bg-[#f5f0e6]">
      {/* ===== PC用 左サイドバー（公式サイトの濃紺×臙脂×ゴールドの世界観） ===== */}
      <aside className="sticky top-0 hidden h-dvh w-[238px] shrink-0 flex-col border-r border-white/10 bg-[#161922] text-white lg:flex">
        <div className="h-1 w-full bg-gradient-to-r from-enji via-[#c9a961] to-enji" />

        {/* ブランドロゴ */}
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/logo.png"
              alt="部章"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0"
            />
            <div className="min-w-0">
              <Image
                src="/images/calligraphy-title.png"
                alt="千葉大学漕艇部"
                width={955}
                height={156}
                className="h-[22px] w-auto brightness-0 invert"
              />
              <p className="mt-1 font-display text-[10px] tracking-[0.26em] text-[#e8ce8a]">
                OFFICIAL STUDIO
              </p>
            </div>
          </div>
        </div>

        {/* サイドナビ */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 [scrollbar-width:thin]">
          <div>
            <p className="mb-1.5 px-3 font-display text-[10px] tracking-[0.24em] text-white/40">
              CONTENT
            </p>
            <div className="space-y-1">
              {contentTabs.map(({ id, label, Icon }) => {
                const active = id === activeTab;
                const count = getTabCount(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all",
                      active
                        ? "bg-enji text-white shadow-md shadow-enji/30"
                        : "text-white/75 hover:bg-white/[0.07] hover:text-white",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden />
                      {label}
                    </span>
                    {count !== null && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 font-display text-[10px]",
                          active ? "bg-white/20 text-white" : "bg-white/10 text-white/55",
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 px-3 font-display text-[10px] tracking-[0.24em] text-white/40">
              SITE &amp; DESIGN
            </p>
            <div className="space-y-1">
              {siteTabs.map(({ id, label, Icon }) => {
                const active = id === activeTab;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all",
                      active
                        ? "bg-enji text-white shadow-md shadow-enji/30"
                        : "text-white/75 hover:bg-white/[0.07] hover:text-white",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* 下部ユーティリティ（公開サイト・引き継ぎガイド・ログアウト） */}
        <div className="space-y-2 border-t border-white/10 p-3.5">
          <div className="rounded-xl bg-white/[0.05] px-3 py-2 text-[10.5px] leading-relaxed text-white/65">
            <p className="flex items-center gap-1.5 font-bold text-white/90">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  store?.canPublish ? "bg-emerald-400" : "bg-amber-400",
                )}
              />
              {store?.mode === "github"
                ? "自動公開モード"
                : store?.mode === "local"
                  ? "ローカル確認モード"
                  : "公開設定待ち"}
            </p>
            <p className="mt-0.5 text-[10px] text-white/55">
              英語自動翻訳 ON
              {store?.translationProvider === "gemini" ? " (Gemini AI)" : ""}
            </p>
          </div>

          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <span>公開サイトを開く</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#e8ce8a]" aria-hidden />
          </Link>

          <button
            type="button"
            onClick={() => openGuideOn("handover")}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-[#c9a961]/15 px-3 py-2 text-xs font-bold text-[#f2db9f] transition hover:bg-[#c9a961]/25"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
              使い方・引き継ぎ対策
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white/55 transition hover:bg-red-500/15 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden />
            ログアウト
          </button>
        </div>
      </aside>

      {/* ===== メイン編集エリア ===== */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* 上部スティッキーアクションバー */}
        <header className="sticky top-0 z-30 border-b border-black/8 bg-[#fdfbf7]/92 backdrop-blur-md">
          {/* モバイル・タブレット用の上段ブランドバー */}
          <div className="flex items-center justify-between gap-2 border-b border-black/6 bg-[#161922] px-4 py-2.5 text-white lg:hidden">
            <div className="flex items-center gap-2">
              <Image src="/images/logo.png" alt="部章" width={28} height={28} className="h-7 w-7" />
              <Image
                src="/images/calligraphy-title.png"
                alt="千葉大学漕艇部"
                width={955}
                height={156}
                className="h-5 w-auto brightness-0 invert"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/90"
              >
                サイト
                <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={() => openGuideOn("basics")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#c9a961]/20 px-2.5 py-1 text-[10px] font-bold text-[#f2db9f]"
              >
                <HelpCircle className="h-3 w-3" />
                ガイド
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="ログアウト"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/10 text-white/80"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 共通メインアクションバー */}
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-7">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-[10px] font-semibold tracking-[0.28em] text-enji">
                  {currentTabMeta.en}
                </span>
                <span className="h-px w-5 bg-enji/35" aria-hidden />
                <span className="hidden text-[11px] text-nezumi sm:inline">
                  {currentTabMeta.desc}
                </span>
              </div>
              <h1 className="font-serif text-lg font-bold text-ink md:text-xl">
                {currentTabMeta.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {dirty ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300/70">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-600" />
                  未公開の変更あり
                  {stagedImages.length > 0 ? `（写真 ${stagedImages.length}枚）` : ""}
                </span>
              ) : (
                <span className="hidden items-center gap-1.5 rounded-full bg-[#efe8dc] px-3 py-1 text-[11px] font-bold text-nezumi-dark sm:inline-flex">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                  最新状態
                </span>
              )}

              <button
                type="button"
                onClick={() => void handlePublish()}
                disabled={publishing || !dirty || !data || (store !== null && !store.canPublish)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-enji px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-enji/25 transition hover:-translate-y-0.5 hover:bg-enji-dark disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm",
                )}
              >
                <Upload className="h-4 w-4" aria-hidden />
                {publishing ? "自動英訳・公開中..." : "変更をサイトに公開する"}
              </button>

              <button
                type="button"
                onClick={() => openGuideOn("basics")}
                className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-enji/25 bg-enji-light/50 px-3.5 py-2 text-xs font-bold text-enji transition hover:bg-enji hover:text-white md:inline-flex"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden />
                ガイド
              </button>

              <button
                type="button"
                onClick={() => {
                  if (dirty && !window.confirm("未公開の変更を破棄して最新データを読み込み直しますか？"))
                    return;
                  void loadContent();
                }}
                aria-label="最新データを再読み込み"
                title="最新データを再読み込み"
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-black/10 bg-white text-nezumi-dark transition hover:border-enji hover:text-enji"
              >
                <RefreshCw className={cn("h-4 w-4", loadingData && "animate-spin")} />
              </button>
            </div>
          </div>

          {/* モバイル・タブレット用 横スクロールタブバー */}
          <div className="border-t border-black/6 bg-[#faf6ef] lg:hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
              {tabs.map(({ id, label, Icon }) => {
                const active = id === activeTab;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                      active
                        ? "bg-enji text-white shadow-xs"
                        : "bg-white/80 text-nezumi-dark ring-1 ring-black/6 hover:text-enji",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* ワークスペース本体 */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-20 pt-5 md:px-7">
          {store && !store.canPublish && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p>
                現在、本番への保存用トークン（<code className="font-mono font-bold">GITHUB_TOKEN</code>）が未設定のため「公開」ボタンが無効になっています。Vercel の環境変数にトークンを設定すると、ここから直接サイトを更新できるようになります。
              </p>
            </div>
          )}

          {banner && (
            <div
              className={cn(
                "mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-bold shadow-xs",
                banner.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-800",
              )}
            >
              <span className="flex items-center gap-2">
                {banner.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
                )}
                {banner.text}
              </span>
              {banner.type === "success" && (
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs text-white hover:bg-emerald-800"
                >
                  サイトを確認する
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}

          {loadingData || !data ? (
            <div className="rounded-3xl border border-black/8 bg-[#fdfbf7] p-12 text-center text-sm text-nezumi">
              データを読み込んでいます...
            </div>
          ) : (
            <>
              {activeTab === "news" && (
                <NewsEditor
                  items={data.news}
                  onChange={(news) => updateData((d) => ({ ...d, news }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "members" && (
                <MembersEditor
                  members={data.members}
                  seasonResults={data.seasonResults}
                  profileMemberCount={data.clubProfile.members}
                  onChange={(members) =>
                    updateData((d) => ({
                      ...d,
                      members,
                      clubProfile: {
                        ...d.clubProfile,
                        captain: resolveCaptainName(members, d.clubProfile.captain),
                      },
                    }))
                  }
                  onSyncMemberCount={(count) =>
                    updateData((d) => ({ ...d, clubProfile: { ...d.clubProfile, members: count } }))
                  }
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "results" && (
                <ResultsEditor
                  seasonResults={data.seasonResults}
                  highlights={data.highlights}
                  onChangeSeasons={(seasonResults) => updateData((d) => ({ ...d, seasonResults }))}
                  onChangeHighlights={(highlights) => updateData((d) => ({ ...d, highlights }))}
                />
              )}

              {activeTab === "schedule" && (
                <ScheduleEditor
                  items={data.schedule}
                  onChange={(schedule) => updateData((d) => ({ ...d, schedule }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "history" && (
                <HistoryEditor
                  items={data.history}
                  chapters={data.historyChapters}
                  onChange={(history) => updateData((d) => ({ ...d, history }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "recruit" && (
                <RecruitEditor
                  photos={data.recruitPhotos}
                  points={data.recruitPoints}
                  steps={data.recruitSteps}
                  faqs={data.faqs}
                  onChangePhotos={(recruitPhotos) => updateData((d) => ({ ...d, recruitPhotos }))}
                  onChangePoints={(recruitPoints) => updateData((d) => ({ ...d, recruitPoints }))}
                  onChangeSteps={(recruitSteps) => updateData((d) => ({ ...d, recruitSteps }))}
                  onChangeFaqs={(faqs) => updateData((d) => ({ ...d, faqs }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "settings" && (
                <SettingsEditor
                  site={data.site}
                  clubProfile={data.clubProfile}
                  support={data.support}
                  members={data.members}
                  onJumpToMembers={() => setActiveTab("members")}
                  onChangeSite={(site) => updateData((d) => ({ ...d, site }))}
                  onChangeClubProfile={(clubProfile) => updateData((d) => ({ ...d, clubProfile }))}
                  onChangeSupport={(support) => updateData((d) => ({ ...d, support }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}

              {activeTab === "layout" && (
                <LayoutEditor
                  layout={data.layout}
                  site={data.site}
                  onChange={(layout) => updateData((d) => ({ ...d, layout }))}
                  stagedPreviews={stagedPreviews}
                  onStageImage={stageImage}
                />
              )}
            </>
          )}
        </main>
      </div>

      <AdminGuideModal
        open={showGuide}
        initialTab={guideTab}
        onClose={() => setShowGuide(false)}
      />
    </div>
  );
}
