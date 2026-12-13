import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, ExternalLink } from "lucide-react";
import NewsCard, { CategoryBadge } from "@/components/NewsCard";
import NewsLikeButton from "@/components/NewsLikeButton";
import { NewsHeroGallery, NewsInlineGallery } from "@/components/NewsPhotoGallery";
import ShareBar from "@/components/ShareBar";
import Wave from "@/components/Wave";
import { Container } from "@/components/ui";
import { getArticleGallery, getNewsById, getSortedNews, news, type NewsBlock } from "@/lib/data";
import { getSiteUrl } from "@/lib/site-url";
import { external, formatDate } from "@/lib/utils";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return news.map((n) => ({ id: n.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const article = getNewsById(id);
  if (!article) return { title: "お知らせが見つかりません" };
  const ogImage = article.image?.src || "/images/ogp-official-v2.png";
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: `${article.title}｜千葉大学体育会漕艇部`,
      description: article.excerpt,
      type: "article",
      url: `/news/${article.id}`,
      images: [{ url: ogImage, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title}｜千葉大学体育会漕艇部`,
      description: article.excerpt,
      images: [ogImage],
    },
  };
}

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
    case "table":
      return (
        <div className="my-8 overflow-x-auto rounded-2xl ring-1 ring-black/10">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-ink text-left text-white">
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-t border-black/5 odd:bg-white even:bg-paper">
                  {row.map((cell, j) => (
                    <td key={j} className={j === 0 ? "px-4 py-3 font-medium" : "px-4 py-3 text-nezumi-dark"}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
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

export default async function NewsDetailPage({ params }: Params) {
  const { id } = await params;
  const article = getNewsById(id);
  if (!article) notFound();

  const others = getSortedNews()
    .filter((n) => n.id !== article.id)
    .slice(0, 3);
  const articleUrl = `${getSiteUrl()}/news/${article.id}`;

  return (
    <>
      <section className="hero-gradient relative overflow-hidden pb-40 pt-28 text-white md:pb-56 md:pt-36">
        <Container className="relative max-w-4xl">
          <Link href="/news" className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            お知らせ一覧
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
              お知らせ一覧に戻る
            </Link>
          </div>
        </Container>
      </article>

      {others.length > 0 && (
        <section className="bg-paper py-16 md:py-20">
          <Container>
            <h2 className="font-serif text-xl font-bold md:text-2xl">その他のお知らせ</h2>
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
