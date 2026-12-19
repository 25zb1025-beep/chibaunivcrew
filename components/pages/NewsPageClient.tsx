"use client";

import { Suspense } from "react";
import { useLang } from "@/components/LanguageProvider";
import NewsList from "@/components/NewsList";
import PageHero from "@/components/PageHero";
import { Container } from "@/components/ui";
import { newsCategories } from "@/lib/data";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedSiteData, useLocalizedSortedNews } from "@/lib/localized-data";

export default function NewsPageClient() {
  const { isEn } = useLang();
  const { layout } = useLocalizedSiteData();
  const pageHeroes = resolveLayoutConfig(layout, isEn).pageHeroes;
  const articles = useLocalizedSortedNews();

  return (
    <>
      <PageHero
        en="NEWS"
        ja={isEn ? "News & Updates" : "お知らせ"}
        lead={
          isEn
            ? "Regatta results, recruitment events, club activity reports, and support updates."
            : "大会結果、新歓情報、活動報告、ご支援のお願いなどをお届けします。"
        }
        crumbs={[{ label: isEn ? "News" : "お知らせ" }]}
        bgImage={pageHeroes.news}
      />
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
