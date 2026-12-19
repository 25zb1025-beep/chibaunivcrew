"use client";

import { useState, type ReactNode } from "react";
import { Eye, Globe, HelpCircle, MapPin } from "lucide-react";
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
        "pointer-events-none inline-flex items-center gap-1 rounded-full bg-[#7a2332] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-md ring-2 ring-white/95",
        className,
      )}
    >
      <span>{num}</span>
      {label && <span className="whitespace-nowrap text-[9.5px] font-bold">{label}</span>}
    </span>
  );
}

/**
 * 全管理タブ共通のブラウザ風「リアルタイムプレビュー＋番号対応ガイド」パネル。
 * - 本物の公開サイトを覗くような上品なウィンドウデザインで、入力と同時に即座に更新されます。
 */
export function AdminPreviewPanel({
  title = "リアルタイムプレビュー",
  subtitle = "左の入力内容がそのまま反映されます",
  previewUrl = "chibaunivcrew.vercel.app",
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
  previewUrl?: string;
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
        "overflow-hidden rounded-3xl border border-black/10 bg-[#fdfbf7] shadow-[0_14px_38px_-18px_rgba(20,33,61,0.22)]",
        sticky && "xl:sticky xl:top-[84px]",
      )}
    >
      {/* ブラウザ風トップバー */}
      <div className="flex items-center justify-between gap-2 border-b border-black/8 bg-[#171a22] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#e57373]/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f0c76e]/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#7bc97f]/90" />
          </span>
          <span className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] tracking-wide text-white/75">
            <Globe className="h-2.5 w-2.5 text-[#f2db9f]" aria-hidden />
            <span className="max-w-[170px] truncate font-mono">{previewUrl}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowGuides((v) => !v)}
          aria-pressed={showGuides}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition",
            showGuides
              ? "bg-[#c9a961] text-[#171a22] shadow-xs"
              : "bg-white/10 text-white/75 hover:bg-white/20 hover:text-white",
          )}
        >
          <MapPin className="h-3 w-3" aria-hidden />
          番号ガイド {showGuides ? "ON" : "OFF"}
        </button>
      </div>

      {/* タイトル＆表示モード切替バー */}
      <div className="border-b border-black/6 bg-[#fdfbf7] px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Eye className="h-3.5 w-3.5 shrink-0 text-enji" aria-hidden />
              {title}
            </p>
            <p className="mt-0.5 text-[10.5px] text-nezumi">{subtitle}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            LIVE
          </span>
        </div>

        {modes && modes.length > 1 && onChangeMode && (
          <div className="mt-2.5 flex flex-wrap gap-1 rounded-xl bg-[#efe8dc] p-1">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeMode(m.id)}
                className={cn(
                  "flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
                  activeMode === m.id
                    ? "bg-white text-enji shadow-xs"
                    : "text-nezumi-dark hover:text-ink",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 番号ガイド凡例 */}
      {showGuides && legend && legend.length > 0 && (
        <div className="border-b border-black/6 bg-[#f7f2e8] px-4 py-2.5">
          <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-enji">
            <HelpCircle className="h-3 w-3 shrink-0" aria-hidden />
            左の入力欄の番号と、下の表示位置が対応しています
          </p>
          <div className="flex flex-wrap gap-1.5">
            {legend.map((item) => (
              <span
                key={`${item.num}-${item.label}`}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-ink shadow-2xs ring-1 ring-black/6"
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

      {/* 公開サイトと同一の薄ベージュ背景キャンバス */}
      <div className="max-h-[70vh] overflow-y-auto bg-[#f5f0e6] p-4 [scrollbar-width:thin]">
        {children(showGuides)}
      </div>
    </aside>
  );
}
