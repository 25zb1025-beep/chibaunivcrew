import type { Metadata } from "next";
import { Suspense } from "react";
import NewsList from "@/components/NewsList";
import PageHero from "@/components/PageHero";
import { Container } from "@/components/ui";
import { getSortedNews, newsCategories } from "@/lib/data";

export const metadata: Metadata = {
  title: "お知らせ",
  description: "千葉大学体育会漕艇部からのお知らせ・大会結果・活動報告。",
};

export default function NewsPage() {
  const articles = getSortedNews();
  return (
    <>
      <PageHero en="NEWS" ja="お知らせ" lead="大会結果、新歓情報、活動報告、ご支援のお願いなどをお届けします。" crumbs={[{ label: "お知らせ" }]} />
      <section id="list" className="scroll-mt-20 bg-paper py-16 md:py-24">
        <Container>
          <Suspense fallback={<div className="h-96" />}>
            <NewsList articles={articles} categories={newsCategories} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
