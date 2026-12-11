import type { Metadata } from "next";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { DocumentList } from "@/components/dashboard/document-list";
import { getCustomerDocuments } from "@/lib/data/orders";

export const metadata: Metadata = {
  title: "Dokumen",
  description: "Daftar dokumen masukan dan hasil pekerjaan pada seluruh pesanan Anda.",
};

export default function DokumenPage() {
  const documents = getCustomerDocuments();

  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Dokumen"
        description="Telusuri seluruh dokumen beserta kategori, relasi pesanan, dan status ketersediaannya."
      />
      <DocumentList documents={documents} />
    </div>
  );
}
