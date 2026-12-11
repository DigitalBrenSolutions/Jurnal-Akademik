import type { Service, ServiceCategory, ServicePackage } from "@/types/catalog";

/**
 * DATA MOCK — katalog layanan.
 *
 * PRD bagian 20.3: harga, paket, dan estimasi TIDAK BOLEH diisi menggunakan asumsi
 * developer; admin harus memasukkan harga yang disepakati pemilik bisnis. Nominal di
 * bawah ini hanyalah contoh untuk keperluan tampilan dan WAJIB diganti sebelum
 * produksi (lihat PRD 26 poin 6: dilarang memakai dummy data untuk menggantikan
 * fitur produksi).
 */

export const serviceCategories: ServiceCategory[] = [
  {
    id: "cat-001",
    name: "Pemeriksaan Dokumen",
    slug: "pemeriksaan-dokumen",
    description:
      "Pemeriksaan kemiripan dan deteksi indikasi penggunaan AI pada dokumen akademik.",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "cat-002",
    name: "Pengolahan dan Penyuntingan",
    slug: "pengolahan-penyuntingan",
    description:
      "Parafrase, penyuntingan bahasa, dan perapian format dokumen akademik.",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "cat-003",
    name: "Konsultasi Akademik",
    slug: "konsultasi-akademik",
    description:
      "Pendampingan penyusunan skripsi dan tesis melalui sesi konsultasi terjadwal.",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "cat-004",
    name: "Pendampingan Publikasi",
    slug: "pendampingan-publikasi",
    description:
      "Pendampingan penyiapan naskah untuk publikasi pada jurnal ilmiah.",
    sortOrder: 4,
    isActive: true,
  },
];

export const services: Service[] = [
  {
    id: "SVC-001",
    categoryId: "cat-001",
    name: "Pemeriksaan Similarity",
    slug: "pemeriksaan-similarity",
    shortDescription:
      "Pemeriksaan tingkat kemiripan dokumen akademik beserta laporan hasil pemeriksaan.",
    description:
      "Layanan pemeriksaan kemiripan untuk memastikan dokumen akademik Anda tidak mengandung kutipan atau bagian yang berpotensi dianggap sebagai plagiarisme. Pemeriksaan dilakukan melalui layanan pemeriksaan yang penggunaannya sah, kemudian hasil pemeriksaan dikirimkan dalam bentuk laporan yang mudah dibaca.",
    pricingType: "per_page",
    basePrice: 7500,
    estimatedDuration: "1 – 2 hari kerja",
    benefits: [
      "Mengetahui persentase kemiripan dokumen sebelum dikumpulkan.",
      "Laporan hasil pemeriksaan beserta bagian yang perlu diperbaiki.",
      "Membantu proses pengecekan mandiri kualitas penulisan.",
    ],
    limitations: [
      "Skor kemiripan akhir ditentukan oleh mesin pemeriksaan, bukan oleh layanan kami.",
      "Layanan tidak menjamin skor tertentu dan tidak menjamin penerimaan dokumen.",
      "Layanan tidak melakukan pemeriksaan otomatis di luar akses resmi yang tersedia.",
    ],
    requirements: [
      "Dokumen dalam format PDF, DOC, atau DOCX.",
      "Ukuran file maksimal 20 MB per dokumen.",
      "Dokumen tidak terkunci kata sandi.",
    ],
    faqs: [
      {
        question: "Apakah saya mendapat salinan laporan pemeriksaan?",
        answer:
          "Ya. Laporan hasil pemeriksaan tersedia pada halaman detail pesanan setelah pekerjaan selesai dan dapat diunduh pelanggan.",
      },
      {
        question: "Berapa lama pemeriksaan dikerjakan?",
        answer:
          "Estimasi normal adalah 1 – 2 hari kerja sejak pembayaran terverifikasi. Estimasi dapat berbeda sesuai antrean pekerjaan.",
      },
      {
        question: "Apakah dokumen saya aman?",
        answer:
          "Dokumen disimpan pada penyimpanan privat dengan akses terbatas dan tidak dapat diakses tanpa otorisasi.",
      },
    ],
    packages: [
      {
        id: "pkg-001-1",
        serviceId: "SVC-001",
        name: "Reguler",
        description: "Pemeriksaan standar dengan laporan ringkas.",
        price: 7500,
        durationHours: 48,
        features: [
          "Laporan persentase kemiripan",
          "Penanda bagian yang terindikasi",
          "Dukungan melalui email",
        ],
        isActive: true,
      },
      {
        id: "pkg-001-2",
        serviceId: "SVC-001",
        name: "Prioritas",
        description: "Antrean prioritas untuk kebutuhan mendesak.",
        price: 12000,
        durationHours: 12,
        features: [
          "Semua fitur paket Reguler",
          "Antrean prioritas",
          "Ringkasan rekomendasi perbaikan",
        ],
        isActive: true,
      },
    ],
    isFeatured: true,
    isPopular: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "SVC-002",
    categoryId: "cat-001",
    name: "AI Detection",
    slug: "ai-detection",
    shortDescription:
      "Deteksi indikasi penggunaan AI generatif pada teks dokumen akademik.",
    description:
      "Layanan pemeriksaan indikasi penggunaan AI generatif pada dokumen akademik. Hasil pemeriksaan membantu Anda menilai bagian tulisan yang perlu ditinjau kembali agar tetap mencerminkan gaya penulisan mandiri.",
    pricingType: "per_page",
    basePrice: 6000,
    estimatedDuration: "1 – 2 hari kerja",
    benefits: [
      "Mengetahui bagian teks yang terindikasi dihasilkan AI.",
      "Membantu menyiapkan dokumen sebelum pemeriksaan institusi.",
      "Laporan hasil yang disertai ringkasan per bagian.",
    ],
    limitations: [
      "Deteksi AI bersifat indikatif dan tidak menjadi bukti mutlak.",
      "Layanan tidak menjamin hasil tertentu dari institusi manapun.",
    ],
    requirements: [
      "Dokumen berbahasa Indonesia atau Inggris.",
      "Format PDF, DOC, atau DOCX.",
      "Teks dapat dikopi dan bukan hasil pemindaian gambar.",
    ],
    faqs: [
      {
        question: "Apakah hasil deteksi AI bersifat final?",
        answer:
          "Hasil bersifat indikatif. Keputusan akhir tetap berada pada institusi atau penguji Anda.",
      },
      {
        question: "Bisakah saya memeriksa beberapa bab sekaligus?",
        answer:
          "Bisa. Unggah dokumen per bab atau gabungan, dan sebutkan bagian yang ingin diprioritaskan pada catatan pesanan.",
      },
    ],
    packages: [
      {
        id: "pkg-002-1",
        serviceId: "SVC-002",
        name: "Reguler",
        description: "Pemeriksaan indikasi AI dengan laporan ringkas.",
        price: 6000,
        durationHours: 48,
        features: ["Laporan per bagian", "Ringkasan indikasi", "Dukungan melalui email"],
        isActive: true,
      },
      {
        id: "pkg-002-2",
        serviceId: "SVC-002",
        name: "Prioritas",
        description: "Antrean prioritas untuk kebutuhan mendesak.",
        price: 10000,
        durationHours: 12,
        features: ["Semua fitur Reguler", "Antrean prioritas", "Catatan tindak lanjut"],
        isActive: true,
      },
    ],
    isFeatured: true,
    isPopular: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "SVC-003",
    categoryId: "cat-001",
    name: "Pemeriksaan DrillBit",
    slug: "pemeriksaan-drillbit",
    shortDescription:
      "Pemeriksaan dokumen menggunakan layanan pemeriksaan yang tersedia secara sah.",
    description:
      "Layanan pemeriksaan dokumen untuk kebutuhan akademik yang memerlukan laporan tambahan di luar pemeriksaan kemiripan umum. Pelaksanaan menyesuaikan ketersediaan akses layanan pemeriksaan yang sah.",
    pricingType: "fixed",
    basePrice: 25000,
    estimatedDuration: "1 – 3 hari kerja",
    benefits: [
      "Laporan pemeriksaan dari layanan yang diminta.",
      "Pemeriksaan dilakukan sesuai prosedur.",
      "Riwayat pemeriksaan tercatat pada pesanan Anda.",
    ],
    limitations: [
      "Ketersediaan bergantung pada akses layanan yang sah.",
      "Tidak ada integrasi otomatis tanpa akses resmi (PRD 25 Final Scope Lock).",
    ],
    requirements: [
      "Dokumen format PDF atau DOCX.",
      "Judul dan nama penulis dicantumkan pada catatan pesanan.",
    ],
    faqs: [
      {
        question: "Apakah harga dapat berubah?",
        answer:
          "Harga final dihitung ulang oleh server saat pemesanan dan mengikuti harga katalog yang ditetapkan admin.",
      },
    ],
    packages: [
      {
        id: "pkg-003-1",
        serviceId: "SVC-003",
        name: "Pemeriksaan Tunggal",
        description: "Satu kali pemeriksaan untuk satu dokumen.",
        price: 25000,
        durationHours: 72,
        features: ["Satu dokumen", "Laporan hasil", "Dukungan melalui email"],
        isActive: true,
      },
    ],
    isFeatured: false,
    isPopular: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "SVC-004",
    categoryId: "cat-002",
    name: "Parafrase dan Penyuntingan",
    slug: "parafrase-dan-penyuntingan",
    shortDescription:
      "Parafrase ulang dan penyuntingan bahasa agar dokumen lebih rapi dan konsisten.",
    description:
      "Layanan parafrase dan penyuntingan untuk memperbaiki susunan kalimat, konsistensi istilah, serta keterbacaan dokumen akademik. Layanan ini bersifat penyuntingan kualitas tulisan milik pelanggan, bukan penulisan karya baru.",
    pricingType: "per_word",
    basePrice: 400,
    estimatedDuration: "2 – 4 hari kerja",
    benefits: [
      "Kalimat lebih efektif dan mudah dipahami.",
      "Istilah dan ejaan lebih konsisten.",
      "Struktur paragraf lebih rapi.",
    ],
    limitations: [
      "Layanan tidak membuat karya akademik baru untuk diakui sebagai karya mandiri pelanggan.",
      "Substansi dan data tulisan tetap tanggung jawab pelanggan.",
    ],
    requirements: [
      "Dokumen sumber dalam format DOC atau DOCX.",
      "Jumlah kata dapat diperkirakan dari dokumen.",
      "Catatan bagian yang ingin diprioritaskan.",
    ],
    faqs: [
      {
        question: "Bagaimana harga dihitung?",
        answer:
          "Harga per kata dikalikan jumlah kata dokumen. Harga final dihitung oleh server saat pesanan dibuat.",
      },
      {
        question: "Apakah saya menerima versi sebelum dan sesudah?",
        answer:
          "Ya. Anda menerima dokumen hasil penyuntingan, sedangkan dokumen asli tetap tersimpan pada pesanan.",
      },
    ],
    packages: [
      {
        id: "pkg-004-1",
        serviceId: "SVC-004",
        name: "Parafrase Standar",
        description: "Parafrase dengan penyuntingan bahasa ringan.",
        price: 400,
        durationHours: 72,
        features: ["Parafrase per kata", "Penyuntingan ejaan", "Komunikasi melalui email"],
        isActive: true,
      },
      {
        id: "pkg-004-2",
        serviceId: "SVC-004",
        name: "Parafrase + Penyuntingan Menyeluruh",
        description: "Parafrase disertai penyuntingan struktur dan istilah.",
        price: 650,
        durationHours: 96,
        features: [
          "Semua fitur Parafrase Standar",
          "Penyuntingan struktur paragraf",
          "Rekomendasi perbaikan",
        ],
        isActive: true,
      },
    ],
    isFeatured: true,
    isPopular: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "SVC-005",
    categoryId: "cat-003",
    name: "Konsultasi Skripsi",
    slug: "konsultasi-skripsi",
    shortDescription:
      "Sesi konsultasi terarah untuk membantu mahasiswa menyelesaikan skripsi.",
    description:
      "Pendampingan berupa sesi konsultasi terjadwal yang membantu Anda menyusun kerangka, memperbaiki alur argumentasi, dan mempersiapkan dokumen skripsi. Konsultasi bersifat pembimbingan, bukan pengerjaan karya.",
    pricingType: "package",
    basePrice: 150000,
    estimatedDuration: "Sesuai jadwal sesi",
    benefits: [
      "Pendampingan terarah per bab.",
      "Umpan balik atas alur dan struktur penulisan.",
      "Jadwal sesi yang dapat disesuaikan.",
    ],
    limitations: [
      "Layanan tidak mengerjakan skripsi untuk pelanggan.",
      "Hasil akhir tetap bergantung pada usaha dan keputusan pelanggan.",
    ],
    requirements: [
      "Draft skripsi atau bagian yang ingin dibahas.",
      "Catatan poin yang ingin dikonsultasikan.",
      "Ketersediaan waktu untuk sesi konsultasi.",
    ],
    faqs: [
      {
        question: "Berapa lama setiap sesi?",
        answer:
          "Durasi sesi mengikuti paket yang dipilih. Detail durasi tercantum pada deskripsi paket.",
      },
      {
        question: "Bagaimana sesi dilaksanakan?",
        answer:
          "Sesi dilaksanakan secara daring. Jadwal disepakati setelah pesanan dikonfirmasi.",
      },
    ],
    packages: [
      {
        id: "pkg-005-1",
        serviceId: "SVC-005",
        name: "Sesi Tunggal",
        description: "Satu sesi konsultasi untuk satu topik utama.",
        price: 150000,
        durationHours: 2,
        features: ["1 sesi 60 menit", "Pembahasan satu topik", "Ringkasan catatan"],
        isActive: true,
      },
      {
        id: "pkg-005-2",
        serviceId: "SVC-005",
        name: "Paket Bab",
        description: "Empat sesi untuk pendampingan beberapa bab.",
        price: 500000,
        durationHours: 8,
        features: ["4 sesi", "Pendampingan multi bab", "Ringkasan catatan per sesi"],
        isActive: true,
      },
    ],
    isFeatured: false,
    isPopular: false,
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "SVC-006",
    categoryId: "cat-003",
    name: "Konsultasi Tesis",
    slug: "konsultasi-tesis",
    shortDescription:
      "Pendampingan konsultasi untuk penyusunan tesis pada jenjang magister.",
    description:
      "Pendampingan konsultasi bagi mahasiswa magister yang menyusun tesis. Fokus pendampingan mencakup ketajaman rumusan masalah, metode, dan penyajian hasil penelitian.",
    pricingType: "package",
    basePrice: 250000,
    estimatedDuration: "Sesuai jadwal sesi",
    benefits: [
      "Diskusi metodologi dan penyajian hasil.",
      "Umpan balik atas koherensi bab.",
      "Jadwal sesi yang fleksibel.",
    ],
    limitations: [
      "Layanan tidak mengerjakan tesis untuk pelanggan.",
      "Keputusan akademik akhir tetap berada pada pembimbing dan penguji.",
    ],
    requirements: [
      "Draft tesis atau ringkasan bab.",
      "Catatan metode penelitian yang digunakan.",
    ],
    faqs: [
      {
        question: "Apakah sesi dapat dijadwalkan ulang?",
        answer:
          "Penjadwalan ulang dapat diajukan melalui halaman pesanan dan akan dikonfirmasi oleh admin.",
      },
    ],
    packages: [
      {
        id: "pkg-006-1",
        serviceId: "SVC-006",
        name: "Sesi Tunggal",
        description: "Satu sesi konsultasi tesis.",
        price: 250000,
        durationHours: 2,
        features: ["1 sesi 60 menit", "Pembahasan satu topik", "Ringkasan catatan"],
        isActive: true,
      },
      {
        id: "pkg-006-2",
        serviceId: "SVC-006",
        name: "Paket Lengkap",
        description: "Enam sesi pendampingan menyeluruh.",
        price: 900000,
        durationHours: 12,
        features: ["6 sesi", "Pendampingan menyeluruh", "Ringkasan catatan per sesi"],
        isActive: true,
      },
    ],
    isFeatured: false,
    isPopular: false,
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "SVC-007",
    categoryId: "cat-004",
    name: "Pendampingan Jurnal",
    slug: "pendampingan-jurnal",
    shortDescription:
      "Pendampingan penyiapan naskah agar sesuai ketentuan jurnal tujuan.",
    description:
      "Pendampingan penyiapan naskah ilmiah agar sesuai gaya selingkung dan ketentuan jurnal tujuan, mencakup pemeriksaan kelengkapan naskah, format sitasi, dan kesiapan berkas pendukung.",
    pricingType: "custom_quote",
    basePrice: 0,
    estimatedDuration: "Menyesuaikan cakupan naskah",
    benefits: [
      "Naskah lebih sesuai ketentuan jurnal tujuan.",
      "Pemeriksaan kelengkapan berkas submission.",
      "Catatan perbaikan sebelum naskah dikirim.",
    ],
    limitations: [
      "Layanan tidak menjamin naskah diterima jurnal tujuan.",
      "Layanan tidak bertindak sebagai pihak yang mengirimkan naskah atas nama jurnal.",
    ],
    requirements: [
      "Naskah lengkap atau sebagian.",
      "Informasi jurnal tujuan dan gaya selingkung.",
    ],
    faqs: [
      {
        question: "Mengapa harga belum tercantum?",
        answer:
          "Layanan ini menggunakan penawaran khusus. Admin akan menghubungi Anda dengan penawaran setelah rincian naskah diterima.",
      },
    ],
    packages: [],
    isFeatured: true,
    isPopular: false,
    isActive: true,
    sortOrder: 7,
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export function getCategoryById(id: string): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.id === id);
}

export function getCategoryBySlug(slug: string): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.slug === slug);
}

export function getActiveServices(): Service[] {
  return services
    .filter((service) => service.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getFeaturedServices(): Service[] {
  return getActiveServices().filter((service) => service.isFeatured);
}

export function getServicePackages(service: Service): ServicePackage[] {
  return service.packages.filter((pkg) => pkg.isActive);
}

/** Harga terendah yang dapat ditampilkan pada kartu katalog. */
export function getStartingPrice(service: Service): number {
  const prices = getServicePackages(service)
    .map((pkg) => pkg.price)
    .filter((price) => price > 0);

  if (prices.length === 0) {
    return service.basePrice;
  }

  return Math.min(...prices);
}

export function countServicesByCategory(categoryId: string): number {
  return getActiveServices().filter(
    (service) => service.categoryId === categoryId,
  ).length;
}
