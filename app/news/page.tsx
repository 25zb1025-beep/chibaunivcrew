import type { Metadata } from "next";
import NewsPageClient from "@/components/pages/NewsPageClient";

export const metadata: Metadata = {
  title: "お知らせ",
  description: "千葉大学体育会漕艇部からのお知らせ・大会結果・活動報告。",
};

export default function NewsPage() {
  return <NewsPageClient />;
}
