import { Award, Trophy } from "lucide-react";
import type { SVGProps } from "react";
import type { Highlight } from "@/lib/data";
import { cn } from "@/lib/utils";

/** 順位（2位・3位等）に違和感のない数字なしメダルSVG（Lucide準拠ライン設計） */
function CleanMedalIcon({ strokeWidth = 1.25, ...props }: SVGProps<SVGSVGElement> & { strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* リボン */}
      <path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" />
      <path d="M11 12 5.12 2.2" />
      <path d="m13 12 5.88-9.8" />
      <path d="M8 7h8" />
      {/* メダル本体（数字なし・上品な二重リング＋中央星） */}
      <circle cx="12" cy="17" r="5" />
      <circle cx="12" cy="17" r="3" opacity="0.55" />
    </svg>
  );
}

const rankStyle: Record<
  Highlight["rank"],
  {
    ring: string;
    watermarkLight: string;
    watermarkDark: string;
    chip: string;
    Icon: typeof Trophy | typeof CleanMedalIcon;
  }
> = {
  gold: {
    ring: "from-[#d4af37] to-[#f3dc8b]",
    watermarkLight: "text-[#b8902a]/[0.11] dark:text-[#f3dc8b]/[0.13]",
    watermarkDark: "text-[#f3dc8b]/[0.13]",
    chip: "bg-[#fbf3dc] text-[#8a6a14] dark:bg-[#d4af37]/20 dark:text-[#f3dc8b]",
    Icon: Trophy,
  },
  silver: {
    ring: "from-[#9ca3af] to-[#e5e7eb]",
    watermarkLight: "text-[#6b7280]/[0.11] dark:text-[#e5e7eb]/[0.13]",
    watermarkDark: "text-[#e5e7eb]/[0.13]",
    chip: "bg-paper text-nezumi-dark",
    Icon: CleanMedalIcon,
  },
  bronze: {
    ring: "from-[#b87333] to-[#e8b48a]",
    watermarkLight: "text-[#b87333]/[0.11] dark:text-[#e8b48a]/[0.13]",
    watermarkDark: "text-[#e8b48a]/[0.13]",
    chip: "bg-[#fbeee3] text-[#8a4f1e] dark:bg-[#b87333]/25 dark:text-[#e8b48a]",
    Icon: CleanMedalIcon,
  },
  prize: {
    ring: "from-enji to-[#c25466]",
    watermarkLight: "text-enji/[0.09] dark:text-[#f2a3b0]/[0.12]",
    watermarkDark: "text-[#f2a3b0]/[0.12]",
    chip: "bg-enji-light text-enji",
    Icon: Award,
  },
};

export default function HighlightCard({ item, dark }: { item: Highlight; dark?: boolean }) {
  const s = rankStyle[item.rank];
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1",
        dark
          ? "bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/10"
          : "bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5 hover:shadow-[0_12px_40px_rgba(31,41,55,0.12)]",
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", s.ring)} aria-hidden />

      {/* カード右背景に大きく透かして馴染ませるトロフィー／メダル装飾 */}
      <s.Icon
        strokeWidth={1.25}
        aria-hidden
        className={cn(
          "pointer-events-none absolute -right-4 top-1/2 h-36 w-36 -translate-y-1/2 -rotate-6 select-none transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3",
          dark ? s.watermarkDark : s.watermarkLight,
        )}
      />

      <div className="relative z-10 flex h-full flex-col">
        <span className={cn("font-display text-3xl font-semibold tracking-wide", dark ? "text-white/90" : "text-ink")}>
          {item.year}
        </span>
        <p className={cn("mt-3 text-xs leading-relaxed", dark ? "text-white/65" : "text-nezumi")}>
          {item.competition}
        </p>
        <p className={cn("mt-1 font-bold", dark ? "text-white" : "text-ink")}>{item.event}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-5">
          <span className={cn("rounded-md px-3 py-1 font-serif text-lg font-bold", dark ? "bg-enji text-white" : s.chip)}>
            {item.result}
          </span>
          {item.athlete && (
            <span className={cn("text-sm", dark ? "text-white/75" : "text-nezumi-dark")}>{item.athlete}</span>
          )}
        </div>
      </div>
    </article>
  );
}
