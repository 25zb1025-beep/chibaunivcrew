import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NewsDetailClient from "@/components/pages/NewsDetailClient";
import { getNewsById, news } from "@/lib/data";
import { getSiteUrl } from "@/lib/site-url";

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

export default async function NewsDetailPage({ params }: Params) {
  const { id } = await params;
  const article = getNewsById(id);
  if (!article) notFound();

  return <NewsDetailClient id={article.id} siteUrl={getSiteUrl()} />;
}
