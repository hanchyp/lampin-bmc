# Pedoman desain LAMPIN (v3 — "Hangat & ramah")

Web untuk LAMPIN: langganan popok kain higienis untuk daycare & keluarga di Kota Surakarta
(lomba InnoBiz Challenge 2027, tim mahasiswa UNS). Semua teks **Bahasa Indonesia sehari-hari**,
tanpa istilah asing/teknis yang tidak perlu (pengguna awam). Angka resmi ada di `src/lib/lampin-data.ts`
(harga Rp2.000/ganti daycare, Rp80.500/minggu = 35 ganti untuk rumah, deposit kit Rp150.000,
uji coba gratis 2 minggu untuk daycare, ~150× cuci per popok, cuci 60 °C + UV-C, dll). Jangan mengarang angka baru
yang tampak seperti fakta; kalau perlu contoh data (mis. di prototipe aplikasi), beri label "contoh".

## Arah visual
Referensi: merek popok/bayi modern (Coterie, Kudos, Esembly, Lalo) dipadu identitas LAMPIN:
wordmark bulat Fredoka, tunas dua daun, garis bawah bergelombang kuning, jahitan putus-putus, maskot **Si Pin**.
Kesan: hangat, santai, percaya diri, rapi. BUKAN template SaaS generik, BUKAN serif editorial, BUKAN font mono.

- Huruf: judul & angka → `font-display` (Fredoka, weight 500–600). Badan → `font-sans` (Plus Jakarta Sans).
- Warna (kelas Tailwind): `forest`, `forest-deep`, `leaf`, `mint`, `sprout`, `mint-soft`, `cream`, `cream-deep`,
  `paper`, `sun`, `sun-soft`, `blush`, `blush-soft`, `sky-soft`, `ink`, `ink-soft`, `line`.
  Latar halaman `cream`. Blok warna besar bergantian (mint-soft, sun-soft, blush-soft, forest-deep) untuk ritme.
- Bentuk: sudut besar (rounded-[1.75rem] / rounded-full), garis tepi 2px `border-forest-deep/10` atau tegas `border-forest-deep`
  untuk elemen yang ingin "pop". Tombol utama punya bayangan padat (`.btn-pop`).
- Motif: `.wavy` (garis bergelombang kuning di bawah kata kunci judul), `.stitch` (jahitan putus-putus di dalam kartu),
  `<WaveDivider>` antar section, `<Sprout>` ikon tunas, stiker miring (rotate 3–6°) dengan Si Pin.
- Susunan: grid "bento" (kartu beda ukuran), whitespace lega, satu ide per kartu, angka besar.
- Gambar tersedia di `public/img/`: `logo-lampin.png`, `logo-lampin-putih.png` (rasio 1643×897, ada ruang kosong di sekitar),
  `maskot-si-pin.png` (1532×1784), `stiker-si-pin.png` (2047×1767, tulisan "aku dipakai lagi!"),
  `stiker-lencana.png` (1842×1842), `render-popok-v2.png` (1400², render 3D popok hijau), `render-realistis-miring.png` (1600², mesin cuci).
  Ikon: `lucide-react`.
- Aksesibilitas: kontras cukup (jangan teks pudar <70% opacity untuk isi), `aria-*` benar, target sentuh ≥44px,
  hormati `prefers-reduced-motion`, responsif mulai 360px.

## Komponen bersama — `src/components/ui/index.tsx` (WAJIB dipakai, jangan diubah)
`Container`, `Section` (prop `tone`: cream|paper|mint|sun|blush|sky|forest), `Eyebrow`, `SectionHeading`
(eyebrow, title, lead, align, dark), `Button` (href, variant primary|sun|outline|ghost-light, size md|lg),
`Card` (tone), `Chip`, `Sprout`, `WaveDivider` (fill = warna CSS section berikutnya, mis. `var(--color-mint-soft)`),
`BigNumber`, `formatRp`, `cn`. WhatsApp: `getWhatsAppUrl(pesan)` dari `@/lib/lampin-data`.

## Urutan halaman utama (`src/app/page.tsx`, disusun oleh koordinator)
1. `Navbar` 2. `Hero` 3. `Marquee` 4. `StorySection` (#cerita, scrollytelling 3D) 5. `AudienceSection` (#untuk-siapa)
6. `PricingSection` (#harga) 7. `ImpactSection` (#dampak) 8. `FaqSection` (#faq) 9. `CtaFooter` (#daftar + footer)
Halaman `/app` = prototipe aplikasi interaktif.

## Aturan kerja agen
- Hanya ubah/buat file milikmu. Data tambahan taruh di file milikmu sendiri (jangan ubah `lampin-data.ts`
  kecuali disebut milikmu).
- Jangan jalankan `next dev` / `next build` (koordinator yang melakukan). Boleh cek tipe:
  `npx tsc --noEmit -p .` lalu abaikan error di file yang bukan milikmu.
- Export bernama (named export) sesuai nama komponen, kecuali `StageCanvas` (default export) dan halaman Next.
