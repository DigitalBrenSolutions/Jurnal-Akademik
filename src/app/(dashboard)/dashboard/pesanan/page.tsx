import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-shell";
import { OrderList } from "@/components/dashboard/order-list";
import { buttonVariants } from "@/components/ui/button";
import { getCustomerOrders } from "@/lib/data/orders";

export const metadata: Metadata = {
  title: "Pesanan",
  description: "Pantau status dan riwayat seluruh pesanan layanan akademik Anda.",
};

export default function PesananPage() {
  const orders = getCustomerOrders();

  return (
    <div className="flex flex-col gap-8">
      <DashboardPageHeader
        title="Pesanan"
        description="Telusuri pesanan berdasarkan nomor pesanan, nama layanan, atau status pengerjaan."
        action={
          <Link href="/dashboard/pesan" className={buttonVariants()}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Buat pesanan
          </Link>
        }
      />
      <OrderList orders={orders} />
    </div>
  );
}
