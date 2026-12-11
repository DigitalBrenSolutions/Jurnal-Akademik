import type { Invoice, Payment } from "@/types/order";

/** Instruksi transfer yang ditampilkan pada tahap mock (PRD 5.5, 10). */
export const bankInstructions = [
  {
    bank: "Bank Contoh",
    accountNumber: "1234567890",
    accountName: "Academic Services Platform",
  },
];

export const customerPayments: Payment[] = [
  {
    id: "pay-0001",
    orderId: "ord-0001",
    paymentNumber: "PAY-20261208-0001",
    provider: "QRIS Gateway",
    providerReference: "QR-0001-8F2A",
    paymentMethod: "qris",
    amount: 90000,
    status: "paid",
    paidAt: "2026-12-08T03:40:00.000Z",
    createdAt: "2026-12-08T03:15:30.000Z",
  },
  {
    id: "pay-0002",
    orderId: "ord-0002",
    paymentNumber: "PAY-20261210-0002",
    provider: "Bank Transfer",
    providerReference: "TRF-0002-11C9",
    paymentMethod: "bank_transfer",
    amount: 1680000,
    status: "paid",
    paidAt: "2026-12-10T02:30:00.000Z",
    createdAt: "2026-12-10T02:05:20.000Z",
    bankAccount: bankInstructions[0],
    proofUploaded: true,
  },
  {
    id: "pay-0003",
    orderId: "ord-0003",
    paymentNumber: "PAY-20261211-0003",
    provider: "QRIS Gateway",
    providerReference: "QR-0003-5B71",
    paymentMethod: "qris",
    amount: 150000,
    status: "waiting_payment",
    expiresAt: "2026-12-11T06:20:20.000Z",
    createdAt: "2026-12-11T01:20:20.000Z",
  },
  {
    id: "pay-0004",
    orderId: "ord-0004",
    paymentNumber: "PAY-20261211-0004",
    provider: "Bank Transfer",
    providerReference: "TRF-0004-7D33",
    paymentMethod: "bank_transfer",
    amount: 750000,
    status: "verification",
    createdAt: "2026-12-11T04:50:00.000Z",
    bankAccount: bankInstructions[0],
    proofUploaded: true,
  },
  {
    id: "pay-0005",
    orderId: "ord-0005",
    paymentNumber: "PAY-20261128-0005",
    provider: "QRIS Gateway",
    providerReference: "QR-0005-2E48",
    paymentMethod: "qris",
    amount: 500000,
    status: "paid",
    paidAt: "2026-11-28T06:15:00.000Z",
    createdAt: "2026-11-28T06:00:20.000Z",
  },
  {
    id: "pay-0006",
    orderId: "ord-0006",
    paymentNumber: "PAY-20261205-0006",
    provider: "QRIS Gateway",
    providerReference: "QR-0006-9A12",
    paymentMethod: "qris",
    amount: 240000,
    status: "paid",
    paidAt: "2026-12-05T07:45:00.000Z",
    createdAt: "2026-12-05T07:30:20.000Z",
  },
];

export const customerInvoices: Invoice[] = [
  {
    id: "inv-0001",
    orderId: "ord-0001",
    paymentId: "pay-0001",
    invoiceNumber: "INV-20261208-0001",
    amount: 90000,
    issuedAt: "2026-12-08T03:15:30.000Z",
    dueAt: "2026-12-09T03:15:30.000Z",
    status: "paid",
  },
  {
    id: "inv-0002",
    orderId: "ord-0002",
    paymentId: "pay-0002",
    invoiceNumber: "INV-20261210-0002",
    amount: 1680000,
    issuedAt: "2026-12-10T02:05:20.000Z",
    dueAt: "2026-12-11T02:05:20.000Z",
    status: "paid",
  },
  {
    id: "inv-0003",
    orderId: "ord-0003",
    paymentId: "pay-0003",
    invoiceNumber: "INV-20261211-0003",
    amount: 150000,
    issuedAt: "2026-12-11T01:20:20.000Z",
    dueAt: "2026-12-12T01:20:20.000Z",
    status: "unpaid",
  },
  {
    id: "inv-0004",
    orderId: "ord-0004",
    paymentId: "pay-0004",
    invoiceNumber: "INV-20261211-0004",
    amount: 750000,
    issuedAt: "2026-12-11T04:50:00.000Z",
    dueAt: "2026-12-12T04:50:00.000Z",
    status: "unpaid",
  },
  {
    id: "inv-0005",
    orderId: "ord-0005",
    paymentId: "pay-0005",
    invoiceNumber: "INV-20261128-0005",
    amount: 500000,
    issuedAt: "2026-11-28T06:00:20.000Z",
    dueAt: "2026-11-29T06:00:20.000Z",
    status: "paid",
  },
  {
    id: "inv-0006",
    orderId: "ord-0006",
    paymentId: "pay-0006",
    invoiceNumber: "INV-20261205-0006",
    amount: 240000,
    issuedAt: "2026-12-05T07:30:20.000Z",
    dueAt: "2026-12-06T07:30:20.000Z",
    status: "paid",
  },
];

export function getCustomerPayments(): Payment[] {
  return [...customerPayments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getPaymentById(id: string): Payment | undefined {
  return customerPayments.find((payment) => payment.id === id);
}

export function getPaymentByOrderId(orderId: string): Payment | undefined {
  return customerPayments.find((payment) => payment.orderId === orderId);
}

export function getInvoiceByOrderId(orderId: string): Invoice | undefined {
  return customerInvoices.find((invoice) => invoice.orderId === orderId);
}

export function getInvoiceById(id: string): Invoice | undefined {
  return customerInvoices.find((invoice) => invoice.id === id);
}
