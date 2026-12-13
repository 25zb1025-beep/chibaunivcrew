import type { Metadata } from "next";
import AboutPageClient from "@/components/pages/AboutPageClient";

export const metadata: Metadata = {
  title: "部について",
  description: "千葉大学体育会漕艇部の紹介、活動概要、年間スケジュール、部員紹介。",
};

export default function AboutPage() {
  return <AboutPageClient />;
}
