import type { Metadata } from "next";
import RecruitPageClient from "@/components/pages/RecruitPageClient";

export const metadata: Metadata = {
  title: "入部・見学",
  description: "千葉大学体育会漕艇部の新入生向け案内。未経験者歓迎、選手・マネージャー募集中。見学・試乗会の申し込み方法。",
};

export default function RecruitPage() {
  return <RecruitPageClient />;
}
