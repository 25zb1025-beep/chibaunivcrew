import type { Metadata } from "next";
import HistoryTimeline from "@/components/HistoryTimeline";
import PageHero from "@/components/PageHero";
import { RecruitCta } from "@/components/Blocks";
import { getSortedHistory, historyChapters, site } from "@/lib/data";

export const metadata: Metadata = {
  title: "歴史",
  description: "1924年創部、千葉大学体育会漕艇部100年余の歩みとアーカイブ写真。",
};

export default function HistoryPage() {
  const items = getSortedHistory();
  const years = new Date().getFullYear() - site.founded;

  return (
    <>
      <PageHero
        en="HISTORY"
        ja="千葉大学漕艇部の歴史"
        lead={`1924年の創部から${years}年。先輩方が繋いできたバトンを、次の世紀へ。`}
        crumbs={[{ label: "歴史" }]}
        bgImage="/images/history/1924.jpg"
      />

      <HistoryTimeline chapters={historyChapters} items={items} />

      <RecruitCta />
    </>
  );
}
