"use client";

import { useEffect } from "react";
import {
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";

/**
 * 管理画面（/admin）常設の使い方・世代引き継ぎマニュアルモーダル。
 * 代が変わっても新しい広報担当者が迷わず運用できる手順をまとめています。
 */
export default function AdminGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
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
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10"
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between gap-3 border-b border-black/8 bg-gradient-to-r from-[#7a2332] to-[#5e1b29] px-5 py-4 text-white sm:px-7">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 shrink-0 text-[#f2db9f]" aria-hidden />
            <div>
              <h2 className="font-serif text-base font-bold sm:text-lg">
                かんたん管理画面 使い方・引き継ぎガイド
              </h2>
              <p className="text-[11px] text-white/80">
                次世代の広報・主務へ引き継ぐ際も、この画面を見ればすぐ運用できます
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 本文スクロール領域 */}
        <div className="space-y-6 overflow-y-auto px-5 py-6 text-sm leading-relaxed text-ink sm:px-7">
          {/* 1. 基本の編集〜公開 */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
              <Upload className="h-4 w-4 shrink-0" aria-hidden />
              1. 基本の編集〜公開手順（3ステップ）
            </h3>
            <ol className="grid gap-2.5 sm:grid-cols-3">
              {[
                {
                  step: "STEP 1",
                  title: "プレビューを見ながら編集",
                  body: "各タブの右側プレビューと①②③対応ガイドを見ながら、文章・写真・サイト構成を直感的に編集できます。",
                },
                {
                  step: "STEP 2",
                  title: "右上の「公開」を押す",
                  body: "編集すると「未公開の変更あり」が出ます。終わったら右上の「変更をサイトに公開する」を押します。",
                },
                {
                  step: "STEP 3",
                  title: "自動英訳＋約1分で本番反映",
                  body: "新しく追加・変更した日本語は自動で英語に翻訳され、日本語版・英語版ともに GitHub へ同時保存されます。約1分後に本番サイトへ反映されます。",
                },
              ].map((item) => (
                <li
                  key={item.step}
                  className="rounded-2xl border border-black/8 bg-[#f8f9fa] p-3.5"
                >
                  <p className="font-display text-[11px] font-semibold tracking-widest text-enji">
                    {item.step}
                  </p>
                  <p className="mt-1 text-xs font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-nezumi-dark">{item.body}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* 2. 複数写真のコツ */}
          <section className="space-y-2.5 border-t border-black/8 pt-5">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
              <Camera className="h-4 w-4 shrink-0" aria-hidden />
              2. お知らせに複数枚の写真を載せるコツ
            </h3>
            <ul className="space-y-2 rounded-2xl bg-[#f8f9fa] p-4 text-xs text-nezumi-dark">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                <span>
                  <strong className="text-ink">記事トップのギャラリー：</strong>
                  「写真を追加（複数選択OK）」からスマホやPCの写真をまとめて選べます。1枚目が一覧の表紙になり、「☆ 表紙に」ボタンでいつでも変更できます。
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                <span>
                  <strong className="text-ink">本文の途中に差し込む：</strong>
                  本文ブロックの「＋ 写真」を押すと、文章の合間にも1枚〜複数枚の写真をキャプション付きで入れられます。
                </span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-enji" aria-hidden />
                <span>
                  <strong className="text-ink">写真の枚数と容量：</strong>
                  ブラウザで自動リサイズされますが、10枚以上まとめて上げる場合は<strong className="text-ink">5〜8枚ずつに分けて「公開」</strong>を押すとエラーなく確実に保存できます。
                </span>
              </li>
            </ul>
          </section>

          {/* 3. 新年度チェックリスト */}
          <section className="space-y-2.5 border-t border-black/8 pt-5">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
              <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden />
              3. 毎年度（春・幹部交代時）の更新チェックリスト
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                {
                  title: "① 部員紹介タブ（主将も自動連動）",
                  desc: "卒業生を削除 → 学年繰り上げ → 新入部員追加 → 新主将の役職を「主将」にすると基本情報の主将も自動で切り替わります。",
                },
                {
                  title: "② 基本情報・SNS／サイト構成タブ",
                  desc: "部員数・新歓Instagram（例：@chibarowing_shinkan20XX）や、サイト全体のセクション順番・横流れスライド写真を更新。",
                },
                {
                  title: "③ 戦績タブ",
                  desc: "インカレ・東日本新人などの結果を年度別に追加。クルー名に部員のフルネームを入れると部員紹介の個人実績欄にも自動で反映されます。入賞・優勝は「主な実績」にも追記。",
                },
                {
                  title: "④ 新歓・FAQ／年間スケジュール",
                  desc: "新歓用の3枚写真や各イベント写真を新しい年のベストショットへ差し替え。",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-black/8 bg-white p-3.5 text-xs"
                >
                  <p className="font-bold text-ink">{item.title}</p>
                  <p className="mt-1 leading-relaxed text-nezumi-dark">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. 引き継ぎ・トラブル対処 */}
          <section className="space-y-2.5 border-t border-black/8 pt-5">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-enji">
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden />
              4. 引き継ぎ情報・トラブル時の対処
            </h3>
            <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
              <p>
                <strong>■ 管理パスワードの変更・セキュリティ：</strong>
                Vercel 管理画面（プロジェクト設定 → Environment Variables）の{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                  ADMIN_PASSWORD
                </code>{" "}
                を書き換えて再デプロイするだけで変更できます（英数字・記号を混ぜた12文字以上を推奨）。総当たり攻撃対策として5回連続失敗で15分自動ロックされ、ログイン状態も24時間で自動終了します。
              </p>
              <p>
                <strong>■ 公開エラーが出た場合：</strong>
                GitHub 連携トークン（
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                  GITHUB_TOKEN
                </code>
                ）の有効期限切れの可能性があります。GitHub の Fine-grained token を再発行し、Vercel の環境変数を更新してください。
              </p>
              <p>
                <strong>■ 英語版の自動翻訳（高品質化）：</strong>
                日本語で記事・部員・戦績を追加して「公開」を押すだけで、差分だけが自動で英訳され英語版サイトにも反映されます。さらに自然なボート専門表現にしたい場合は、Vercel の環境変数に無料の{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">
                  GEMINI_API_KEY
                </code>{" "}
                （Google AI Studio で取得）を追加すると自動で Gemini AI 翻訳に切り替わります。
              </p>
              <p className="flex items-start gap-1.5">
                <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                <span>
                  <strong>■ 間違えて公開してしまった場合：</strong>
                  すべての変更は GitHub（<code className="font-mono">25zb1025-beep/chibaunivcrew</code>）に履歴が残るため、いつでも過去のバージョンに戻せます。編集途中でやり直したい場合は管理画面右上の更新アイコン（↻）を押してください。
                </span>
              </p>
            </div>
          </section>
        </div>

        {/* フッター */}
        <div className="flex justify-end border-t border-black/8 bg-[#f8f9fa] px-5 py-3.5 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-enji px-6 py-2 text-xs font-bold text-white transition hover:bg-enji-dark"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
