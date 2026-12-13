"use client";

import HistoryTimeline from "@/components/HistoryTimeline";
import { useLang } from "@/components/LanguageProvider";
import PageHero from "@/components/PageHero";
import { RecruitCta } from "@/components/Blocks";
import { useLocalizedSiteData, useLocalizedSortedHistory } from "@/lib/localized-data";

export default function HistoryPageClient() {
  const { isEn } = useLang();
  const { historyChapters, site } = useLocalizedSiteData();
  const items = useLocalizedSortedHistory();
  const years = new Date().getFullYear() - site.founded;

  return (
    <>
      <PageHero
        en="HISTORY"
        ja={isEn ? "History of Chiba University Rowing Club" : "千葉大学漕艇部の歴史"}
        lead={
          isEn
            ? `${years} years since our founding in 1924 — carrying the baton passed down by generations into the next century.`
            : `1924年の創部から${years}年。先輩方が繋いできたバトンを、次の世紀へ。`
        }
        crumbs={[{ label: isEn ? "History" : "歴史" }]}
        bgImage="/images/history/1924.jpg"
      />

      <HistoryTimeline chapters={historyChapters} items={items} />

      <RecruitCta />
    </>
  );
}
