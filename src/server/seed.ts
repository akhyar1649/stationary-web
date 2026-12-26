import type { DemoState, Order } from "../lib/types.ts";
const groups = [
  ["Alat tulis", "Pulpen gel", "Pensil kayu", "Spidol permanen", "Stabilo", "Penghapus"],
  ["Buku & kertas", "Buku catatan", "Kertas A4", "Sticky notes", "Buku gambar", "Kertas warna"],
  ["Arsip & map", "Map dokumen", "Ordner", "Folder kancing", "Binder", "Pembatas buku"],
  ["Perlengkapan meja", "Stapler", "Gunting", "Penggaris", "Lem kertas", "Selotip"],
  [
    "Kebutuhan sekolah",
    "Pensil warna",
    "Krayon",
    "Rautan pensil",
    "Tempat pensil",
    "Busur derajat",
  ],
  ["Peralatan kantor", "Klip kertas", "Amplop", "Label stiker", "Bantalan stempel", "Kalkulator"],
];
export function createSeed(now = new Date()): DemoState {
  const products = Array.from({ length: 60 }, (_, i) => {
    const g = groups[Math.floor(i / 10)],
      name = g[1 + (i % 5)] + (i % 10 >= 5 ? " Premium" : "");
    const id = `p${String(i + 1).padStart(3, "0")}`;
    return {
      id,
      slug: `${name.toLowerCase().replaceAll(" ", "-")}-${i + 1}`,
      name,
      category: g[0],
      description: `${name} untuk menemani kegiatan belajar dan pekerjaan sehari-hari. Praktis digunakan di rumah, sekolah, maupun kantor. Foto dan informasi ini merupakan contoh untuk demo.`,
      image: `/images/${["pens", "paper", "folders", "desk", "pencils", "office"][Math.floor(i / 10)]}.webp`,
      published: true,
      createdAt: new Date(+now - i * 3600000).toISOString(),
      skus: Array.from({ length: i % 3 === 0 ? 3 : 1 }, (_, j) => ({
        id: `${id}-s${j}`,
        label: i % 3 === 0 ? ["Hitam", "Biru", "Merah"][j] : "",
        price: 2500 + (i % 15) * 2500 + j * 1000,
        stock: i % 11 === 10 ? 0 : 20 + (i % 35),
        rack: `${String.fromCharCode(65 + Math.floor(i / 10))}-${String((i % 10) + 1).padStart(2, "0")}`,
      })),
    };
  });
  const orders: Order[] = [];
  for (let i = 0; i < 5; i++)
    orders.push({
      id: `example-${i}`,
      number: i ? `DEMO-000${i}` : "",
      customer: [
        "Sekolah Contoh",
        "Kantor Contoh",
        "Pelanggan Contoh",
        "Ruang Belajar",
        "Tim Administrasi",
      ][i],
      phone: "",
      status: (["draft", "paid", "ready", "completed", "cancelled"] as const)[i],
      lines: [
        {
          skuId: products[i].skus[0].id,
          name: products[i].name,
          quantity: 2,
          price: products[i].skus[0].price,
          discountType: "rupiah",
          discount: 0,
        },
      ],
      method: "pickup",
      distance: 0,
      shipping: 0,
      address: "",
      notes: "Pesanan contoh — bukan transaksi nyata.",
      createdAt: new Date(+now - 3600000).toISOString(),
      expiresAt: "",
      paidAt: "",
      verifiedAt: "",
      schedule: "",
      refunds: [],
      revisions: [],
    });
  return {
    version: 1,
    products,
    categories: groups.map((g) => g[0]),
    services: [
      {
        id: "sv1",
        name: "Print hitam putih",
        spec: "A4 · satu sisi",
        unit: "lembar",
        price: 500,
        published: true,
      },
      {
        id: "sv2",
        name: "Print warna",
        spec: "A4 · warna standar",
        unit: "lembar",
        price: 2000,
        published: true,
      },
      {
        id: "sv3",
        name: "Fotocopy",
        spec: "A4 · hitam putih",
        unit: "lembar",
        price: 300,
        published: true,
      },
      {
        id: "sv4",
        name: "Print dokumen",
        spec: "F4 · hitam putih",
        unit: "lembar",
        price: 700,
        published: true,
      },
    ],
    promos: [
      {
        id: "promo1",
        name: "Waktu belanja bebas ongkir",
        enabled: true,
        kind: "once",
        start: new Date(+now - 60000).toISOString(),
        end: new Date(+now + 7200000).toISOString(),
        days: [],
        startTime: "",
        endTime: "",
        validFrom: new Date(+now - 86400000).toISOString(),
      },
      {
        id: "promo2",
        name: "Jumat bebas ongkir",
        enabled: true,
        kind: "weekly",
        start: "",
        end: "",
        days: [5],
        startTime: "09:00",
        endTime: "12:00",
        validFrom: now.toISOString(),
      },
    ],
    orders,
    settings: {
      name: "Toko Alat Tulis",
      wa: "",
      address: "Alamat toko belum diisi",
      mapUrl: "",
      hours: "Jam toko belum diisi",
      openDays: [1, 2, 3, 4, 5, 6],
      holidays: [],
      payment: "Metode pembayaran belum diisi",
    },
    accounts: [
      { id: "owner", name: "Pemilik Demo", role: "owner", active: true },
      { id: "staff", name: "Staf Demo", role: "staff", active: true },
    ],
    audit: [],
  };
}
