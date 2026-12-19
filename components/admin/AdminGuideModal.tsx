"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Code2,
  Globe,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type GuideTabId = "basics" | "yearly" | "handover";

const GUIDE_TABS: { id: GuideTabId; label: string; badge?: string }[] = [
  { id: "basics", label: "基本の使い方" },
  { id: "yearly", label: "毎年度の更新" },
  { id: "handover", label: "卒業・引き継ぎ対策", badge: "重要" },
];

/**
 * 管理画面（/admin）常設の使い方・世代引き継ぎマニュアルモーダル。
 * 代が変わっても新しい広報・主務が迷わず運用でき、作成者卒業後もアカウントロックされない対策をまとめています。
 */
export default function AdminGuideModal({
  open,
  initialTab = "basics",
  onClose,
}: {
  open: boolean;
  initialTab?: GuideTabId;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<GuideTabId>(initialTab);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="管理画面 使い方・引き継ぎマニュアル"
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#fdfbf7] shadow-2xl ring-1 ring-black/10"
      >
        {/* ヘッダー */}
        <div className="bg-gradient-to-r from-[#161922] via-[#261620] to-[#7a2332] px-5 pb-4 pt-5 text-white sm:px-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <BookOpen className="h-5 w-5 text-[#f2db9f]" aria-hidden />
              </span>
              <div>
                <p className="font-display text-[10px] tracking-[0.26em] text-[#f2db9f]">
                  OPERATION &amp; HANDOVER GUIDE
                </p>
                <h2 className="font-serif text-base font-bold sm:text-lg">
                  管理画面 使い方・卒業引き継ぎマニュアル
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 3タブ切替 */}
          <div className="mt-4 flex flex-wrap gap-1.5 rounded-2xl bg-black/25 p-1">
            {GUIDE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition",
                    active
                      ? "bg-[#fdfbf7] text-ink shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[9px] font-bold leading-none",
                        active ? "bg-enji text-white" : "bg-[#c9a961] text-[#161922]",
                      )}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 本文スクロール領域 */}
        <div className="space-y-6 overflow-y-auto px-5 py-6 text-sm leading-relaxed text-ink sm:px-7">
          {activeTab === "basics" && (
            <>
              <section className="space-y-3">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
                  <Upload className="h-4 w-4 shrink-0" aria-hidden />
                  1. 基本の編集〜公開（3ステップ）
                </h3>
                <ol className="grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      step: "STEP 1",
                      title: "プレビューを見ながら編集",
                      body: "右側のブラウザ風プレビューと①②③の番号ガイドを見ながら、文字・写真・サイト構成を直感的に編集できます。",
                    },
                    {
                      step: "STEP 2",
                      title: "右上の「公開」を押す",
                      body: "変更があると「未公開の変更あり」に変わります。編集が終わったら右上の「変更をサイトに公開する」を押します。",
                    },
                    {
                      step: "STEP 3",
                      title: "自動英訳＋約1分で本番反映",
                      body: "追加・変更した日本語は自動で英語に翻訳され、日本語版・英語版ともに同時保存されます。約1分後に本番サイトへ反映されます。",
                    },
                  ].map((item) => (
                    <li
                      key={item.step}
                      className="rounded-2xl border border-black/8 bg-[#f5f0e6] p-4"
                    >
                      <p className="font-display text-[11px] font-semibold tracking-widest text-enji">
                        {item.step}
                      </p>
                      <p className="mt-1 text-xs font-bold text-ink">{item.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-nezumi-dark">{item.body}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="space-y-3 border-t border-black/8 pt-5">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
                  <Camera className="h-4 w-4 shrink-0" aria-hidden />
                  2. お知らせに複数枚の写真を載せるコツ
                </h3>
                <ul className="space-y-2.5 rounded-2xl border border-black/8 bg-white p-4 text-xs text-nezumi-dark">
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                    <span>
                      <strong className="text-ink">記事トップのギャラリー：</strong>
                      「写真を追加（複数選択OK）」からスマホやPCの写真をまとめて選べます。1枚目が一覧の表紙になり、「☆ 表紙に」でいつでも入れ替えできます。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                    <span>
                      <strong className="text-ink">本文の途中に差し込む：</strong>
                      本文ブロックの「＋ 写真」を押すと、文章の合間にも1枚〜複数枚の写真をキャプション付きで挿入できます。
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                    <span>
                      <strong className="text-ink">写真の枚数と容量：</strong>
                      自動リサイズされますが、10枚以上まとめて上げる場合は
                      <strong className="text-ink">5〜8枚ずつに分けて「公開」</strong>
                      するとエラーなく確実に保存できます。
                    </span>
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5 border-t border-black/8 pt-5">
                <div className="flex items-start gap-2.5 rounded-2xl border border-enji/15 bg-enji-light/40 p-4 text-xs text-ink">
                  <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                  <div>
                    <p className="font-bold text-enji">編集をやり直したい・過去に戻したい場合</p>
                    <p className="mt-1 leading-relaxed text-nezumi-dark">
                      公開前にやり直したいときは右上の再読込アイコン（↻）を押せば公開中の状態に戻ります。公開後に間違えた場合も、GitHubに全履歴が残るためいつでも復元できます。
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === "yearly" && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 shrink-0 text-enji" aria-hidden />
                <h3 className="font-serif text-base font-bold text-enji">
                  毎年度（春・幹部交代時）の更新チェックリスト
                </h3>
              </div>
              <p className="text-xs text-nezumi-dark">
                毎年4月の新歓・幹部交代タイミングで、この4箇所をこの管理画面だけで更新できます（外部ツールやコード編集は不要です）。
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    step: "CHECK 01",
                    title: "部員紹介（主将も自動連動・役職自動整理）",
                    desc: "①卒業生を削除 → ②「全員の学年を1つ上げる」を押す → ③新入部員を追加 → ④新主将の役職を「主将」にすると基本情報の主将も自動で切り替わります。公開ページは自動で「幹部 → 漕手（学年順）→ マネージャー（学年順）」に整列されます。",
                  },
                  {
                    step: "CHECK 02",
                    title: "基本情報・SNS／サイト構成タブ",
                    desc: "部員数同期ボタンで部員数を揃え、新歓Instagram（@chibarowing_shinkan20XX）を新年度アカウントへ変更。サイト構成タブでトップ写真・セクション順番・部紹介スライド写真も自由に更新できます。",
                  },
                  {
                    step: "CHECK 03",
                    title: "戦績タブ（個人プロフィールへ自動連動）",
                    desc: "インカレ・東日本選手権・東日本新人などの結果を年度別に追加。クルー名に部員のフルネームを入れると、部員紹介の各選手プロフィールに大会実績が自動で紐付きます。入賞は「主な実績」にも追記してください。",
                  },
                  {
                    step: "CHECK 04",
                    title: "新歓・FAQ／年間スケジュール",
                    desc: "新歓ページの3枚写真・よくある質問・各月イベントの写真を最新のベストショットへ差し替えます。",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-black/8 bg-white p-4 text-xs shadow-2xs"
                  >
                    <p className="font-display text-[10px] font-semibold tracking-[0.2em] text-enji">
                      {item.step}
                    </p>
                    <p className="mt-1 font-bold text-ink">{item.title}</p>
                    <p className="mt-1.5 leading-relaxed text-nezumi-dark">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "handover" && (
            <div className="space-y-5">
              {/* 最重要安心メッセージ */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-xs text-emerald-950">
                <p className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
                  普段の更新は「この管理画面（/admin）」だけで100%完結します
                </p>
                <p className="mt-1.5 leading-relaxed">
                  お知らせ・部員紹介・戦績・年間スケジュール・歴史・新歓・サイト構成・写真の変更は、
                  <strong>Antigravity や GitHub・Vercel へログインしなくても</strong>
                  、スマホやPCのブラウザからこの管理画面を開くだけで次世代の部員がずっと編集できます。
                </p>
              </div>

              {/* 1. 大学メール失効対策 */}
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden />
                  1. 大学メール失効を防ぐ対策（在学中に1回だけ実施）
                </h3>
                <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-950">
                  <p className="flex items-start gap-2 font-bold text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                    <span>
                      大学の学生メールアドレス（@student.gs.chiba-u.jp 等）は卒業後に失効するため、
                      GitHub・Vercel の登録メールを<strong>部活共用の永久アドレス</strong>（
                      <code className="rounded bg-white px-1.5 py-0.5 font-mono">
                        chiba-rowing@hotmail.co.jp
                      </code>
                      ）へ切り替えておくと安心です。
                    </span>
                  </p>
                  <ul className="list-disc space-y-1.5 pl-5">
                    <li>
                      <strong>GitHub のメール変更：</strong>
                      GitHub → Settings → Emails で{" "}
                      <code className="rounded bg-white px-1 py-0.5 font-mono">
                        chiba-rowing@hotmail.co.jp
                      </code>{" "}
                      を追加・認証（Verify）し、<strong>Primary email</strong> に変更（大学のアドレスは削除）。バックアップ用リカバリーコードも部活の引き継ぎ資料に保管。
                    </li>
                    <li>
                      <strong>Vercel のメール変更：</strong>
                      Vercel → Account Settings → General → Email を同じく部活共用アドレスに変更（またはGitHub連携ログインを部活共用GitHubに統一）。
                    </li>
                    <li>
                      <strong>ログイン情報・2段階認証の共有：</strong>
                      主務・広報担当の引き継ぎフォルダに「管理画面パスワード」「部活共用メール」「GitHub／Vercelの引き継ぎ手順」を安全にまとめておきます（SNSや公開場所には絶対に書かないこと）。
                    </li>
                  </ul>
                </div>
              </section>

              {/* 2. 年1回のメンテ（トークン・パスワード・ドメイン） */}
              <section className="space-y-2.5 border-t border-black/8 pt-4">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
                  <KeyRound className="h-4 w-4 shrink-0" aria-hidden />
                  2. 引き継ぎ時・エラー時に触る環境変数（Vercel）
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                  <div className="rounded-2xl border border-black/8 bg-white p-3.5">
                    <p className="font-bold text-ink">
                      <code className="rounded bg-[#efe8dc] px-1.5 py-0.5 font-mono text-enji">
                        GITHUB_TOKEN
                      </code>
                      （公開エラー時の再発行）
                    </p>
                    <p className="mt-1 leading-relaxed text-nezumi-dark">
                      管理画面で「公開エラー」が出たらトークンの有効期限切れです。GitHub の
                      Settings → Developer settings → Fine-grained tokens で Contents (Read and
                      write) のトークンを再発行し、Vercel の Environment Variables を更新→再デプロイします。
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/8 bg-white p-3.5">
                    <p className="font-bold text-ink">
                      <code className="rounded bg-[#efe8dc] px-1.5 py-0.5 font-mono text-enji">
                        ADMIN_PASSWORD
                      </code>
                      （代交代ごとの変更推奨）
                    </p>
                    <p className="mt-1 leading-relaxed text-nezumi-dark">
                      幹部交代・卒業のタイミングで Vercel の{" "}
                      <code className="font-mono">ADMIN_PASSWORD</code>{" "}
                      を新しい英数字・記号12文字以上へ変更し再デプロイすると安全です（5回失敗で15分自動ロック・24時間自動ログアウト保護あり）。
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/8 bg-white p-3.5">
                    <p className="font-bold text-ink">
                      <code className="rounded bg-[#efe8dc] px-1.5 py-0.5 font-mono text-enji">
                        GEMINI_API_KEY
                      </code>
                      （自動英訳AI）
                    </p>
                    <p className="mt-1 leading-relaxed text-nezumi-dark">
                      無料枠の Google AI Studio キーで日本語変更を自動英訳しています。万一キーが切れても自動で無料の辞書翻訳へ切り替わるためサイト公開は止まりません。
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/8 bg-white p-3.5">
                    <p className="flex items-center gap-1 font-bold text-ink">
                      <Globe className="h-3.5 w-3.5 text-enji" aria-hidden />
                      独自ドメイン（Cloudflare 管理）
                    </p>
                    <p className="mt-1 leading-relaxed text-nezumi-dark">
                      独自ドメインをOB・外部管理にする場合は、ドメイン管理者連絡先と Vercel
                      のドメイン設定（A / CNAME レコード）を毎年引き継ぎリストに残しておきます。
                    </p>
                  </div>
                </div>
              </section>

              {/* 3. 将来また大改造したくなった場合（Antigravity不要で誰でも引き継げる） */}
              <section className="space-y-2 border-t border-black/8 pt-4">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
                  <Code2 className="h-4 w-4 shrink-0" aria-hidden />
                  3. 将来、後輩が新機能を追加・大改造したくなったら？
                </h3>
                <div className="rounded-2xl border border-black/8 bg-[#f5f0e6] p-4 text-xs leading-relaxed text-nezumi-dark">
                  <p>
                    このサイトのソースコードは標準的な <strong>Next.js + Tailwind CSS</strong>{" "}
                    で書かれており、すべて GitHub（
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">
                      25zb1025-beep/chibaunivcrew
                    </code>
                    ）に保管されています。
                  </p>
                  <p className="mt-1.5">
                    特定の人のPCにしかデータがない状態ではないため、数年後に別の後輩が自分のPCに{" "}
                    <strong>Antigravity</strong> や <strong>VS Code / Cursor</strong>{" "}
                    等を入れて GitHub からダウンロード（<code className="font-mono">git clone</code>
                    ）すれば、そのままAIに相談しながらデザイン変更や新機能追加を引き継ぐことができます。
                  </p>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* フッター */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/8 bg-[#f5f0e6] px-5 py-3.5 sm:px-7">
          <p className="text-[11px] text-nezumi">
            このマニュアルは管理画面の左下「使い方・引き継ぎ対策」からいつでも開けます
          </p>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-enji px-6 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-enji-dark"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
