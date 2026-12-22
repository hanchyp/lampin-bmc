import Image from 'next/image';
import { HeroModel } from './HeroModel';
import { ArrowDown, MapPin, MessageCircle, QrCode, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Button, Container, Sprout, WaveDivider } from '@/components/ui';
import { getWhatsAppUrl } from '@/lib/lampin-data';

const TRUST = [
  { icon: Truck, label: 'Antar-jemput se-Surakarta' },
  { icon: Sparkles, label: 'Cuci 60 °C + UV-C' },
  { icon: ShieldCheck, label: 'Uji usap lab berkala' },
  { icon: QrCode, label: 'Label QR tiap popok' },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream pb-24 pt-10 md:pb-32 md:pt-14" aria-labelledby="hero-judul">
      {/* titik-titik dekoratif lembut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(18,58,44,0.18)_1.2px,transparent_1.2px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />

      <Container className="relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
          {/* Teks */}
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-forest-deep bg-paper py-1 pl-1.5 pr-4 text-sm font-bold text-forest-deep">
              <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-xs">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Baru
              </span>
              Langganan popok kain di Kota Surakarta
            </p>

            <h1
              id="hero-judul"
              className="mt-6 text-[2.75rem] font-semibold leading-[1.02] text-forest-deep sm:text-6xl lg:text-[4.6rem]"
            >
              Popok kain bersih, <span className="wavy whitespace-nowrap">tanpa repot</span> mencuci.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl">
              Kami <strong className="font-bold text-forest-deep">antar popok bersih</strong>, jemput yang kotor,
              lalu mencucinya secara higienis. Kamu tinggal pakai. Mulai{' '}
              <strong className="whitespace-nowrap font-bold text-forest-deep">Rp2.000 per ganti</strong> untuk
              daycare dan keluarga di Kota Surakarta.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href={getWhatsAppUrl('Halo LAMPIN, saya mau daftar langganan popok kain.')} variant="sun">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Daftar lewat WhatsApp
              </Button>
              <Button href="#cerita" variant="outline">
                Lihat cara kerjanya
                <ArrowDown className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-forest">
              <Sprout className="h-4 w-4 text-sprout" />
              Daycare bisa coba gratis 2 minggu dulu.
            </p>
          </div>

          {/* Visual berlapis */}
          <div className="relative mx-auto aspect-square w-full max-w-[540px]">
            {/* blob mint */}
            <div className="absolute inset-[6%] rounded-[46%_54%_42%_58%/55%_45%_55%_45%] border-2 border-forest-deep bg-mint-soft" />
            {/* cincin jahitan */}
            <div className="absolute inset-[11%] rounded-[46%_54%_42%_58%/55%_45%_55%_45%] border-2 border-dashed border-forest-deep/35" />
            {/* lingkaran blush kecil */}
            <div className="absolute bottom-[8%] left-[4%] h-[14%] w-[14%] rounded-full border-2 border-forest-deep bg-blush" />

            {/* model 3D popok (bisa diseret untuk diputar) */}
            <div className="absolute bottom-[22%] left-1/2 h-[9%] w-[48%] -translate-x-1/2 rounded-[50%] bg-forest-deep/25 blur-xl" />
            <HeroModel className="absolute inset-[2%] z-[1]" />

            {/* lingkaran matahari */}
            <div className="pointer-events-none absolute z-[2] right-[2%] top-[4%] flex h-[30%] w-[30%] rotate-[8deg] items-center justify-center rounded-full border-2 border-forest-deep bg-sun text-center shadow-[var(--shadow-pop)] font-display font-semibold leading-tight text-forest-deep">
              <span className="text-[0.7rem] sm:text-sm">
                mulai
                <span className="block text-lg sm:text-2xl">Rp2.000</span>
                per ganti
              </span>
            </div>

            {/* Si Pin mengintip */}
            <div className="animate-float pointer-events-none absolute z-[2] -bottom-[2%] right-[-2%] w-[26%] [--r:-6deg]">
              <Image
                src="/img/maskot-si-pin.png"
                alt=""
                width={1532}
                height={1784}
                sizes="(min-width: 1024px) 180px, 30vw"
                className="h-auto w-full drop-shadow-[0_10px_14px_rgba(18,58,44,0.3)]"
              />
            </div>

            {/* stiker */}
            <span className="pointer-events-none absolute z-[2] left-[-2%] top-[18%] -rotate-6 rounded-2xl border-2 border-forest-deep bg-paper px-3 py-2 font-display text-sm font-semibold text-forest-deep shadow-[var(--shadow-pop)] sm:text-base">
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-sprout align-middle" />
              Cuci 60 °C + UV-C
            </span>
            <span className="pointer-events-none absolute z-[2] bottom-[22%] left-[0%] rotate-[5deg] rounded-2xl border-2 border-forest-deep bg-sun-soft px-3 py-2 font-display text-sm font-semibold text-forest-deep shadow-[var(--shadow-pop)] sm:text-base">
              ~150× dipakai ulang
            </span>
          </div>
        </div>

        {/* Baris kepercayaan */}
        <ul className="mt-14 grid grid-cols-2 gap-3 md:mt-16 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 rounded-2xl border-2 border-forest-deep/10 bg-paper px-4 py-3.5 text-sm font-semibold text-forest-deep sm:text-[0.95rem]"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint-soft text-forest">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </Container>

      <WaveDivider fill="var(--color-forest-deep)" />
    </section>
  );
}
