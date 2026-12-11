/**
 * Tipe data pelacakan pesanan tamu (tanpa akun).
 *
 * Model akses: pelanggan dapat memesan tanpa membuat akun. Status dan hasil
 * pekerjaan dibuka melalui tautan aman ber-token yang dikirim ke email/WhatsApp
 * pelanggan, bukan melalui sesi login (lihat diskusi arsitektur tamu + akun
 * opsional). Token tidak dapat ditebak dan mewakili hak akses pada satu pesanan.
 *
 * Struktur ini mencerminkan tabel `order_tracking_links` pada saat backend
 * terhubung, sehingga penggantian sumber data mock tidak mengubah komponen UI.
 */

/** Identitas pemesan tamu yang dipakai untuk menghubungi pelanggan. */
export interface GuestContact {
  fullName: string;
  email: string;
  phone: string;
  institution?: string;
}

/** Tautan aman pencarian status pesanan atas nama pelanggan tamu. */
export interface TrackingRecord {
  /** Token rahasia pada URL, mis. `/lacak/{token}`. */
  token: string;
  orderId: string;
  contact: GuestContact;
  /** Waktu tautan dibuat (UTC, ISO string). */
  createdAt: string;
  /** Batas berlaku tautan (UTC, ISO string). Kosong berarti tanpa kedaluwarsa. */
  expiresAt?: string;
}
