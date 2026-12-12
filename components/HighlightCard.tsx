import { Award, Medal, Trophy } from "lucide-react";
import type { Highlight } from "@/lib/data";
import { cn } from "@/lib/utils";

const rankStyle: Record<Highlight["rank"], { ring: string; icon: string; chip: string; Icon: typeof Trophy }> = {
  gold: { ring: "from-[#d4af37] to-[#f3dc8b]", icon: "text-[#b8902a]", chip: "bg-[#fbf3dc] text-[#8a6a14]", Icon: Trophy },
  silver: { ring: "from-[#9ca3af] to-[#e5e7eb]", icon: "text-nezumi-dark", chip: "bg-paper text-nezumi-dark", Icon: Trophy },
  bronze: { ring: "from-[#b87333] to-[#e8b48a]", icon: "text-[#a0612a]", chip: "bg-[#fbeee3] text-[#8a4f1e]", Icon: Medal },
  prize: { ring: "from-enji to-[#c25466]", icon: "text-enji", chip: "bg-enji-light text-enji", Icon: Award },
};

export default function HighlightCard({ item, dark }: { item: Highlight; dark?: boolean }) {
  const s = rankStyle[item.rank];
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1",
        dark ? "bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/10" : "bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5 hover:shadow-[0_12px_40px_rgba(31,41,55,0.12)]",
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", s.ring)} aria-hidden />
      <div className="flex items-start justify-between gap-4">
        <span className={cn("font-display text-3xl font-semibold tracking-wide", dark ? "text-white/90" : "text-ink")}>{item.year}</span>
        <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full", dark ? "bg-white/10" : "bg-paper")}>
          <s.Icon className={cn("h-5 w-5", dark ? "text-[#f3dc8b]" : s.icon)} aria-hidden />
        </span>
      </div>
      <p className={cn("mt-4 text-xs leading-relaxed", dark ? "text-white/60" : "text-nezumi")}>{item.competition}</p>
      <p className={cn("mt-1 font-bold", dark ? "text-white" : "text-ink")}>{item.event}</p>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-5">
        <span className={cn("rounded-md px-3 py-1 font-serif text-lg font-bold", dark ? "bg-enji text-white" : s.chip)}>{item.result}</span>
        {item.athlete && <span className={cn("text-sm", dark ? "text-white/70" : "text-nezumi-dark")}>{item.athlete}</span>}
      </div>
    </article>
  );
}
