/**
 * Konfigurasi identitas & kontak website.
 *
 * PRD bagian 23: nama brand, domain, email, dan WhatsApp belum ditentukan pemilik
 * proyek. Nilai di bawah ini adalah placeholder yang dapat diganti tanpa mengubah
 * komponen UI (sesuai prinsip "branding dapat dikonfigurasi" pada bagian 24).
 */
export const siteConfig = {
  name: "Academic Services",
  legalName: "Academic Services Platform",
  tagline: "Layanan Pemeriksaan & Pendampingan Dokumen Akademik",
  description:
    "Platform digital untuk mengelola layanan pemeriksaan similarity, AI detection, penyuntingan, dan pendampingan dokumen akademik secara online.",
  url: "https://example.com",
  contact: {
    email: "halo@example.com",
    whatsapp: "+62 812-0000-0000",
    whatsappUrl: "https://wa.me/6281200000000",
    address: "Jakarta, Indonesia",
    hours: "Senin – Sabtu, 08.00 – 21.00 WIB",
  },
} as const;

export const mainNav = [
  { label: "Beranda", href: "/" },
  { label: "Layanan", href: "/layanan" },
  { label: "Cara Pemesanan", href: "/cara-pemesanan" },
  { label: "Tentang", href: "/tentang" },
  { label: "FAQ", href: "/faq" },
  { label: "Kontak", href: "/kontak" },
] as const;

export const footerNav = [
  {
    title: "Layanan",
    links: [
      { label: "Katalog Layanan", href: "/layanan" },
      { label: "Cara Pemesanan", href: "/cara-pemesanan" },
      { label: "Lacak Pesanan", href: "/lacak" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang Kami", href: "/tentang" },
      { label: "Kontak", href: "/kontak" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Kebijakan Privasi", href: "/kebijakan-privasi" },
      { label: "Syarat & Ketentuan", href: "/syarat-ketentuan" },
      { label: "Kebijakan Refund", href: "/kebijakan-refund" },
    ],
  },
] as const;
