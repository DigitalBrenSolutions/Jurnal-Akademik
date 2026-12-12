import type { Metadata } from "next";
import { CheckCircle2, FileInput, FileText, HardDrive } from "lucide-react";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminDocumentsTable } from "@/components/admin/documents-table";
import { StatCard } from "@/components/dashboard/stat-card";
import { Alert } from "@/components/ui/alert";
import {
  getCurrentStaff,
  getCustomerAccountName,
  getPlatformOrders,
} from "@/lib/data/admin";
import { hasPermission } from "@/lib/permissions";
import { formatFileSize } from "@/lib/format";
import type { DocumentRecord } from "@/types/order";

export const metadata: Metadata = {
  title: "Dokumen",
  description: "Daftar seluruh dokumen pada semua pesanan platform.",
};

export default async function AdminDocumentsPage() {
  const staff = await getCurrentStaff();

  if (!hasPermission(staff.role, "documents.view")) {
    return <AccessDenied module="Dokumen" />;
  }

  const documents: Array<
    DocumentRecord & { orderNumber: string; customerName: string }
  > = getPlatformOrders()
    .flatMap((order) =>
      order.documents.map((document) => ({
        ...document,
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: getCustomerAccountName(order.customerId),
      })),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalSize = documents.reduce((sum, document) => sum + document.fileSize, 0);
  const inputCount = documents.filter(
    (document) => document.documentType === "customer_input",
  ).length;
  const finalCount = documents.filter(
    (document) => document.documentType === "final_result",
  ).length;
  const canDelete = hasPermission(staff.role, "documents.delete");

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        title="Dokumen"
        description="Telusuri seluruh dokumen masukan, berkas kerja, dan hasil akhir lintas pesanan."
      />

      <section
        aria-label="Statistik dokumen"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total dokumen"
          value={documents.length}
          icon={FileText}
          hint="Seluruh berkas pada platform"
        />
        <StatCard
          label="Total ukuran"
          value={formatFileSize(totalSize)}
          icon={HardDrive}
          tone="secondary"
          hint="Akumulasi ukuran berkas"
        />
        <StatCard
          label="Dokumen masukan"
          value={inputCount}
          icon={FileInput}
          tone="secondary"
          hint="Berkas yang diunggah pelanggan"
        />
        <StatCard
          label="Hasil akhir"
          value={finalCount}
          icon={CheckCircle2}
          tone="success"
          hint="Hasil pekerjaan yang telah dikirim"
        />
      </section>

      <Alert variant="info" title="Unduhan belum aktif">
        Pengunduhan berkas akan aktif setelah penyimpanan dokumen (object storage)
        terhubung ke portal.
      </Alert>

      <AdminDocumentsTable documents={documents} canDelete={canDelete} />
    </div>
  );
}
