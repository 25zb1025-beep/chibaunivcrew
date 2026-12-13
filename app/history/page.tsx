import type { Metadata } from "next";
import HistoryPageClient from "@/components/pages/HistoryPageClient";

export const metadata: Metadata = {
  title: "歴史",
  description: "1924年創部、千葉大学体育会漕艇部100年余の歩みとアーカイブ写真。",
};

export default function HistoryPage() {
  return <HistoryPageClient />;
}
