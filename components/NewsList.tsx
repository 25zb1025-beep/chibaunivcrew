"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { NewsArticle, NewsCategory } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useLang } from "./LanguageProvider";
import NewsCard, { categoryLabelEn } from "./NewsCard";

type Filter = "すべて" | NewsCategory;

export default function NewsList({ articles, categories }: { articles: NewsArticle[]; categories: NewsCategory[] }) {
  const { isEn } = useLang();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const initialFilter: Filter =
    categoryParam && categories.includes(categoryParam as NewsCategory)
      ? (categoryParam as NewsCategory)
      : "すべて";

  const [filter, setFilter] = useState<Filter>(initialFilter);
  const filters: Filter[] = ["すべて", ...categories];

  useEffect(() => {
    if (categoryParam && categories.includes(categoryParam as NewsCategory)) {
      setFilter(categoryParam as NewsCategory);
    } else if (!categoryParam) {
      setFilter("すべて");
    }
  }, [categoryParam, categories]);

  const list = useMemo(
    () => (filter === "すべて" ? articles : articles.filter((a) => a.category === filter)),
    [articles, filter],
  );

  const count = (f: Filter) => (f === "すべて" ? articles.length : articles.filter((a) => a.category === f).length);
  const displayLabel = (f: Filter) => {
    if (!isEn) return f;
    return f === "すべて" ? "All" : categoryLabelEn[f];
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={isEn ? "Filter by category" : "カテゴリで絞り込み"}>
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all",
              filter === f ? "bg-enji text-white shadow-md shadow-enji/20" : "bg-white text-nezumi-dark ring-1 ring-black/10 hover:text-enji hover:ring-enji/40",
            )}
          >
            {displayLabel(f)}
            <span className={cn("rounded-full px-1.5 text-[10px]", filter === f ? "bg-white/20" : "bg-paper")}>{count(f)}</span>
          </button>
        ))}
      </div>

      {list.length > 0 ? (
        <div key={filter} className="mt-10 grid animate-[fadeIn_0.4s_ease] gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <NewsCard key={a.id} article={a} />
          ))}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl bg-white p-10 text-center text-nezumi ring-1 ring-black/5">
          {isEn ? "No articles in this category yet." : "このカテゴリのお知らせはまだありません。"}
        </p>
      )}
    </div>
  );
}
