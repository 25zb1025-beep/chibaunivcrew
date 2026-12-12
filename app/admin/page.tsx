import type { Metadata } from "next";
import AdminStudio from "@/components/admin/AdminStudio";

export const metadata: Metadata = {
  title: "管理画面",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminStudio />;
}
