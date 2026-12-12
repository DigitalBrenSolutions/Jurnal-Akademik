export interface ContentSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

/** Alur pemesanan 5 tahap untuk halaman cara pemesanan & ringkasan homepage. */
export const orderFlow = [
  {
    title: "Pilih layanan",
    description: "Tentukan layanan yang sesuai dengan kebutuhan dokumen Anda.",
  },
  {
    title: "Pilih paket",
    description: "Sesuaikan paket dengan estimasi waktu dan kebutuhan Anda.",
  },
  {
    title: "Unggah dokumen",
    description: "Unggah dokumen pada penyimpanan privat yang aman.",
  },
  {
    title: "Data pemesan & konfirmasi",
    description: "Isi data pemesan, tinjau harga final, lalu setujui ketentuan.",
  },
  {
    title: "Laporan hasil siap diunduh",
    description: "Pantau progres dan unduh laporan hasil melalui tautan aman.",
  },
] as const;

export const aboutSections: ContentSection[] = [
  {
    heading: "Tentang platform",
    paragraphs: [
      "Pustakin adalah platform digital untuk mengelola layanan pemeriksaan dan pendampingan dokumen akademik secara online. Platform menyatukan katalog layanan, pemesanan, pembayaran, pengelolaan dokumen, dan pemantauan pekerjaan dalam satu sistem.",
      "Sistem terdiri dari website informasi, portal pelanggan, serta portal admin dan staf yang terhubung ke satu backend dan database.",
    ],
  },
  {
    heading: "Batasan layanan",
    paragraphs: [
      "Sistem bukan penyedia mesin pemeriksa kemiripan atau AI detector secara otomatis. Sistem mengelola pemesanan dan distribusi pekerjaan pemeriksaan melalui layanan atau akun yang penggunaannya sah.",
      "Sistem tidak menjanjikan skor similarity atau AI tertentu, tidak mengerjakan karya akademik untuk diklaim sebagai karya mandiri pelanggan, dan tidak menjamin hasil pemeriksaan.",
    ],
  },
];

export const aboutValues = [
  {
    title: "Fungsional",
    description: "Setiap menu dan tombol memiliki fungsi nyata dan terhubung ke data.",
  },
  {
    title: "Aman",
    description: "Akses sensitif melalui server, dengan kontrol akses dan pencatatan aktivitas.",
  },
  {
    title: "Konsisten",
    description: "Bahasa visual yang sama pada website dan seluruh portal.",
  },
];

export const refundSections: ContentSection[] = [
  {
    heading: "Kebijakan pengembalian dana",
    paragraphs: [
      "Pengembalian dana hanya diproses melalui prosedur yang sah dan tercatat sebagai transaksi tersendiri. Permintaan pengembalian dana ditinjau berdasarkan status pesanan dan alasan yang disampaikan.",
    ],
  },
  {
    heading: "Kondisi yang dapat dipertimbangkan",
    bullets: [
      "Pesanan belum memasuki tahap pengerjaan.",
      "Pekerjaan tidak dapat dilaksanakan karena kendala teknis dari pihak kami.",
      "Pembayaran ganda atau kelebihan pembayaran.",
    ],
  },
  {
    heading: "Kondisi yang tidak dapat dipertimbangkan",
    bullets: [
      "Pesanan telah selesai dikerjakan dan hasil telah dikirimkan.",
      "Perubahan keputusan setelah pekerjaan dimulai tanpa kesepakatan.",
      "Hasil layanan pemeriksaan tidak sesuai ekspektasi skor, karena skor ditentukan oleh mesin pemeriksaan.",
    ],
  },
  {
    heading: "Proses pengajuan",
    paragraphs: [
      "Ajukan permintaan melalui halaman pesanan atau hubungi tim dukungan. Tim keuangan akan meninjau permintaan dan menyampaikan hasilnya.",
    ],
  },
];
