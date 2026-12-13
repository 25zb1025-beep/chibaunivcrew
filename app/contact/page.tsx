import type { Metadata } from "next";
import ContactPageClient from "@/components/pages/ContactPageClient";

export const metadata: Metadata = {
  title: "お問い合わせ",
  description: "千葉大学体育会漕艇部へのお問い合わせ先。新入生、OB・OG、取材、ご支援など。",
};

export default function ContactPage() {
  return <ContactPageClient />;
}
