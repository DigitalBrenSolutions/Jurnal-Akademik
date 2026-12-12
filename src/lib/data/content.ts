export interface ContentSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

/** Langkah pemesanan (ringkasan alur pada PRD 5.3 dan 11.1). */
export const orderSteps = [
  {
    title: "Pilih layanan",
    description: "Tentukan layanan yang sesuai dengan kebutuhan dokumen Anda.",
  },
  {
    title: "Pilih paket",
    description: "Sesuaikan paket dengan estimasi waktu dan kebutuhan Anda.",
  },
  {
    title: "Isi informasi pesanan",
    description: "Lengkapi keterangan dokumen dan kebutuhan khusus.",
  },
  {
    title: "Unggah dokumen",
    description: "Unggah dokumen pada penyimpanan privat yang aman.",
  },
  {
    title: "Tentukan deadline & catatan",
    description: "Cantumkan tenggat dan catatan yang perlu diperhatikan.",
  },
  {
    title: "Tinjau harga",
    description: "Harga final dihitung ulang oleh server sebelum pesanan dibuat.",
  },
  {
    title: "Setujui ketentuan",
    description: "Setujui syarat dan ketentuan layanan yang berlaku.",
  },
  {
    title: "Lakukan pembayaran",
    description: "Bayar melalui QRIS otomatis atau transfer bank.",
  },
] as const;

/** Alur pemesanan ringkas 5 tahap untuk ringkasan homepage & pratinjau pelacakan. */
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

/** Keunggulan platform untuk homepage. */
export const advantages = [
  {
    title: "Proses terdigitalisasi",
    description:
      "Seluruh tahapan pemesanan hingga pengiriman hasil tercatat dalam satu sistem.",
  },
  {
    title: "Pembayaran transparan",
    description:
      "Tagihan dihitung ulang di server dan status pembayaran hanya berubah setelah tervalidasi.",
  },
  {
    title: "Dokumen tersimpan privat",
    description:
      "Dokumen disimpan pada penyimpanan privat dengan akses terbatas dan tercatat.",
  },
  {
    title: "Progres yang dapat dipantau",
    description:
      "Setiap perubahan status pesanan tersimpan pada timeline yang dapat Anda lihat.",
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

export const privacySections: ContentSection[] = [
  {
    heading: "Data yang kami kumpulkan",
    bullets: [
      "Data akun: nama, alamat email, dan nomor telepon.",
      "Data pesanan: layanan yang dipilih, catatan, dan tenggat.",
      "Dokumen yang Anda unggah untuk keperluan pengerjaan pesanan.",
      "Data transaksi: nominal, metode pembayaran, dan referensi pembayaran.",
    ],
  },
  {
    heading: "Penggunaan data",
    paragraphs: [
      "Data digunakan untuk memproses pesanan, memverifikasi pembayaran, menyampaikan notifikasi, dan memenuhi kewajiban pencatatan transaksi.",
      "Dokumen akademik tidak digunakan untuk keperluan lain tanpa persetujuan yang sesuai.",
    ],
  },
  {
    heading: "Penyimpanan dan retensi",
    paragraphs: [
      "Dokumen disimpan pada penyimpanan privat. Admin dapat menetapkan kebijakan retensi, misalnya masa penyimpanan 90 hari setelah pesanan selesai, dengan tetap mempertimbangkan kebutuhan pelanggan, kewajiban pencatatan transaksi, serta kemungkinan sengketa.",
    ],
  },
  {
    heading: "Hak Anda",
    bullets: [
      "Mengakses dan memperbarui data profil.",
      "Mengajukan permintaan penghapusan akun.",
      "Menghubungi tim dukungan untuk pertanyaan terkait data pribadi.",
    ],
  },
];

export const termsSections: ContentSection[] = [
  {
    heading: "Ketentuan umum",
    paragraphs: [
      "Dengan menggunakan layanan ini, Anda menyatakan bahwa dokumen yang diunggah adalah dokumen yang Anda miliki haknya dan digunakan untuk keperluan yang sah.",
    ],
  },
  {
    heading: "Kewajiban pelanggan",
    bullets: [
      "Memberikan informasi pesanan yang benar dan lengkap.",
      "Mengunggah dokumen dengan format dan ukuran yang didukung.",
      "Menyelesaikan pembayaran sesuai instruksi yang diberikan.",
    ],
  },
  {
    heading: "Batasan tanggung jawab",
    bullets: [
      "Platform tidak menjamin skor similarity atau hasil tertentu.",
      "Platform tidak mengerjakan karya akademik untuk diklaim sebagai karya mandiri pelanggan.",
      "Hasil layanan pendampingan tetap bergantung pada keputusan institusi terkait.",
    ],
  },
  {
    heading: "Perubahan ketentuan",
    paragraphs: [
      "Ketentuan dapat diperbarui sewaktu-waktu. Versi terbaru akan dipublikasikan pada halaman ini.",
    ],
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
