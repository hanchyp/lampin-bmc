# Web LAMPIN

Halaman cerita 3D interaktif (`/`) dan pratinjau aplikasi (`/app`) untuk layanan langganan popok kain higienis **LAMPIN** di Kota Surakarta. Dibangun dengan **Next.js (App Router) + TypeScript + Tailwind CSS + Three.js + GSAP**, siap deploy ke **Vercel**.

## Menjalankan Lokal
```bash
npm install
npm run dev      # buka http://localhost:3000
npm run build    # verifikasi build produksi untuk Vercel
```

## Struktur Utama
- `DESIGN.md`: pedoman desain v3 "Hangat & ramah" (warna, huruf Fredoka, motif jahitan & gelombang)
- `src/components/ui/index.tsx`: komponen dasar bersama (Button, Section, Card, WaveDivider, dll.)
- `src/app/page.tsx`: halaman utama — Hero, pita berjalan, Cerita 3D (#cerita), Untuk siapa, Harga & kalkulator, Dampak 3 tahun, FAQ, Daftar
- `src/app/app/**` + `src/components/app/**`: prototipe aplikasi interaktif (`/app/keluarga`, `/app/daycare`, `/app/cuci`, `/app/lacak`) dengan data contoh
- `src/components/story/`: isi tiap babak cerita dan gambar pengganti bila 3D tidak bisa tampil
- `src/lib/lampin-data.ts`: data cerita, angka dampak, nomor WhatsApp (`WA_NUMBER`)
- `src/lib/three/`: panggung 3D Three.js
- `public/models/`, `public/img/`: model 3D dan aset merek
