import type { KosDatabase } from "./kos-types";

function makeReceiptSvg(opts: {
  bank: string;
  sender: string;
  room: string;
  amount: string;
  date: string;
  ref: string;
}): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="620" viewBox="0 0 520 620">
    <rect width="520" height="620" fill="#FAF7F2"/>
    <rect x="28" y="28" width="464" height="564" rx="20" fill="#FFFFFF" stroke="#E8DFD3" stroke-width="2"/>
    <rect x="28" y="28" width="464" height="106" rx="20" fill="#9E3D00"/>
    <rect x="28" y="100" width="464" height="34" fill="#9E3D00"/>
    <text x="260" y="72" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#F7E7DC" letter-spacing="2">BUKTI TRANSFER CONTOH</text>
    <text x="260" y="106" text-anchor="middle" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#FFFFFF">${opts.bank}</text>
    <circle cx="260" cy="182" r="28" fill="#EAF3EB"/>
    <path d="M248 182 l8 8 l17 -17" fill="none" stroke="#3F7347" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="260" y="236" text-anchor="middle" font-family="system-ui,sans-serif" font-size="16" font-weight="600" fill="#3F7347">Transaksi Berhasil</text>
    <text x="260" y="282" text-anchor="middle" font-family="system-ui,sans-serif" font-size="34" font-weight="700" fill="#211E1C">${opts.amount}</text>
    <line x1="60" y1="316" x2="460" y2="316" stroke="#E8DFD3" stroke-dasharray="6 6" stroke-width="2"/>
    <text x="64" y="360" font-family="system-ui,sans-serif" font-size="14" fill="#6B6460">Pengirim</text>
    <text x="456" y="360" text-anchor="end" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#211E1C">${opts.sender}</text>
    <text x="64" y="400" font-family="system-ui,sans-serif" font-size="14" fill="#6B6460">Tujuan</text>
    <text x="456" y="400" text-anchor="end" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#211E1C">Kos Buwatik (Buwatik)</text>
    <text x="64" y="440" font-family="system-ui,sans-serif" font-size="14" fill="#6B6460">Kamar</text>
    <text x="456" y="440" text-anchor="end" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#211E1C">${opts.room}</text>
    <text x="64" y="480" font-family="system-ui,sans-serif" font-size="14" fill="#6B6460">Tanggal</text>
    <text x="456" y="480" text-anchor="end" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#211E1C">${opts.date}</text>
    <text x="64" y="520" font-family="system-ui,sans-serif" font-size="14" fill="#6B6460">No. Referensi</text>
    <text x="456" y="520" text-anchor="end" font-family="monospace" font-size="13" fill="#211E1C">${opts.ref}</text>
    <text x="260" y="566" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#8F8782">Data simulasi untuk pengujian verifikasi Kos Buwatik</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_DB: KosDatabase = {
  version: 1,
  settings: {
    name: "Kos Buwatik",
    tagline: "Hunian Nyaman Dekat Kampus",
    address:
      "Jl. Mahakam No.13, Lingkungan Cuking Rw., Mojopanggung, Kec. Giri, Kabupaten Banyuwangi, Jawa Timur 68425",
    whatsapp: "6285172252910",
    bankName: "BCA",
    bankAccount: "8290412881",
    bankHolder: "Buwatik",
    qrisNote: "QRIS / GoPay / DANA tersedia — konfirmasi via WhatsApp",
    wifiName: "KosBuwatik_5G",
    wifiPassword: "nyaman2026",
    dueDay: 10,
    standarPrice: 500000,
    premiumPrice: 850000,
    adminPin: "2026",
  },
  rooms: [
    {
      id: "A1",
      code: "A1",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "terisi",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Dekat pintu samping",
    },
    {
      id: "A2",
      code: "A2",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "terisi",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Ventilasi menghadap taman",
    },
    {
      id: "A3",
      code: "A3",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "terisi",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "",
    },
    {
      id: "A4",
      code: "A4",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "terisi",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Dekat dapur bersama",
    },
    {
      id: "A5",
      code: "A5",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "terisi",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "",
    },
    {
      id: "A6",
      code: "A6",
      floor: 1,
      type: "Standar",
      price: 500000,
      status: "kosong",
      features: ["Kipas Angin", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Siap huni, baru dibersihkan",
    },
    {
      id: "B1",
      code: "B1",
      floor: 2,
      type: "Premium",
      price: 850000,
      status: "terisi",
      features: ["AC", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Sudut tenang lantai 2",
    },
    {
      id: "B2",
      code: "B2",
      floor: 2,
      type: "Premium",
      price: 850000,
      status: "terisi",
      features: ["AC", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "Cahaya pagi bagus",
    },
    {
      id: "B3",
      code: "B3",
      floor: 2,
      type: "Premium",
      price: 850000,
      status: "terisi",
      features: ["AC", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "",
    },
    {
      id: "B4",
      code: "B4",
      floor: 2,
      type: "Premium",
      price: 850000,
      status: "kosong",
      features: ["AC", "KM Dalam", "Kasur & Lemari", "Meja Belajar", "WiFi"],
      notes: "AC baru diservis, siap huni",
    },
  ],
  tenants: [
    {
      id: "t-dewi",
      name: "Dewi Ayu",
      phone: "6281234001001",
      occupation: "Mahasiswi",
      emergencyContact: "0812-3000-0101 (Ibu)",
      roomId: "A1",
      pin: "1234",
      checkInDate: "2025-08-12",
      active: true,
      avatar: "/images/t1.jpg",
    },
    {
      id: "t-andi",
      name: "Andi Pratama",
      phone: "6281234001002",
      occupation: "Mahasiswa",
      emergencyContact: "0812-3000-0102 (Ayah)",
      roomId: "A2",
      pin: "1234",
      checkInDate: "2025-09-01",
      active: true,
      avatar: "/images/t2.jpg",
    },
    {
      id: "t-sari",
      name: "Sari Wulandari",
      phone: "6281234001003",
      occupation: "Pekerja Muda",
      emergencyContact: "0812-3000-0103 (Kakak)",
      roomId: "A3",
      pin: "1234",
      checkInDate: "2025-06-15",
      active: true,
      avatar: "/images/t3.jpg",
    },
    {
      id: "t-rizki",
      name: "Rizki Fauzan",
      phone: "6281234001004",
      occupation: "Fresh Graduate",
      emergencyContact: "0812-3000-0104 (Ibu)",
      roomId: "A4",
      pin: "1234",
      checkInDate: "2025-02-04",
      active: true,
      avatar: "/images/t4.jpg",
    },
    {
      id: "t-maya",
      name: "Maya Putri",
      phone: "6281234001005",
      occupation: "Mahasiswi",
      emergencyContact: "0812-3000-0105 (Ibu)",
      roomId: "A5",
      pin: "1234",
      checkInDate: "2026-01-10",
      active: true,
      avatar: "/images/t5.jpg",
    },
    {
      id: "t-bagas",
      name: "Bagas Saputra",
      phone: "6281234001006",
      occupation: "Mahasiswa",
      emergencyContact: "0812-3000-0106 (Ayah)",
      roomId: "B1",
      pin: "1234",
      checkInDate: "2025-10-03",
      active: true,
      avatar: "/images/t6.jpg",
    },
    {
      id: "t-nadia",
      name: "Nadia Rahma",
      phone: "6281234001007",
      occupation: "Mahasiswi",
      emergencyContact: "0812-3000-0107 (Ibu)",
      roomId: "B2",
      pin: "1234",
      checkInDate: "2025-11-18",
      active: true,
      avatar: "/images/t7.jpg",
    },
    {
      id: "t-fajar",
      name: "Fajar Hidayat",
      phone: "6281234001008",
      occupation: "Karyawan",
      emergencyContact: "0812-3000-0108 (Kakak)",
      roomId: "B3",
      pin: "1234",
      checkInDate: "2026-03-01",
      active: true,
    },
  ],
  invoices: [
    // Oktober 2026 (all paid)
    { id: "inv-2610-A1", invoiceNo: "KB-202610-A1", tenantId: "t-dewi", roomId: "A1", period: "2026-10", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-06T09:15:00Z", verifiedAt: "2026-10-06T12:00:00Z" },
    { id: "inv-2610-A2", invoiceNo: "KB-202610-A2", tenantId: "t-andi", roomId: "A2", period: "2026-10", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-08T14:20:00Z", verifiedAt: "2026-10-08T16:10:00Z" },
    { id: "inv-2610-A3", invoiceNo: "KB-202610-A3", tenantId: "t-sari", roomId: "A3", period: "2026-10", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "qris", paidAt: "2026-10-07T07:40:00Z", verifiedAt: "2026-10-07T10:00:00Z" },
    { id: "inv-2610-A4", invoiceNo: "KB-202610-A4", tenantId: "t-rizki", roomId: "A4", period: "2026-10", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "tunai", paidAt: "2026-10-09T18:00:00Z", verifiedAt: "2026-10-09T18:00:00Z" },
    { id: "inv-2610-A5", invoiceNo: "KB-202610-A5", tenantId: "t-maya", roomId: "A5", period: "2026-10", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-05T11:10:00Z", verifiedAt: "2026-10-05T13:30:00Z" },
    { id: "inv-2610-B1", invoiceNo: "KB-202610-B1", tenantId: "t-bagas", roomId: "B1", period: "2026-10", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-04T15:00:00Z", verifiedAt: "2026-10-04T17:20:00Z" },
    { id: "inv-2610-B2", invoiceNo: "KB-202610-B2", tenantId: "t-nadia", roomId: "B2", period: "2026-10", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-09T09:05:00Z", verifiedAt: "2026-10-09T11:00:00Z" },
    { id: "inv-2610-B3", invoiceNo: "KB-202610-B3", tenantId: "t-fajar", roomId: "B3", period: "2026-10", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-10-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-10-10T10:00:00Z", verifiedAt: "2026-10-10T12:15:00Z" },

    // November 2026 (all paid)
    { id: "inv-2611-A1", invoiceNo: "KB-202611-A1", tenantId: "t-dewi", roomId: "A1", period: "2026-11", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-05T08:15:00Z", verifiedAt: "2026-11-05T10:00:00Z" },
    { id: "inv-2611-A2", invoiceNo: "KB-202611-A2", tenantId: "t-andi", roomId: "A2", period: "2026-11", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-09T13:00:00Z", verifiedAt: "2026-11-09T15:00:00Z" },
    { id: "inv-2611-A3", invoiceNo: "KB-202611-A3", tenantId: "t-sari", roomId: "A3", period: "2026-11", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "qris", paidAt: "2026-11-06T07:20:00Z", verifiedAt: "2026-11-06T09:10:00Z" },
    { id: "inv-2611-A4", invoiceNo: "KB-202611-A4", tenantId: "t-rizki", roomId: "A4", period: "2026-11", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "tunai", paidAt: "2026-11-10T16:30:00Z", verifiedAt: "2026-11-10T16:30:00Z" },
    { id: "inv-2611-A5", invoiceNo: "KB-202611-A5", tenantId: "t-maya", roomId: "A5", period: "2026-11", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-04T19:00:00Z", verifiedAt: "2026-11-05T08:00:00Z" },
    { id: "inv-2611-B1", invoiceNo: "KB-202611-B1", tenantId: "t-bagas", roomId: "B1", period: "2026-11", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-05T11:30:00Z", verifiedAt: "2026-11-05T14:00:00Z" },
    { id: "inv-2611-B2", invoiceNo: "KB-202611-B2", tenantId: "t-nadia", roomId: "B2", period: "2026-11", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-08T10:00:00Z", verifiedAt: "2026-11-08T12:00:00Z" },
    { id: "inv-2611-B3", invoiceNo: "KB-202611-B3", tenantId: "t-fajar", roomId: "B3", period: "2026-11", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-11-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-11-11T09:10:00Z", verifiedAt: "2026-11-11T10:00:00Z" },

    // Desember 2026 (mixed: 4 lunas, 2 menunggu verifikasi, 2 belum bayar)
    { id: "inv-2612-A1", invoiceNo: "KB-202612-A1", tenantId: "t-dewi", roomId: "A1", period: "2026-12", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-12-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-12-04T08:45:00Z", verifiedAt: "2026-12-04T11:20:00Z" },
    {
      id: "inv-2612-A2",
      invoiceNo: "KB-202612-A2",
      tenantId: "t-andi",
      roomId: "A2",
      period: "2026-12",
      amount: 500000,
      extraFee: 0,
      extraNote: "",
      dueDate: "2026-12-10",
      status: "menunggu_verifikasi",
      paymentMethod: "transfer",
      paidAt: "2026-12-28T13:15:00Z",
      proofNote: "Transfer dari BCA a.n. Andi Pratama",
      proofImage: makeReceiptSvg({
        bank: "BCA Mobile",
        sender: "Andi Pratama",
        room: "Kamar A2 — Standar",
        amount: "Rp500.000",
        date: "28 Des 2026, 20:15",
        ref: "KB2612A20891",
      }),
    },
    { id: "inv-2612-A3", invoiceNo: "KB-202612-A3", tenantId: "t-sari", roomId: "A3", period: "2026-12", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-12-10", status: "lunas", paymentMethod: "qris", paidAt: "2026-12-07T07:10:00Z", verifiedAt: "2026-12-07T09:00:00Z" },
    { id: "inv-2612-A4", invoiceNo: "KB-202612-A4", tenantId: "t-rizki", roomId: "A4", period: "2026-12", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-12-10", status: "belum_bayar" },
    { id: "inv-2612-A5", invoiceNo: "KB-202612-A5", tenantId: "t-maya", roomId: "A5", period: "2026-12", amount: 500000, extraFee: 0, extraNote: "", dueDate: "2026-12-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-12-06T12:05:00Z", verifiedAt: "2026-12-06T14:30:00Z" },
    { id: "inv-2612-B1", invoiceNo: "KB-202612-B1", tenantId: "t-bagas", roomId: "B1", period: "2026-12", amount: 850000, extraFee: 0, extraNote: "", dueDate: "2026-12-10", status: "lunas", paymentMethod: "transfer", paidAt: "2026-12-05T10:30:00Z", verifiedAt: "2026-12-05T11:45:00Z" },
    {
      id: "inv-2612-B2",
      invoiceNo: "KB-202612-B2",
      tenantId: "t-nadia",
      roomId: "B2",
      period: "2026-12",
      amount: 850000,
      extraFee: 0,
      extraNote: "",
      dueDate: "2026-12-10",
      status: "menunggu_verifikasi",
      paymentMethod: "qris",
      paidAt: "2026-12-30T04:50:00Z",
      proofNote: "Bayar via QRIS pagi ini, mohon dicek Bu",
      proofImage: makeReceiptSvg({
        bank: "QRIS",
        sender: "Nadia Rahma",
        room: "Kamar B2 — Premium",
        amount: "Rp850.000",
        date: "30 Des 2026, 11:50",
        ref: "QR2612B24417",
      }),
    },
    { id: "inv-2612-B3", invoiceNo: "KB-202612-B3", tenantId: "t-fajar", roomId: "B3", period: "2026-12", amount: 850000, extraFee: 50000, extraNote: "Parkir mobil tamu (2 minggu)", dueDate: "2026-12-10", status: "belum_bayar" },
  ],
  expenses: [
    { id: "exp-1", date: "2026-10-05", period: "2026-10", category: "Internet & WiFi", description: "Langganan WiFi Biznet bulanan", amount: 375000 },
    { id: "exp-2", date: "2026-10-12", period: "2026-10", category: "Air & Kebersihan", description: "Iuran sampah & kebersihan lingkungan", amount: 150000 },
    { id: "exp-3", date: "2026-10-20", period: "2026-10", category: "Listrik Umum", description: "Token lampu koridor & pompa air", amount: 180000 },
    { id: "exp-4", date: "2026-11-05", period: "2026-11", category: "Internet & WiFi", description: "Langganan WiFi Biznet bulanan", amount: 375000 },
    { id: "exp-5", date: "2026-11-12", period: "2026-11", category: "Air & Kebersihan", description: "Iuran sampah & kebersihan lingkungan", amount: 150000 },
    { id: "exp-6", date: "2026-11-19", period: "2026-11", category: "Perawatan", description: "Cuci & servis AC kamar B4", amount: 225000 },
    { id: "exp-7", date: "2026-12-05", period: "2026-12", category: "Internet & WiFi", description: "Langganan WiFi Biznet bulanan", amount: 375000 },
    { id: "exp-8", date: "2026-12-11", period: "2026-12", category: "Air & Kebersihan", description: "Iuran sampah & kebersihan lingkungan", amount: 150000 },
    { id: "exp-9", date: "2026-12-18", period: "2026-12", category: "Listrik Umum", description: "Token lampu parkir & dapur bersama", amount: 200000 },
    { id: "exp-10", date: "2026-12-22", period: "2026-12", category: "Perawatan", description: "Ganti kran air dapur bersama", amount: 85000 },
  ],
  complaints: [
    {
      id: "cmp-1",
      tenantId: "t-dewi",
      roomId: "A1",
      title: "Lampu kamar mandi berkedip",
      description: "Lampu LED kamar mandi dalam mulai sering berkedip sejak kemarin malam.",
      category: "Air & KM",
      status: "selesai",
      createdAt: "2026-12-14T11:00:00Z",
      managerNote: "Sudah diganti bohlam LED baru 12W.",
    },
    {
      id: "cmp-2",
      tenantId: "t-bagas",
      roomId: "B1",
      title: "Sinyal WiFi agak lemah di sudut kamar",
      description: "Kalau pintu ditutup, sinyal WiFi turun ke 2 bar saat malam hari.",
      category: "WiFi",
      status: "diproses",
      createdAt: "2026-12-24T13:30:00Z",
      managerNote: "Dijadwalkan pasang repeater di lorong lantai 2.",
    },
    {
      id: "cmp-3",
      tenantId: "t-sari",
      roomId: "A3",
      title: "Engsel pintu lemari longgar",
      description: "Sekrup engsel pintu kanan lemari agak kendor, perlu dikencangkan.",
      category: "Fasilitas",
      status: "baru",
      createdAt: "2026-12-29T08:10:00Z",
    },
  ],
};
