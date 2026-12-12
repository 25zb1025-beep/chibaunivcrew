"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import type { FAQ } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function FAQAccordion({ items }: { items: FAQ[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="divide-y divide-black/5 overflow-hidden rounded-2xl bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={`${baseId}-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-a-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-4 px-5 py-5 text-left transition-colors hover:bg-paper md:px-7"
              >
                <span className="font-display text-lg font-semibold text-enji">Q</span>
                <span className="flex-1 font-bold leading-snug text-ink">{item.q}</span>
                <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300", isOpen ? "rotate-45 border-enji bg-enji text-white" : "border-nezumi/30 text-nezumi")}>
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </button>
            </h3>
            <div
              id={`${baseId}-a-${i}`}
              role="region"
              aria-labelledby={`${baseId}-q-${i}`}
              className={cn("grid transition-[grid-template-rows] duration-300 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className="overflow-hidden">
                <div className="flex gap-4 px-5 pb-6 md:px-7">
                  <span className="font-display text-lg font-semibold text-nezumi">A</span>
                  <p className="flex-1 text-sm leading-loose text-nezumi-dark md:text-base">{item.a}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
