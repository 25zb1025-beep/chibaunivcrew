"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import NewsCard, { CategoryBadge } from "@/components/NewsCard";
import NewsLikeButton from "@/components/NewsLikeButton";
import { NewsHeroGallery, NewsInlineGallery } from "@/components/NewsPhotoGallery";
import ShareBar from "@/components/ShareBar";
import Wave from "@/components/Wave";
import { Container } from "@/components/ui";
import { getArticleGallery, type NewsBlock } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedNewsById, useLocalizedSiteData, useLocalizedSortedNews } from "@/lib/localized-data";
import { external, formatDate } from "@/lib/utils";

function Block({ block }: { block: NewsBlock }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return (
        <ul className="my-6 space-y-2 rounded-2xl bg-paper p-6">
          {block.items.map((it) => (
            <li key={it} className="flex gap-3">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-enji" aria-hidden />
              {it}
            </li>
          ))}
        </ul>
      );
    case "table": {
      const colCount = block.head.length;
      const isThreeCol = colCount === 3;
      return (
        <div className="my-8 overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-card)] shadow-[0_8px_28px_-14px_rgba(31,41,55,0.16)] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)]">
          {/* 上部アクセントライン */}
          <div className="h-1 w-full bg-gradient-to-r from-enji via-[#b44358] to-[#c9a961]" aria-hidden />

          {/* PC・タブレット表示：縞々を排した統一トーンのすっきりテーブル */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--line-subtle)] bg-[var(--surface-paper)] text-left text-xs font-bold tracking-wider text-[var(--fg-muted)]">
                  {block.head.map((h, idx) => (
                    <th
                      key={`${h}-${idx}`}
                      scope="col"
                      className={
                        isThreeCol && idx === 2
                          ? "px-6 py-3.5 text-right font-bold"
                          : "px-6 py-3.5 font-bold"
                      }
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-subtle)]">
                {block.rows.map((row, i) => (
                  <tr
                    key={i}
                    className="transition-colors hover:bg-enji/[0.04] dark:hover:bg-white/[0.035]"
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={
                          j === 0
                            ? "px-6 py-4 align-top font-bold text-[var(--fg-main)]"
                            : isThreeCol && j === 2
                              ? "whitespace-nowrap px-6 py-4 text-right align-top font-bold text-[var(--fg-enji)]"
                              : "px-6 py-4 align-top leading-relaxed text-[var(--fg-muted)] dark:text-white/95"
                        }
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* スマホ表示：横スクロール不要のカード一覧（ダーク・ライト両対応） */}
          <ul className="divide-y divide-[var(--line-subtle)] md:hidden">
            {block.rows.map((row, i) => (
              <li key={i} className="px-4 py-4">
                {isThreeCol ? (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold leading-snug text-[var(--fg-main)]">
                        {row[0]}
                      </p>
                      <span className="shrink-0 rounded-full bg-enji-light px-2.5 py-0.5 text-xs font-bold text-[var(--fg-enji)]">
                        {row[2]}
                      </span>
                    </div>
                    {row[1] && (
                      <p className="mt-2 flex items-baseline gap-2 text-xs leading-relaxed text-[var(--fg-muted)] dark:text-white/95">
                        <span className="shrink-0 font-bold text-[var(--fg-subtle)]">
                          {block.head[1]}
                        </span>
                        <span>{row[1]}</span>
                      </p>
                    )}
                  </>
                ) : (
                  <dl className="space-y-1.5 text-xs">
                    {row.map((cell, j) => (
                      <div key={j} className="flex items-baseline justify-between gap-3">
                        <dt className="shrink-0 font-bold text-[var(--fg-subtle)]">
                          {block.head[j] ?? ""}
                        </dt>
                        <dd
                          className={
                            j === 0
                              ? "text-right font-bold text-[var(--fg-main)]"
                              : "text-right text-[var(--fg-muted)]"
                          }
                        >
                          {cell}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        </div>
      );
    }
    case "link":
      return (
        <p>
          <a href={block.href} {...external} className="inline-flex items-center gap-2 rounded-full bg-enji px-6 py-3 text-sm font-bold text-white no-underline shadow-lg shadow-enji/20 transition-colors hover:bg-enji-dark">
            {block.label}
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </p>
      );
    case "images":
      return <NewsInlineGallery photos={block.images} />;
  }
}

export default function NewsDetailClient({ id, siteUrl }: { id: string; siteUrl: string }) {
  const { isEn } = useLang();
  const { layout } = useLocalizedSiteData();
  const article = useLocalizedNewsById(id);
  const allNews = useLocalizedSortedNews();

  if (!article) return null;

  const others = allNews.filter((n) => n.id !== article.id).slice(0, 3);
  const articleUrl = `${siteUrl}/news/${article.id}`;
  const heroBg = article.image.src || resolveLayoutConfig(layout, isEn).pageHeroes.news;

  return (
    <>
      <section className="hero-gradient relative overflow-hidden pb-40 pt-28 text-white md:pb-56 md:pt-36">
        {heroBg && (
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <Image
              src={heroBg}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center opacity-[0.16] grayscale mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#5e1b29]/75 via-[#7a2332]/40 to-[#5e1b29]/55" />
          </div>
        )}
        <Image
          src="/images/logo-mono.png"
          alt=""
          width={600}
          height={600}
          className="pointer-events-none absolute -right-14 top-8 w-72 opacity-[0.15] invert drop-shadow-[0_4px_16px_rgba(40,8,14,0.22)] md:right-8 md:top-10 md:w-[400px]"
          aria-hidden
        />
        <Container className="relative max-w-4xl">
          <Link href="/news" className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {isEn ? "All News" : "お知らせ一覧"}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <CategoryBadge category={article.category} />
            <time dateTime={article.date} className="inline-flex items-center gap-1.5 font-display text-sm tracking-widest text-white/70">
              <CalendarDays className="h-4 w-4" aria-hidden />
              {formatDate(article.date)}
            </time>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <NewsLikeButton articleId={article.id} variant="hero" />
              <ShareBar title={article.title} url={articleUrl} variant="compact" />
            </div>
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold leading-snug md:text-4xl">{article.title}</h1>
        </Container>
        <Wave className="absolute inset-x-0 -bottom-px h-10 md:h-14" />
      </section>

      <article className="pb-20 md:pb-28">
        <Container className="max-w-4xl">
          <div className="-mt-32 md:-mt-44">
            <NewsHeroGallery photos={getArticleGallery(article)} fallback={article.image} />
          </div>
          <div className="prose-article mx-auto mt-12 max-w-3xl md:text-lg">
            {article.body.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </div>
          <div className="mx-auto mt-14 max-w-3xl space-y-5">
            <NewsLikeButton articleId={article.id} variant="card" />
            <ShareBar title={article.title} url={articleUrl} variant="card" />
          </div>
          <div className="mx-auto mt-12 max-w-3xl border-t border-black/10 pt-10 text-center">
            <Link href="/news" className="group inline-flex items-center gap-2 rounded-full border border-nezumi/40 px-8 py-4 font-bold transition-colors hover:border-enji hover:text-enji">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden />
              {isEn ? "Back to All News" : "お知らせ一覧に戻る"}
            </Link>
          </div>
        </Container>
      </article>

      {others.length > 0 && (
        <section className="bg-paper py-16 md:py-20">
          <Container>
            <h2 className="font-serif text-xl font-bold md:text-2xl">
              {isEn ? "Other News" : "その他のお知らせ"}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((a) => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
