import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/lampin-data';
import { Button, Container, Sprout } from '@/components/ui';

const LINKS = [
  { href: '/#cerita', label: 'Cara kerja' },
  { href: '/#untuk-siapa', label: 'Untuk siapa' },
  { href: '/#harga', label: 'Harga' },
  { href: '/#dampak', label: 'Dampak' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/app', label: 'Aplikasi' },
];

export function CtaFooter() {
  return (
    <>
      <section id="daftar" className="bg-cream pb-20 md:pb-28" aria-label="Mulai berlangganan LAMPIN">
        <Container>
          <div className="relative overflow-hidden rounded-[2rem] border-[3px] border-forest-deep bg-sun px-6 py-12 shadow-[0_8px_0_0_#123A2C] sm:px-10 sm:py-16 lg:px-16 lg:py-20">
            <Sprout className="pointer-events-none absolute -left-6 -top-6 h-32 w-32 text-forest-deep/10" />
            <div className="relative grid items-center gap-10 md:grid-cols-[1.4fr_0.6fr]">
              <div>
                <h2 className="text-[2.5rem] font-semibold leading-[1.02] text-forest-deep sm:text-6xl lg:text-7xl">
                  Siap ganti ke popok yang dipakai lagi?
                </h2>
                <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-forest-deep/90">
                  Kirim pesan ke admin. Kami bantu memilih paket dan ukuran yang pas, lalu menjadwalkan pengantaran pertama.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button href={getWhatsAppUrl('Halo LAMPIN, saya mau daftar langganan popok kain.')}>
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    Daftar lewat WhatsApp
                  </Button>
                  <Button href="/app" variant="outline">
                    Coba prototipe aplikasi
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </div>

                <p className="mt-6 inline-flex items-start gap-2 rounded-2xl bg-paper/70 px-4 py-3 text-sm font-semibold text-forest-deep">
                  <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  Mengelola daycare di Surakarta? Coba gratis 2 minggu, lengkap dengan laporan dampaknya.
                </p>
              </div>

              <div className="flex justify-center md:justify-end">
                <Image
                  src="/img/stiker-si-pin.png"
                  alt="Stiker Si Pin bertuliskan: aku dipakai lagi!"
                  width={2047}
                  height={1767}
                  className="h-auto w-56 rotate-6 drop-shadow-xl sm:w-64 lg:w-80"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <footer className="bg-forest-deep pb-10 pt-16 text-cream md:pt-20">
        <Container>
          <div className="grid gap-12 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
            <div className="max-w-md">
              <Image
                src="/img/logo-lampin-putih.png"
                alt="LAMPIN"
                width={1643}
                height={897}
                sizes="150px"
                className="-ml-3 h-16 w-auto sm:h-20"
              />
              <p className="mt-4 leading-relaxed text-cream/85">
                Langganan popok kain higienis untuk daycare dan keluarga. Dibuat oleh tim mahasiswa Universitas Sebelas Maret (UNS) untuk InnoBiz Challenge 2027.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-cream/75">
                Angka di situs ini adalah proyeksi tim dan perlu dibuktikan saat uji coba lapangan.
              </p>
            </div>

            <nav aria-label="Tautan bawah">
              <p className="font-display text-lg font-semibold text-sun">Jelajahi</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-1">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-11 items-center font-semibold text-cream/90 underline-offset-4 hover:text-cream hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="font-display text-lg font-semibold text-sun">Wilayah layanan</p>
              <p className="mt-4 flex items-start gap-2 text-cream/90">
                <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                Kota Surakarta (Solo), Jawa Tengah
              </p>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-cream/90 underline-offset-4 hover:text-cream hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat admin via WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t-2 border-dashed border-cream/15 pt-6 text-sm text-cream/75 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2027 LAMPIN. Semua hak dilindungi.</p>
            <p className="inline-flex items-center gap-1.5">
              <Sprout className="h-4 w-4 text-sprout" />
              Popok kain, dipakai lagi dan lagi.
            </p>
          </div>
        </Container>
      </footer>
    </>
  );
}
