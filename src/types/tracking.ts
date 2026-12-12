/**
 * Tipe data pelacakan pesanan.
 *
 * Pelacakan dilakukan dengan nomor pesanan yang tercantum pada konfirmasi
 * pemesanan pelanggan (email/WhatsApp), tanpa perlu masuk ke akun. Struktur di
 * bawah menyalurkan identitas pemesan yang ditampilkan pada halaman lacak.
 *
 * Struktur ini mencerminkan tabel pesanan pada saat backend terhubung, sehingga
 * penggantian sumber data mock tidak mengubah komponen UI.
 */

/** Identitas pemesan yang dipakai untuk menghubungi pelanggan. */
export interface GuestContact {
  fullName: string;
  email: string;
  phone: string;
  institution?: string;
}

/** Informasi pemesan untuk halaman lacak pesanan berdasarkan nomor pesanan. */
export interface TrackingRecord {
  orderId: string;
  contact: GuestContact;
}
