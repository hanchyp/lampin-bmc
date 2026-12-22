'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Plus } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/lampin-data';
import { Button, Container, Section, SectionHeading, cn } from '@/components/ui';

const FAQS = [
  {
    q: 'Apakah popoknya benar-benar bersih?',
    a: 'Ya. Setiap popok dibilas dulu, dicuci 60 °C tanpa fosfat dan tanpa pewangi, dijemur, lalu disterilkan dengan lampu UV-C. Hasil cucian kami uji usap (swab) di laboratorium secara berkala.',
  },
  {
    q: 'Popok kotor perlu dibilas dulu sebelum dijemput?',
    a: 'Tidak perlu. Cukup buang kotoran padat ke kloset, lalu masukkan popok ke ember atau tas tertutup yang kami berikan. Sisanya urusan kami.',
  },
  {
    q: 'Berapa sering popok dijemput?',
    a: 'Untuk daycare setiap hari, untuk rumah 2 kali seminggu. Kurir menjemput popok kotor sekaligus menukarnya dengan popok bersih.',
  },
  {
    q: 'Bagaimana kalau popok bocor atau rusak?',
    a: 'Kabari admin lewat WhatsApp. Popok diganti dengan yang lain di penjemputan berikutnya. Setiap popok juga dicek kancing dan seratnya setiap kali selesai dicuci.',
  },
  {
    q: 'Bayi saya cepat besar. Kalau ukurannya berubah?',
    a: 'Kancingnya bisa diatur mengikuti pertumbuhan bayi. Kalau sudah perlu ukuran lain, bilang ke admin, nanti ukurannya ditukar saat penjemputan.',
  },
  {
    q: 'Bisa berhenti kapan saja? Depositnya kembali?',
    a: 'Bisa berhenti kapan saja. Deposit kit Rp150.000 dikembalikan penuh setelah kit popok dan ember dikembalikan.',
  },
  {
    q: 'Wilayah mana saja yang dilayani?',
    a: 'Saat ini kami fokus melayani Kota Surakarta (Solo). Kalau kamu di luar wilayah itu, tetap kabari kami supaya bisa jadi bahan perluasan layanan.',
  },
  {
    q: 'Saya pengelola daycare. Bisa coba dulu?',
    a: 'Bisa. Ada uji coba gratis selama 2 minggu, lengkap dengan laporan berapa popok sekali pakai yang tergantikan di daycare-mu.',
  },
  {
    q: 'Popoknya dipakai berapa lama?',
    a: 'Sekitar 150 kali cuci. Setelah itu popok dipotong menjadi kain lap (majun) untuk bengkel dan UMKM lokal, jadi tidak berakhir di TPA.',
  },
];

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className={cn('rounded-[1.5rem] border-2 transition-colors', open ? 'border-forest-deep bg-paper' : 'border-forest-deep/10 bg-paper')}>
      <h3 className="font-sans text-base">
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-[1.5rem] px-5 py-4 text-left font-display text-lg font-semibold text-forest-deep sm:px-6"
        >
          <span>{q}</span>
          <span
            className={cn(
              'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-forest-deep transition-transform duration-300',
              open ? 'rotate-45 bg-sun' : 'bg-mint-soft'
            )}
            aria-hidden="true"
          >
            <Plus className="h-4 w-4" strokeWidth={3} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        hidden={!open}
      >
        <p className="px-5 pb-5 leading-relaxed text-ink-soft sm:px-6">{a}</p>
      </div>
    </li>
  );
}

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <Section id="faq" tone="cream" aria-label="Pertanyaan yang sering ditanyakan">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="FAQ"
              title={
                <>
                  Yang sering <span className="wavy">ditanyakan</span>
                </>
              }
              lead="Jawaban singkat untuk hal-hal yang biasanya bikin orang tua dan pengelola daycare ragu."
            />

            <div className="relative mt-10 overflow-hidden rounded-[1.75rem] border-[3px] border-forest-deep bg-mint-soft p-7 sm:p-8">
              <Image
                src="/img/maskot-si-pin.png"
                alt=""
                width={1532}
                height={1784}
                className="pointer-events-none absolute -bottom-4 -right-3 h-auto w-28 rotate-[-6deg] select-none sm:w-32"
              />
              <div className="relative max-w-[15rem] sm:max-w-xs">
                <p className="font-display text-2xl font-semibold leading-tight text-forest-deep">
                  Masih ada pertanyaan?
                </p>
                <p className="mt-2 text-ink-soft">Tanya admin kami. Si Pin dan tim siap bantu memilih paket dan ukuran.</p>
                <Button
                  href={getWhatsAppUrl('Halo LAMPIN, saya punya pertanyaan soal langganan popok kain.')}
                  size="md"
                  className="mt-5"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Tanya admin
                </Button>
              </div>
            </div>
          </div>

          <ul className="space-y-3">
            {FAQS.map((f, i) => (
              <FaqItem
                key={f.q}
                q={f.q}
                a={f.a}
                open={openIdx === i}
                onToggle={() => setOpenIdx(openIdx === i ? null : i)}
              />
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
