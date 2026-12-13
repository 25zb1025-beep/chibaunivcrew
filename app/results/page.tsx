import type { Metadata } from "next";
import ResultsPageClient from "@/components/pages/ResultsPageClient";

export const metadata: Metadata = {
  title: "戦績",
  description: "千葉大学体育会漕艇部の最新のレース結果と年度別の大会結果・歴史戦績アーカイブ。",
};

export default function ResultsPage() {
  return <ResultsPageClient />;
}
