"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { CalendarDays, MapPin, Star } from "lucide-react";
import type { SeasonResults } from "@/lib/data";
import { cn } from "@/lib/utils";

/** 年度別タブで大会結果を切り替える */
export default function ResultsTabs({ seasons }: { seasons: SeasonResults[] }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const season = seasons[active];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + seasons.length) % seasons.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="年度"
        onKeyDown={onKey}
        className="sticky top-[62px] z-20 -mx-4 flex flex-wrap justify-center gap-2 bg-paper/95 px-4 py-3 backdrop-blur md:top-[84px] md:mx-0 md:rounded-full md:bg-[#fdfbf7] md:p-1.5 md:shadow-sm md:ring-1 md:ring-black/5 dark:md:bg-[#222632] dark:md:ring-white/10"
      >
        {seasons.map((s, i) => (
          <button
            key={s.year}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`tab-${s.year}`}
            aria-selected={active === i}
            aria-controls={`panel-${s.year}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 font-display text-sm tracking-wider transition-all sm:px-6 sm:py-2.5 sm:text-base md:px-8",
              active === i ? "bg-enji text-white shadow-md shadow-enji/25" : "bg-white text-nezumi-dark ring-1 ring-black/5 hover:text-enji md:ring-0",
            )}
          >
            {s.year}
            <span className="ml-0.5 text-xs">年</span>
          </button>
        ))}
      </div>

      <div
        key={season.year}
        role="tabpanel"
        id={`panel-${season.year}`}
        aria-labelledby={`tab-${season.year}`}
        className="mt-8 grid animate-[fadeIn_0.5s_ease] gap-6"
      >
        {season.competitions.map((c) => (
          <article key={c.name} className="overflow-hidden rounded-2xl bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5">
            <header className="flex flex-col gap-2 border-b border-black/5 bg-gradient-to-r from-paper to-white px-5 py-4 md:flex-row md:items-center md:justify-between md:px-6">
              <h3 className="flex items-start gap-3 font-bold leading-snug text-ink md:text-lg">
                <span className="mt-1.5 h-4 w-1 shrink-0 rounded-full bg-enji" aria-hidden />
                {c.name}
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 pl-4 text-xs text-nezumi md:pl-0">
                {c.date && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                    {c.date}
                  </span>
                )}
                {c.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {c.venue}
                  </span>
                )}
              </div>
            </header>

            {c.entries && c.entries.length > 0 && (
              <>
                {/* PC: テーブル */}
                <table className="hidden w-full text-sm md:table">
                  <thead>
                    <tr className="text-left text-xs text-nezumi">
                      <th scope="col" className="w-1/4 px-6 py-3 font-medium">種目</th>
                      <th scope="col" className="px-6 py-3 font-medium">クルー</th>
                      <th scope="col" className="w-1/4 px-6 py-3 text-right font-medium">結果</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.entries.map((e, i) => (
                      <tr key={i} className={cn("border-t border-black/5", e.highlight && "bg-enji-light/40")}>
                        <td className="px-6 py-3.5 font-medium">{e.event}</td>
                        <td className="px-6 py-3.5 text-nezumi-dark">{e.crew ?? "—"}</td>
                        <td className="px-6 py-3.5 text-right">
                          <span className={cn("inline-flex items-center gap-1.5 font-bold", e.highlight ? "text-enji" : "text-ink")}>
                            {e.highlight && <Star className="h-3.5 w-3.5 fill-current" aria-hidden />}
                            {e.result}
                          </span>
                          {e.time && <span className="ml-2 font-display text-xs text-nezumi">{e.time}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {/* スマホ: カード */}
                <ul className="divide-y divide-black/5 md:hidden">
                  {c.entries.map((e, i) => (
                    <li key={i} className={cn("px-5 py-4", e.highlight && "bg-enji-light/40")}>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold">{e.event}</p>
                        <p className={cn("shrink-0 text-right text-sm font-bold", e.highlight ? "text-enji" : "text-ink")}>
                          {e.result}
                          {e.time && <span className="block font-display text-xs font-normal text-nezumi">{e.time}</span>}
                        </p>
                      </div>
                      {e.crew && <p className="mt-1 text-xs leading-relaxed text-nezumi-dark">{e.crew}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {c.note && <p className="border-t border-black/5 px-5 py-4 text-sm text-nezumi-dark md:px-6">{c.note}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
