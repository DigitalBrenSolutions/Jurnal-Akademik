import { Badge } from "@/components/ui/badge";
import {
  orderStatusMeta,
  paymentStatusMeta,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/order";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = orderStatusMeta[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const meta = paymentStatusMeta[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
