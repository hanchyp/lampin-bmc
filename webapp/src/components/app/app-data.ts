/*
  Data CONTOH untuk prototipe aplikasi LAMPIN (tanpa backend).
  Angka tarif mengikuti lampin-data / DESIGN.md; sisanya data karangan untuk peraga.
*/
import { Building2, Home, QrCode, Sparkles, type LucideIcon } from 'lucide-react';

export const HARGA_GANTI_DAYCARE = 2000;
export const HARGA_MINGGUAN_RUMAH = 80500;
export const KUOTA_MINGGUAN_RUMAH = 35;
export const DEPOSIT_KIT = 150000;
export const BATAS_CUCI = 150;
export const KG_PER_POPOK = 0.15;

export type RoleId = 'keluarga' | 'daycare' | 'cuci' | 'lacak';

export interface RoleInfo {
  id: RoleId;
  href: string;
  label: string;
  short: string;
  desc: string;
  icon: LucideIcon;
  tone: 'mint' | 'sun' | 'sky' | 'blush';
}

export const ROLES: RoleInfo[] = [
  {
    id: 'keluarga',
    href: '/app/keluarga',
    label: 'Keluarga',
    short: 'Keluarga',
    desc: 'Jadwal antar-jemput, isi ember, ukuran popok, dan tagihan mingguan.',
    icon: Home,
    tone: 'mint',
  },
  {
    id: 'daycare',
    href: '/app/daycare',
    label: 'Daycare',
    short: 'Daycare',
    desc: 'Rekap ganti popok harian, tagihan berjalan, dan sertifikat Bebas Pospak.',
    icon: Building2,
    tone: 'sun',
  },
  {
    id: 'cuci',
    href: '/app/cuci',
    label: 'Tim Cuci',
    short: 'Cuci',
    desc: 'Antrean batch, tahap cuci higienis, catatan suhu, dan uji usap lab.',
    icon: Sparkles,
    tone: 'sky',
  },
  {
    id: 'lacak',
    href: '/app/lacak',
    label: 'Lacak QR',
    short: 'Lacak',
    desc: 'Pindai kode QR popok untuk melihat riwayat cuci dan kelayakannya.',
    icon: QrCode,
    tone: 'blush',
  },
];

/* ---------- Keluarga ---------- */
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
export type Hari = (typeof HARI)[number];

export const KELUARGA = {
  nama: 'Keluarga Rahma',
  bayi: 'Alya',
  usia: '7 bulan',
  ukuran: 'M' as Ukuran,
  jadwalAwal: ['Senin', 'Kamis'] as Hari[],
  jamAntar: '07.00–09.00',
  popokKotorAwal: 6,
  terpakaiMingguIni: 14,
  popokBulanIniAwal: 98,
  kapasitasEmber: 20,
};

export type Ukuran = 'S' | 'M' | 'L';
export const UKURAN: { id: Ukuran; berat: string }[] = [
  { id: 'S', berat: '3–6 kg' },
  { id: 'M', berat: '6–10 kg' },
  { id: 'L', berat: '10–15 kg' },
];

export const TAGIHAN = [
  { minggu: 'Minggu ke-4 Des 2026', tanggal: '21 Des', status: 'Menunggu' as const },
  { minggu: 'Minggu ke-3 Des 2026', tanggal: '14 Des', status: 'Lunas' as const },
  { minggu: 'Minggu ke-2 Des 2026', tanggal: '7 Des', status: 'Lunas' as const },
  { minggu: 'Minggu ke-1 Des 2026', tanggal: '30 Nov', status: 'Lunas' as const },
];

/* ---------- Daycare ---------- */
export const DAYCARE = {
  nama: 'Daycare Pelangi Ceria',
  lokasi: 'Banjarsari, Surakarta',
  jamAntar: '07.00',
  jamJemput: '15.30',
};

/** 14 hari terakhir (contoh). 0 = libur. */
export const GANTI_HARIAN: { tgl: string; hari: string; jumlah: number }[] = [
  { tgl: '7', hari: 'Sen', jumlah: 58 },
  { tgl: '8', hari: 'Sel', jumlah: 62 },
  { tgl: '9', hari: 'Rab', jumlah: 60 },
  { tgl: '10', hari: 'Kam', jumlah: 65 },
  { tgl: '11', hari: 'Jum', jumlah: 57 },
  { tgl: '12', hari: 'Sab', jumlah: 24 },
  { tgl: '13', hari: 'Min', jumlah: 0 },
  { tgl: '14', hari: 'Sen', jumlah: 63 },
  { tgl: '15', hari: 'Sel', jumlah: 66 },
  { tgl: '16', hari: 'Rab', jumlah: 61 },
  { tgl: '17', hari: 'Kam', jumlah: 68 },
  { tgl: '18', hari: 'Jum', jumlah: 59 },
  { tgl: '19', hari: 'Sab', jumlah: 22 },
  { tgl: '20', hari: 'Min', jumlah: 0 },
];

/** Total ganti 1–6 Des (sebelum jendela grafik), contoh. */
export const GANTI_AWAL_BULAN = 296;

export const ANAK: { nama: string; usia: string; ukuran: Ukuran }[] = [
  { nama: 'Bima', usia: '9 bln', ukuran: 'M' },
  { nama: 'Cinta', usia: '5 bln', ukuran: 'S' },
  { nama: 'Danu', usia: '14 bln', ukuran: 'L' },
  { nama: 'Embun', usia: '11 bln', ukuran: 'M' },
  { nama: 'Fajar', usia: '18 bln', ukuran: 'L' },
  { nama: 'Gita', usia: '6 bln', ukuran: 'S' },
  { nama: 'Hana', usia: '8 bln', ukuran: 'M' },
  { nama: 'Ilham', usia: '16 bln', ukuran: 'L' },
  { nama: 'Jihan', usia: '10 bln', ukuran: 'M' },
  { nama: 'Kirana', usia: '4 bln', ukuran: 'S' },
];

export const SYARAT_SERTIFIKAT = [
  { teks: 'Semua anak memakai popok kain LAMPIN', selesai: true },
  { teks: '30 hari berturut-turut tanpa popok sekali pakai', selesai: true },
  { teks: 'Staf ikut pelatihan cara ganti & simpan popok', selesai: true },
  { teks: 'Orang tua menerima laporan dampak bulan pertama', selesai: false },
];

/* ---------- Tim Cuci ---------- */
export const TAHAP_CUCI = ['Bilas awal', 'Cuci 60 °C', 'Jemur', 'UV-C', 'Cek QR', 'Lipat'] as const;

export interface Batch {
  id: string;
  sumber: string;
  jumlah: number;
  tahap: number; // 0..5, 6 = selesai
}

export const BATCH_AWAL: Batch[] = [
  { id: 'B-2012-01', sumber: 'Daycare Pelangi Ceria', jumlah: 64, tahap: 3 },
  { id: 'B-2012-02', sumber: 'Rute rumah Banjarsari', jumlah: 42, tahap: 1 },
  { id: 'B-2012-03', sumber: 'Daycare Tunas Mungil', jumlah: 51, tahap: 0 },
  { id: 'B-2012-04', sumber: 'Rute rumah Laweyan', jumlah: 38, tahap: 4 },
];

export const CATATAN_SUHU_AWAL = [
  { batch: 'B-2012-02', suhu: 61, jam: '08.42' },
  { batch: 'B-2012-01', suhu: 60, jam: '07.15' },
];

export const UJI_USAP = {
  berikutnya: 'Senin, 4 Januari 2027',
  lab: 'Laboratorium mitra (contoh)',
  terakhir: '7 Desember 2026',
  hasilTerakhir: 'Lolos',
};

export const POPOK_HAMPIR_BATAS = [
  { kode: 'LMP-S-00118', ukuran: 'S' as Ukuran, cuci: 146 },
  { kode: 'LMP-M-00207', ukuran: 'M' as Ukuran, cuci: 149 },
  { kode: 'LMP-M-00350', ukuran: 'M' as Ukuran, cuci: 144 },
  { kode: 'LMP-L-00061', ukuran: 'L' as Ukuran, cuci: 150 },
];

/* ---------- Lacak QR ---------- */
export type Kondisi = 'Baik' | 'Perlu dicek' | 'Perlu ganti';

export interface RiwayatPopok {
  kode: string;
  ukuran: Ukuran;
  cuci: number;
  kancing: Kondisi;
  serat: Kondisi;
  layak: 'layak' | 'segera-majun' | 'perbaikan';
  catatan: string;
  lokasi: string;
  siklus: { tahap: string; waktu: string; ket: string }[];
}

export const POPOK_QR: RiwayatPopok[] = [
  {
    kode: 'LMP-M-00421',
    ukuran: 'M',
    cuci: 87,
    kancing: 'Baik',
    serat: 'Baik',
    layak: 'layak',
    catatan: 'Kondisi prima, siap diantar lagi.',
    lokasi: 'Keluarga Rahma',
    siklus: [
      { tahap: 'Diantar', waktu: 'Sen, 14 Des · 07.40', ket: 'Ke Keluarga Rahma' },
      { tahap: 'Dipakai', waktu: 'Sen, 14 Des', ket: 'Di rumah' },
      { tahap: 'Dijemput', waktu: 'Kam, 17 Des · 08.10', ket: 'Masuk ember tertutup' },
      { tahap: 'Dicuci', waktu: 'Kam, 17 Des · 13.00', ket: '60 °C + UV-C' },
      { tahap: 'QC', waktu: 'Jum, 18 Des · 09.20', ket: 'Kancing & serat oke' },
    ],
  },
  {
    kode: 'LMP-S-00118',
    ukuran: 'S',
    cuci: 146,
    kancing: 'Baik',
    serat: 'Perlu dicek',
    layak: 'segera-majun',
    catatan: 'Sebentar lagi mencapai batas cuci. Setelah itu dipotong jadi kain majun.',
    lokasi: 'Daycare Pelangi Ceria',
    siklus: [
      { tahap: 'Diantar', waktu: 'Sel, 15 Des · 07.00', ket: 'Ke Daycare Pelangi Ceria' },
      { tahap: 'Dipakai', waktu: 'Sel, 15 Des', ket: 'Di daycare' },
      { tahap: 'Dijemput', waktu: 'Sel, 15 Des · 15.30', ket: 'Jemput harian' },
      { tahap: 'Dicuci', waktu: 'Rab, 16 Des · 08.00', ket: '60 °C + UV-C' },
      { tahap: 'QC', waktu: 'Rab, 16 Des · 14.10', ket: 'Serat mulai menipis' },
    ],
  },
  {
    kode: 'LMP-L-00733',
    ukuran: 'L',
    cuci: 34,
    kancing: 'Perlu ganti',
    serat: 'Baik',
    layak: 'perbaikan',
    catatan: 'Satu kancing longgar. Sedang diganti, belum diantar dulu.',
    lokasi: 'Ruang jahit LAMPIN',
    siklus: [
      { tahap: 'Diantar', waktu: 'Rab, 16 Des · 07.20', ket: 'Ke Daycare Tunas Mungil' },
      { tahap: 'Dipakai', waktu: 'Rab, 16 Des', ket: 'Di daycare' },
      { tahap: 'Dijemput', waktu: 'Rab, 16 Des · 15.45', ket: 'Jemput harian' },
      { tahap: 'Dicuci', waktu: 'Kam, 17 Des · 08.30', ket: '60 °C + UV-C' },
      { tahap: 'QC', waktu: 'Kam, 17 Des · 15.00', ket: 'Kancing longgar → perbaikan' },
    ],
  },
];

export function formatKg(n: number): string {
  return n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
