"use client";

import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import { countArticlePhotos, type NewsArticle, type NewsCategory } from "@/lib/data";
import { cn, formatDate } from "@/lib/utils";
import { useLang } from "./LanguageProvider";
import { NewsCardLikeBadge } from "./NewsLikeButton";
import SmartImage from "./SmartImage";

export const categoryStyle: Record<NewsCategory, string> = {
  大会: "bg-enji text-white",
  新歓: "bg-[#c9a961] text-ink",
  活動報告: "bg-nezumi-dark text-white",
  ご支援: "bg-enji-light text-enji",
};

export const categoryLabelEn: Record<NewsCategory, string> = {
  大会: "Races",
  新歓: "Recruit",
  活動報告: "Reports",
  ご支援: "Support",
};

export function CategoryBadge({ category, className }: { category: NewsCategory; className?: string }) {
  const { isEn } = useLang();
  return (
    <span className={cn("inline-block rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wide", categoryStyle[category], className)}>
      {isEn ? categoryLabelEn[category] : category}
    </span>
  );
}

export default function NewsCard({ article }: { article: NewsArticle }) {
  const photoCount = countArticlePhotos(article);
  return (
    <Link
      href={`/news/${article.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_2px_20px_rgba(31,41,55,0.06)] ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(31,41,55,0.12)]"
    >
      <div className="relative overflow-hidden">
        <div className="transition-transform duration-700 group-hover:scale-105">
          <SmartImage image={article.image} ratio="16/9" compact sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
        </div>
        <CategoryBadge category={article.category} className="absolute left-3 top-3 shadow" />
        {photoCount >= 2 && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
            <Camera className="h-3 w-3" aria-hidden />
            {photoCount}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <time dateTime={article.date} className="font-display text-xs tracking-widest text-nezumi">
          {formatDate(article.date)}
        </time>
        <h3 className="mt-2 line-clamp-2 font-bold leading-snug text-ink transition-colors group-hover:text-enji">{article.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-nezumi-dark">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <NewsCardLikeBadge articleId={article.id} />
          <span className="inline-flex items-center text-enji">
            <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
