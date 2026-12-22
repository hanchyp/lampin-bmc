export const WA_NUMBER = '';

export function getWhatsAppUrl(
  message = 'Halo LAMPIN, saya mau tanya soal langganan popok kain.'
): string {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export type SceneId =
  | 'pile'
  | 'heap'
  | 'why'
  | 'popok'
  | 'j-pesan'
  | 'j-antar'
  | 'j-pakai'
  | 'j-jemput'
  | 'j-cuci'
  | 'j-qc'
  | 'j-laporan'
  | 'majun';

export interface StoryStep {
  id: SceneId;
  chapter: 'Masalah' | 'Kenapa masih dipakai' | 'Solusi' | 'Siklus 7 langkah' | 'Akhir pakai';
  stepIndex?: number;
  title: string;
  /** Warna latar panggung (hex dari palet: cream, blush-soft, mint-soft, sky-soft, sun-soft). */
  tint: string;
  stageLabel: string;
  body?: string;
  source?: string;
}

export const STORY_STEPS: StoryStep[] = [
  {
    id: 'pile',
    chapter: 'Masalah',
    title: 'popok sekali pakai untuk satu bayi, selama 2,5 tahun',
    tint: '#F7F1E6',
    stageLabel: 'Simulasi 4.000 popok sekali pakai',
    body: 'Tiap popok hanya dipakai beberapa jam, lalu dibuang.',
  },
  {
    id: 'heap',
    chapter: 'Masalah',
    title: 'Popok bekas tidak bisa didaur ulang, lalu menumpuk di TPA dan sungai',
    tint: '#FBE4E0',
    stageLabel: 'Timbunan sampah popok di TPA',
    source: 'Sumber: Bank Dunia (2018), BRIN (2025), Katadata (2026)',
  },
  {
    id: 'why',
    chapter: 'Kenapa masih dipakai',
    title: 'Orang tua tidak menolak popok kain. Mereka menolak repotnya.',
    tint: '#F7F1E6',
    stageLabel: 'Dilema popok sekali pakai vs cuci sendiri',
  },
  {
    id: 'popok',
    chapter: 'Solusi',
    title: 'LAMPIN: popok kain modern yang kami cucikan untukmu',
    tint: '#E3F0E3',
    stageLabel: 'Model 3D popok kain modern LAMPIN',
  },
  {
    id: 'j-pesan',
    chapter: 'Siklus 7 langkah',
    stepIndex: 1,
    title: 'Pesan paket sesuai kebutuhan',
    tint: '#E3F0E3',
    stageLabel: 'Langkah 1 — Pemesanan via WhatsApp atau web',
    body: 'Daftar lewat WhatsApp atau web. Pilih paket Daycare atau Rumah, lalu pilih ukuran. Kalau masih bingung soal ukuran, admin kami bantu hitungkan.',
  },
  {
    id: 'j-antar',
    chapter: 'Siklus 7 langkah',
    stepIndex: 2,
    title: 'Diantar bersih dalam kemasan kain',
    tint: '#E3F0E3',
    stageLabel: 'Langkah 2 — Kemasan kain tertutup & ember',
    body: 'Popok bersih datang rapi dalam kemasan kain tertutup, lengkap dengan ember atau tas tahan basah untuk menyimpan popok kotor.',
  },
  {
    id: 'j-pakai',
    chapter: 'Siklus 7 langkah',
    stepIndex: 3,
    title: 'Pakai seperti biasa, tanpa bilas',
    tint: '#E3F0E3',
    stageLabel: 'Langkah 3 — Pemakaian harian di rumah/daycare',
    body: 'Pakai seperti biasa. Setelah dipakai, buang kotoran padat ke kloset lalu masukkan popok ke ember tertutup. Tidak perlu dibilas atau dikucek.',
  },
  {
    id: 'j-jemput',
    chapter: 'Siklus 7 langkah',
    stepIndex: 4,
    title: 'Dijemput kurir, langsung tukar bersih',
    tint: '#E3F0E3',
    stageLabel: 'Langkah 4 — Penjemputan ember popok kotor',
    body: 'Kurir kami menjemput ember berisi popok kotor dan langsung menukarnya dengan pasokan bersih. Daycare dijemput setiap hari; rumah 2 kali seminggu.',
  },
  {
    id: 'j-cuci',
    chapter: 'Siklus 7 langkah',
    stepIndex: 5,
    title: 'Cuci higienis berstandar lab',
    tint: '#E2EEF0',
    stageLabel: 'Langkah 5 — Mesin cuci 60 °C & sterilisasi UV-C',
    source: 'Hasil cucian diuji usap (swab) di laboratorium secara berkala.',
  },
  {
    id: 'j-qc',
    chapter: 'Siklus 7 langkah',
    stepIndex: 6,
    title: 'Cek kondisi & catat lewat label QR',
    tint: '#E2EEF0',
    stageLabel: 'Langkah 6 — Pemindaian QR & kontrol kualitas',
    body: 'QR di setiap popok dipindai. Hitungan cucinya bertambah satu dan kondisi kancing serta seratnya diperiksa sebelum dilipat kembali.',
  },
  {
    id: 'j-laporan',
    chapter: 'Siklus 7 langkah',
    stepIndex: 7,
    title: 'Terima laporan dampak bulanan',
    tint: '#E3F0E3',
    stageLabel: 'Langkah 7 — Laporan dampak keluarga & daycare',
    body: 'Setiap bulan kamu menerima ringkasan: berapa popok sekali pakai yang tergantikan dan berapa kilogram sampah yang dicegah masuk ke TPA.',
  },
  {
    id: 'majun',
    chapter: 'Akhir pakai',
    title: 'Setelah ~150 kali cuci, popok berubah jadi kain majun',
    tint: '#FCEFD2',
    stageLabel: 'Daur ulang akhir pakai menjadi kain lap UMKM',
    body: 'Popok yang sudah aus atau rusak kami potong menjadi kain lap (majun) untuk bengkel dan UMKM lokal. Tidak ada popok LAMPIN yang berakhir di TPA.',
  },
];

export const HEAP_FACTS = [
  {
    value: '21%',
    desc: 'sampah di laut Indonesia berupa popok, lebih banyak dari kantong plastik',
  },
  {
    value: '3.488 ton',
    desc: 'sampah popok sekali pakai dihasilkan di Indonesia setiap hari',
  },
  {
    value: '2007',
    desc: 'TPA Putri Cempo Solo mulai kelebihan muatan, lalu terbakar pada September 2026',
  },
];

export const PARENT_REASONS = [
  {
    title: 'Capek mencuci',
    desc: 'Apalagi ketika kedua orang tua bekerja dan waktu istirahat terbatas.',
  },
  {
    title: 'Mahal di awal',
    desc: 'Membeli 16 sampai 30 popok kain sekaligus terasa berat di kantong.',
  },
  {
    title: 'Ragu soal kebersihan',
    desc: 'Laundry biasa menolak popok yang terkena kotoran bayi.',
  },
];

export const POPOK_PARTS = [
  {
    title: 'Lapisan luar anti-bocor',
    desc: 'Kancing snap dapat diatur mengikuti pertumbuhan usia bayi.',
  },
  {
    title: 'Bantalan penyerap dari kain',
    desc: 'Tanpa gel kimia super-absorben yang menempel langsung di kulit sensitif.',
  },
  {
    title: 'Label QR terintegrasi',
    desc: 'Setiap siklus cuci dan pengecekan kualitas tercatat rapi per lembar.',
  },
];

export const WASH_STEPS = [
  'Bilas awal untuk memisahkan sisa kotoran',
  'Cuci 60 °C tanpa fosfat dan tanpa pewangi',
  'Jemur alami di bawah sinar matahari',
  'Sterilisasi akhir dengan lampu UV-C',
];

export const IMPACT_STATS = [
  { value: '1.068.840', label: 'popok sekali pakai tergantikan' },
  { value: '160 ton', label: 'sampah popok tidak masuk TPA atau sungai' },
  { value: '29,2 ton', label: 'emisi CO₂e yang dihindari' },
  { value: '10 orang', label: 'tenaga kerja lokal di tahun ke-3' },
];

export const IMPACT_YEARS = [
  { year: 'Tahun 1', daycare: 12, keluarga: 65, popok: 134280, sampahTon: 20.1 },
  { year: 'Tahun 2', daycare: 16, keluarga: 110, popok: 336864, sampahTon: 50.5 },
  { year: 'Tahun 3', daycare: 24, keluarga: 220, popok: 597696, sampahTon: 89.7 },
];

export const SDGS = ['SDG 6', 'SDG 8', 'SDG 11', 'SDG 12', 'SDG 14'];
