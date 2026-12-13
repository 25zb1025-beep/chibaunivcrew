import type { Metadata } from "next";
import HighlightCard from "@/components/HighlightCard";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ResultsTabs from "@/components/ResultsTabs";
import { RecruitCta } from "@/components/Blocks";
import { Container, SectionHeading } from "@/components/ui";
import { archiveResults, highlights, seasonResults } from "@/lib/data";

export const metadata: Metadata = {
  title: "戦績",
  description: "千葉大学体育会漕艇部の主な実績と年度別の大会結果。",
};

export default function ResultsPage() {
  return (
    <>
      <PageHero en="RESULTS" ja="戦績" lead="インカレ準優勝をはじめ、全国・東日本の舞台で挑戦を続けています。" crumbs={[{ label: "戦績" }]} />

      <section id="highlights" className="scroll-mt-20 py-20 md:py-24">
        <Container>
          <Reveal>
            <SectionHeading en="HIGHLIGHTS" ja="主な実績" />
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((h, i) => (
              <Reveal key={`${h.year}-${h.competition}-${h.event}`} delay={(i % 3) * 80}>
                <HighlightCard item={h} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="results-list" className="scroll-mt-20 bg-paper py-20 md:py-24">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionHeading en="RACE RESULTS" ja="年度別 大会結果" lead="★印は特に好成績を収めたレースです。" />
          </Reveal>
          <div className="mt-10">
            <ResultsTabs seasons={seasonResults} archiveSeasons={archiveResults} />
          </div>
        </Container>
      </section>

      <RecruitCta />
    </>
  );
}
