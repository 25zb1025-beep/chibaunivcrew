"use client";

import { useState, type ReactNode } from "react";
import { Eye, HelpCircle, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export type GuideLegendItem = {
  num: string;
  label: string;
};

/** プレビュー内の各要素に重ねて「入力欄のどの項目に対応するか」を示す番号バッジ */
export function PreviewPin({
  num,
  label,
  show,
  className,
}: {
  num: string;
  label?: string;
  show: boolean;
  className?: string;
}) {
  if (!show) return null;
  return (
    <span
      className={cn(
        "pointer-events-none inline-flex items-center gap-1 rounded-full bg-[#7a2332] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-md ring-2 ring-white/90",
        className,
      )}
    >
      <span>{num}</span>
      {label && <span className="whitespace-nowrap text-[9.5px] font-bold">{label}</span>}
    </span>
  );
}

/**
 * 全管理タブ共通の「リアルタイムプレビュー＋入力欄との対応ガイド」コンテナ。
 * - PCでは編集フォームの横に追従表示し、入力するたび即座に本番同様の見た目を反映します。
 * - 「対応ガイド番号」のON/OFF切替で、どの入力項目が画面のどこに表示されるか一目で分かります。
 */
export function AdminPreviewPanel({
  title = "リアルタイムプレビュー",
  subtitle = "左の入力内容がそのまま反映されます",
  modes,
  activeMode,
  onChangeMode,
  legend,
  sticky = true,
  defaultShowGuides = true,
  children,
}: {
  title?: string;
  subtitle?: string;
  modes?: { id: string; label: string }[];
  activeMode?: string;
  onChangeMode?: (id: string) => void;
  legend?: GuideLegendItem[];
  sticky?: boolean;
  defaultShowGuides?: boolean;
  children: (showGuides: boolean) => ReactNode;
}) {
  const [showGuides, setShowGuides] = useState(defaultShowGuides);

  return (
    <aside
      className={cn(
        "overflow-hidden rounded-3xl border border-enji/15 bg-white shadow-sm",
        sticky && "xl:sticky xl:top-[128px]",
      )}
    >
      {/* ヘッダーバー */}
      <div className="border-b border-black/8 bg-gradient-to-r from-[#7a2332]/[0.06] via-[#f5f0e6]/70 to-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-enji">
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {title}
            </p>
            <p className="mt-0.5 text-[10.5px] text-nezumi">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowGuides((v) => !v)}
            aria-pressed={showGuides}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold transition",
              showGuides
                ? "bg-enji text-white shadow-2xs"
                : "border border-black/12 bg-white text-nezumi-dark hover:border-enji hover:text-enji",
            )}
          >
            <MapPin className="h-3 w-3" aria-hidden />
            対応ガイド {showGuides ? "ON" : "OFF"}
          </button>
        </div>

        {/* プレビューモード切替タブ（例：一覧カード / 詳細ページ） */}
        {modes && modes.length > 1 && onChangeMode && (
          <div className="mt-2.5 flex flex-wrap gap-1 rounded-xl bg-black/[0.04] p-1">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeMode(m.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
                  activeMode === m.id
                    ? "bg-white text-enji shadow-2xs"
                    : "text-nezumi-dark hover:text-ink",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 対応ガイド凡例 */}
      {showGuides && legend && legend.length > 0 && (
        <div className="border-b border-black/6 bg-[#faf6ef] px-4 py-2.5">
          <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-enji">
            <HelpCircle className="h-3 w-3 shrink-0" aria-hidden />
            入力欄の番号と表示場所の対応ガイド
          </p>
          <div className="flex flex-wrap gap-1.5">
            {legend.map((item) => (
              <span
                key={`${item.num}-${item.label}`}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink ring-1 ring-black/8"
              >
                <span className="inline-grid h-4 min-w-4 place-items-center rounded-full bg-enji px-1 text-[9px] text-white">
                  {item.num}
                </span>
                {item.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* プレビュー本体（公開サイトと同じ温かみのある薄ベージュ背景で再現） */}
      <div className="max-h-[72vh] overflow-y-auto bg-[#f5f0e6] p-4">
        {children(showGuides)}
      </div>
    </aside>
  );
}
