"use client";

import HistoryTimeline from "@/components/HistoryTimeline";
import { useLang } from "@/components/LanguageProvider";
import PageHero from "@/components/PageHero";
import { RecruitCta } from "@/components/Blocks";
import { resolveLayoutConfig } from "@/lib/layout-config";
import { useLocalizedSiteData, useLocalizedSortedHistory } from "@/lib/localized-data";

export default function HistoryPageClient() {
  const { isEn } = useLang();
  const { historyChapters, layout } = useLocalizedSiteData();
  const pageHeroes = resolveLayoutConfig(layout, isEn).pageHeroes;
  const items = useLocalizedSortedHistory();

  return (
    <>
      <PageHero
        en="HISTORY"
        ja={isEn ? "History of Chiba University Rowing Club" : "千葉大学漕艇部の歴史"}
        lead={
          isEn
            ? "Carrying the baton passed down by generations into the next century."
            : "先輩方が繋いできたバトンを、次の世紀へ。"
        }
        crumbs={[{ label: isEn ? "History" : "歴史" }]}
        bgImage={pageHeroes.history}
      />

      <HistoryTimeline chapters={historyChapters} items={items} />

      <RecruitCta />
    </>
  );
}
