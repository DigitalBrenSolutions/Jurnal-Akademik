import { z } from "zod";

/**
 * PRD 5.3 — Validasi formulir pemesanan alur tamu.
 *
 * Harga tidak dikirim klien; hanya pilihan layanan/paket beserta jumlah dan data
 * pemesan. Nominal final dihitung ulang pada fungsi `create_order` di database.
 */
export const createOrderSchema = z.object({
  serviceSlug: z.string().trim().min(1, "Layanan wajib dipilih."),
  packageId: z.string().uuid("Paket layanan tidak valid.").optional(),
  quantity: z
    .number()
    .int()
    .min(1, "Jumlah minimal 1.")
    .max(100000, "Jumlah maksimal 100.000.")
    .optional(),
  fullName: z.string().trim().min(2, "Nama pemesan minimal 2 karakter."),
  email: z.email("Masukkan alamat email yang valid."),
  phone: z.string().trim().min(8, "Nomor WhatsApp tidak valid."),
  institution: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        size: z.number().int().min(0),
      }),
    )
    .max(20)
    .default([]),
});

export type CreateOrderValues = z.input<typeof createOrderSchema>;
