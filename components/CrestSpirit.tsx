"use client";

import Image from "next/image";
import { useState } from "react";
import { MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";

type Motto = {
  en: string;
  ja: string;
  text: string;
};

/** 部章（public/images/logo.png）上の各書物の正確な位置（%） */
const hotspots: Record<string, { left: string; top: string; width: string; height: string }> = {
  JUSTICE: { left: "27.8%", top: "29.2%", width: "21.4%", height: "13.6%" },
  FORTITUDE: { left: "50.8%", top: "29.2%", width: "21.4%", height: "13.6%" },
  LOVE: { left: "39.1%", top: "64.8%", width: "21.8%", height: "13%" },
};

/**
 * 部章を映し、部章上の「JUSTICE」「FORTITUDE」「LOVE」をクリックすると
 * その言葉の意味が表示されるインタラクティブコンポーネント
 */
export default function CrestSpirit({ mottos }: { mottos: readonly Motto[] }) {
  const { isEn } = useLang();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const active = selectedIndex !== null ? mottos[selectedIndex] : null;

  return (
    <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
      {/* 左側：クリックできる部章 */}
      <div className="flex flex-col items-center lg:col-span-6">
        <div className="relative aspect-square w-full max-w-[340px] sm:max-w-[400px]">
          <div className="pointer-events-none absolute inset-6 rounded-full bg-enji/30 blur-3xl" aria-hidden />
          <Image
            src="/images/logo.png"
            alt={
              isEn
                ? "Chiba University Rowing Club Crest (JUSTICE, FORTITUDE, LOVE)"
                : "千葉大学体育会漕艇部の部章（JUSTICE・FORTITUDE・LOVE）"
            }
            fill
            sizes="(min-width: 1024px) 400px, 340px"
            className="object-contain drop-shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
          />

          {/* 部章の3つの言葉のクリック領域 */}
          {mottos.map((m, idx) => {
            const box = hotspots[m.en];
            if (!box) return null;
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={m.en}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                aria-label={
                  isEn
                    ? `View meaning of ${m.en} (${m.ja})`
                    : `部章の「${m.en}（${m.ja}）」の意味を見る`
                }
                style={box}
                className={cn(
                  "group absolute cursor-pointer rounded-md transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
                  isSelected
                    ? "bg-[#f3dc8b]/20 ring-[3px] ring-[#f3dc8b] shadow-[0_0_24px_rgba(243,220,139,0.75)]"
                    : "bg-transparent ring-2 ring-[#f3dc8b]/65 hover:bg-[#f3dc8b]/20 hover:ring-[#f3dc8b] hover:shadow-[0_0_18px_rgba(243,220,139,0.55)]",
                )}
              >
                {/* 未選択時にクリックできることを知らせる小さな光点 */}
                {!isSelected && (
                  <span className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f3dc8b] opacity-80" />
                    <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-enji ring-2 ring-[#f3dc8b]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs text-white/80">
          <MousePointerClick className="h-3.5 w-3.5 text-[#e9cf8f]" aria-hidden />
          {isEn
            ? "Click JUSTICE, FORTITUDE, or LOVE on the crest"
            : "部章の「JUSTICE」「FORTITUDE」「LOVE」をクリック"}
        </p>
      </div>

      {/* 右側：選択した言葉の意味表示 */}
      <div className="lg:col-span-6">
        {/* 言葉切り替えボタン（部章クリックと連動） */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label={isEn ? "Select a word from the crest" : "部章の言葉を選択"}
        >
          {mottos.map((m, idx) => {
            const isSelected = selectedIndex === idx;
            return (
              <button
                key={m.en}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIndex(idx)}
                className={cn(
                  "rounded-full px-4 py-2 font-display text-sm tracking-[0.18em] transition-all",
                  isSelected
                    ? "bg-enji text-white shadow-lg shadow-enji/30 ring-1 ring-[#e9cf8f]/50"
                    : "border border-white/15 bg-white/[0.05] text-white/75 hover:border-[#e9cf8f]/50 hover:text-white",
                )}
              >
                {m.en}
              </button>
            );
          })}
        </div>

        {/* 意味カード */}
        <div className="mt-5 min-h-[210px] rounded-3xl border border-white/15 bg-white/[0.06] p-7 backdrop-blur-sm md:p-9">
          {active && selectedIndex !== null ? (
            <div key={active.en} className="animate-[fadeIn_0.3s_ease]">
              <p className="font-display text-xs tracking-[0.3em] text-[#e9cf8f]">
                0{selectedIndex + 1} / {active.en}
              </p>
              <h3 className="mt-3 font-serif text-3xl font-bold tracking-wide text-white md:text-4xl">
                {active.ja}
              </h3>
              <div className="mt-4 flex items-center gap-2" aria-hidden>
                <span className="h-[2px] w-14 bg-gradient-to-r from-[#d43c57] to-gold" />
                <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                <span className="h-px flex-1 bg-white/15" />
              </div>
              <p className="mt-5 text-base leading-[1.9] text-white/85 md:text-lg">{active.text}</p>
            </div>
          ) : (
            <div className="flex h-full min-h-[140px] flex-col items-start justify-center">
              <p className="font-display text-xs tracking-[0.3em] text-[#e9cf8f]">SELECT A WORD</p>
              <p className="mt-3 font-serif text-xl font-bold text-white md:text-2xl">
                {isEn ? "Click a word inscribed on the crest" : "部章に刻まれた言葉をクリックしてください"}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {isEn
                  ? "Select JUSTICE, FORTITUDE, or LOVE on the club crest to discover the spirit behind each word."
                  : "左の部章の中にある「JUSTICE」「FORTITUDE」「LOVE」の書物をクリックすると、それぞれに込められた意味が表示されます。"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
