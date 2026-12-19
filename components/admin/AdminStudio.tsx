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

const tabs: { id: TabId; label: string; Icon: typeof FileText; desc: string }[] = [
  { id: "news", label: "お知らせ", Icon: FileText, desc: "大会結果や新歓のニュース記事を作成・編集" },
  { id: "members", label: "部員紹介", Icon: Users, desc: "新入部員追加・学年繰り上げ・顔写真とプロフィール編集" },
  { id: "results", label: "戦績", Icon: Trophy, desc: "年度別の大会結果・主な実績ハイライトの追加と編集" },
  { id: "schedule", label: "年間スケジュール", Icon: CalendarDays, desc: "13イベントの説明と写真ギャラリー・表紙設定" },
  { id: "history", label: "部の歴史", Icon: BookOpen, desc: "1924年からの年表とアーカイブ写真の追加・編集" },
  { id: "recruit", label: "新歓・FAQ", Icon: Sparkles, desc: "入部ページの写真3枚・魅力・見学の流れ・よくある質問" },
  { id: "settings", label: "基本情報・SNS", Icon: Settings, desc: "部員数・新歓Instagram・トップ背景・千葉大学基金などのご支援情報（主将は部員紹介から自動連動）" },
  { id: "layout", label: "サイト構成・配置", Icon: LayoutGrid, desc: "ページ全体のセクション順番・写真差し替え・左右配置・ロゴ透かし・部紹介フェード写真を編集" },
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
      // 削除済み・未参照の仮アップロード画像は送信対象から自動除外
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

  /* ===== ロード中 ===== */
  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <p className="text-sm font-bold text-nezumi-dark">管理画面を準備中...</p>
      </div>
    );
  }

  /* ===== ログイン画面 ===== */
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#f8f9fa] via-white to-[#f6eaec] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 ring-black/5">
          <div className="flex flex-col items-center text-center">
            <Image
              src="/images/logo.png"
              alt="千葉大学体育会漕艇部 部章"
              width={64}
              height={64}
              className="h-16 w-16"
            />
            <p className="mt-4 font-display text-xs tracking-[0.3em] text-enji">ADMIN STUDIO</p>
            <h1 className="mt-1 font-serif text-2xl font-bold text-ink">
              千葉大学漕艇部 管理画面
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-nezumi-dark">
              お知らせ・戦績・部員紹介・写真をブラウザから簡単に編集・公開できます。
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
              className="w-full cursor-pointer rounded-xl bg-enji py-3 text-sm font-bold text-white shadow-md shadow-enji/20 transition hover:bg-enji-dark disabled:opacity-50"
            >
              {loggingIn ? "確認中..." : "管理画面にログイン"}
            </button>
          </form>

          <div className="mt-6 border-t border-black/5 pt-4 text-center">
            <Link href="/" className="text-xs font-bold text-nezumi-dark hover:text-enji">
              ← 公式サイトに戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ===== 管理スタジオ本体 ===== */
  const currentTabMeta = tabs.find((t) => t.id === activeTab)!;

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-20">
      {/* 上部固定ヘッダー */}
      <header className="sticky top-0 z-40 border-b border-black/8 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <Image src="/images/logo.png" alt="部章" width={36} height={36} className="h-9 w-9" />
            <div>
              <p className="font-serif text-sm font-bold text-ink md:text-base">
                千葉大学漕艇部 かんたん管理画面
              </p>
              <div className="flex items-center gap-2 text-[11px] text-nezumi">
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex items-center gap-1 font-bold text-enji hover:underline"
                >
                  公開サイトを見る
                  <ExternalLink className="h-3 w-3" />
                </Link>
                {store?.mode === "github" && <span>・自動公開モード</span>}
                {store?.mode === "local" && <span>・ローカルテストモード</span>}
                <span className="hidden sm:inline">
                  ・英語自動翻訳ON
                  {store?.translationProvider === "gemini"
                    ? "（Gemini AI）"
                    : store?.translationProvider === "deepl"
                      ? "（DeepL）"
                      : ""}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dirty && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
                未公開の変更あり
                {stagedImages.length > 0 ? `（写真 ${stagedImages.length}枚）` : ""}
              </span>
            )}

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={publishing || !dirty || !data || (store !== null && !store.canPublish)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-enji px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-enji/25 transition hover:bg-enji-dark disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
            >
              <Upload className="h-4 w-4" aria-hidden />
              {publishing ? "自動英訳・公開中..." : "変更をサイトに公開する"}
            </button>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-enji/30 bg-enji-light/50 px-3 py-2 text-xs font-bold text-enji transition hover:bg-enji hover:text-white"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden />
              <span>使い方ガイド</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (dirty && !window.confirm("未公開の変更を破棄して最新データを読み込み直しますか？")) return;
                void loadContent();
              }}
              aria-label="最新データを再読み込み"
              title="最新データを再読み込み"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-black/10 bg-white text-nezumi-dark hover:border-enji hover:text-enji"
            >
              <RefreshCw className={cn("h-4 w-4", loadingData && "animate-spin")} />
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-bold text-nezumi-dark hover:border-red-300 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">ログアウト</span>
            </button>
          </div>
        </div>

        {/* タブバー */}
        <div className="border-t border-black/5 bg-white">
          <div className="mx-auto flex max-w-[1440px] items-center gap-1.5 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:px-8">
            {tabs.map(({ id, label, Icon }) => {
              const active = id === activeTab;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition",
                    active
                      ? "bg-enji text-white shadow-xs"
                      : "text-nezumi-dark hover:bg-paper hover:text-enji",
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

      <main className="mx-auto max-w-[1440px] px-4 pt-6 md:px-8">
        {/* 公開設定未完了アラート */}
        {store && !store.canPublish && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              現在、本番への保存用トークン（<code className="font-mono font-bold">GITHUB_TOKEN</code>）が未設定のため「公開」ボタンが無効になっています。Vercel の環境変数にトークンを設定すると、ここから直接サイトを更新できるようになります。
            </p>
          </div>
        )}

        {/* 通知バナー */}
        {banner && (
          <div
            className={cn(
              "mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-bold",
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

        {/* セクション見出し */}
        <div className="mb-5">
          <h1 className="font-serif text-xl font-bold text-ink md:text-2xl">
            {currentTabMeta.label}
          </h1>
          <p className="mt-1 text-xs text-nezumi-dark md:text-sm">{currentTabMeta.desc}</p>
        </div>

        {/* エディター本体 */}
        {loadingData || !data ? (
          <div className="rounded-3xl border border-black/8 bg-white p-12 text-center text-sm text-nezumi">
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

      <AdminGuideModal open={showGuide} onClose={() => setShowGuide(false)} />
    </div>
  );
}
