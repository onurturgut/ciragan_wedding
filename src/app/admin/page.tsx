import type { Metadata } from "next";
import { Admin } from "@/components/admin/admin";
import { requireAdminPage } from "@/lib/admin-auth.server";
export const metadata: Metadata = {
  title: "İşletme Yönetim Paneli",
  robots: { index: false, follow: false },
};
export default async function Page() {
  await requireAdminPage();
  return <Admin />;
}
