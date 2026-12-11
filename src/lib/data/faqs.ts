export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

/** FAQ umum untuk homepage dan halaman /faq. */
export const generalFaqs: FaqItem[] = [
  {
    question: "Apa saja layanan yang tersedia?",
    answer:
      "Platform menyediakan layanan pemeriksaan dokumen, pengolahan dan penyuntingan, konsultasi akademik, serta pendampingan publikasi. Daftar lengkap dapat dilihat pada halaman Layanan.",
  },
  {
    question: "Bagaimana cara melakukan pemesanan?",
    answer:
      "Buat akun, pilih layanan dan paket, isi informasi pesanan, unggah dokumen, lalu selesaikan pembayaran. Panduan lengkap tersedia pada halaman Cara Pemesanan.",
  },
  {
    question: "Metode pembayaran apa yang diterima?",
    answer:
      "Pembayaran dilakukan melalui QRIS otomatis dan transfer bank. Status pembayaran diperbarui setelah pembayaran terverifikasi.",
  },
  {
    question: "Apakah dokumen saya aman?",
    answer:
      "Dokumen disimpan pada penyimpanan privat. Akses hanya diberikan kepada pihak yang berwenang dan file tidak dapat diakses tanpa otorisasi.",
  },
  {
    question: "Apakah layanan menjamin skor atau hasil tertentu?",
    answer:
      "Tidak. Layanan mengelola pemesanan dan distribusi pekerjaan pemeriksaan. Skor atau hasil akhir ditentukan oleh mesin pemeriksaan dan tidak dijamin oleh platform.",
  },
  {
    question: "Berapa lama pengerjaan pesanan?",
    answer:
      "Estimasi pengerjaan tercantum pada setiap layanan dan paket. Estimasi dapat berbeda sesuai antrean dan kelengkapan dokumen.",
  },
];

/** FAQ yang dikelompokkan berdasarkan topik pada halaman /faq. */
export const faqGroups: FaqGroup[] = [
  {
    id: "umum",
    title: "Umum",
    items: generalFaqs.slice(0, 3),
  },
  {
    id: "pembayaran",
    title: "Pembayaran",
    items: [
      {
        question: "Apakah pembayaran QRIS otomatis?",
        answer:
          "Ya. Sistem membuat kode QR melalui payment gateway resmi. Status pembayaran diperbarui setelah server memvalidasi callback dari penyedia pembayaran.",
      },
      {
        question: "Bagaimana jika saya memilih transfer bank manual?",
        answer:
          "Anda akan menerima instruksi rekening, lalu mengunggah bukti transfer. Finance akan memverifikasi bukti tersebut sebelum status pembayaran diubah.",
      },
      {
        question: "Apakah saya menerima invoice?",
        answer:
          "Ya. Invoice tersedia pada halaman pembayaran pada akun Anda dan dapat diunduh setelah diterbitkan.",
      },
    ],
  },
  {
    id: "dokumen",
    title: "Dokumen",
    items: [
      {
        question: "Format file apa yang didukung?",
        answer:
          "Format yang umum didukung adalah PDF, DOC, dan DOCX dengan ukuran maksimal sesuai konfigurasi sistem.",
      },
      {
        question: "Bisakah saya mengganti dokumen setelah pesanan dibuat?",
        answer:
          "Penggantian dokumen dapat diajukan melalui catatan pesanan dan akan ditinjau oleh admin sesuai status pesanan.",
      },
    ],
  },
  {
    id: "pesanan",
    title: "Pesanan",
    items: [
      {
        question: "Bagaimana saya memantau progres pesanan?",
        answer:
          "Setiap perubahan status tercatat pada timeline pesanan yang dapat dilihat pada halaman detail pesanan.",
      },
      {
        question: "Apakah hasil pengerjaan dapat diunduh?",
        answer:
          "Hasil pengerjaan dapat diunduh setelah tersedia dan diizinkan untuk pelanggan.",
      },
    ],
  },
];
