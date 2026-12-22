'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { Check, MessageCircle, Ruler, ShieldCheck } from 'lucide-react';
import { getWhatsAppUrl } from '@/lib/lampin-data';
import { Button, Container, Section, SectionHeading, BigNumber, Chip, cn, formatRp } from '@/components/ui';

const HARGA_RUMAH = 2300; // Rp per ganti (Rp80.500 / 35 ganti)
const KG_PER_POPOK = 0.15;

const PLANS = [
  {
    id: 'daycare',
    name: 'LAMPIN Daycare',
    who: 'Untuk pengelola daycare & TPA anak',
    price: 'Rp2.000',
    unit: '/ ganti popok',
    note: 'Ditagih bulanan sesuai jumlah ganti popok yang benar-benar dipakai.',
    features: [
      'Antar-jemput bersih & kotor setiap hari',
      'Laporan dampak lingkungan bulanan',
      'Sertifikat “Daycare Bebas Pospak”',
      'Uji coba gratis selama 2 minggu',
    ],
    cta: 'Jadwalkan uji coba gratis',
    message:
      'Halo LAMPIN, saya pengelola daycare dan ingin mencoba gratis 2 minggu paket LAMPIN Daycare.',
    featured: false,
  },
  {
    id: 'rumah',
    name: 'LAMPIN Rumah',
    who: 'Untuk keluarga dengan bayi di rumah',
    price: 'Rp80.500',
    unit: '/ minggu',
    note: 'Termasuk 35 kali ganti popok, setara ± Rp2.300 per ganti.',
    features: [
      'Antar-jemput rutin 2 kali seminggu',
      'Ember / tas tahan basah untuk popok kotor',
      'Dibantu memilih ukuran yang pas',
      'Laporan dampak bulanan untuk keluarga',
    ],
    cta: 'Mulai paket Rumah',
    message: 'Halo LAMPIN, saya tertarik berlangganan paket LAMPIN Rumah untuk bayi saya.',
    featured: true,
  },
] as const;

const SIZES = [
  { size: 'S', weight: '3–6 kg', age: '± 0–3 bulan' },
  { size: 'M', weight: '6–10 kg', age: '± 3–12 bulan' },
  { size: 'L', weight: '10–15 kg', age: '± 1–2,5 tahun' },
];

const PRICE_OPTIONS = [
  { value: 3500, label: 'Premium', hint: '± Rp3.500 / lembar' },
  { value: 2800, label: 'Menengah', hint: '± Rp2.800 / lembar' },
];

function PlanCard({ plan }: { plan: (typeof PLANS)[number] }) {
  return (
    <article
      className={cn(
        'relative flex flex-col rounded-[1.75rem] p-7 sm:p-9',
        plan.featured
          ? 'border-[3px] border-forest-deep bg-paper shadow-[0_8px_0_0_#123A2C]'
          : 'border-2 border-forest-deep/10 bg-paper'
      )}
    >
      {plan.featured && (
        <>
          <span className="absolute -top-4 left-7 inline-flex items-center rounded-full border-2 border-forest-deep bg-sun px-4 py-1 text-xs font-bold text-forest-deep sm:text-sm">
            Paling populer untuk keluarga
          </span>
          <Image
            src="/img/maskot-si-pin.png"
            alt=""
            width={1532}
            height={1784}
            className="pointer-events-none absolute -right-3 -top-10 h-auto w-20 rotate-6 select-none sm:-right-5 sm:w-24"
          />
        </>
      )}

      <p className="text-sm font-bold text-forest">{plan.who}</p>
      <h3 className="mt-1 text-2xl font-semibold text-forest-deep sm:text-3xl">{plan.name}</h3>

      <p className="mt-5 flex flex-wrap items-baseline gap-x-2">
        <BigNumber className="text-5xl text-forest-deep sm:text-6xl">{plan.price}</BigNumber>
        <span className="text-base font-semibold text-ink-soft">{plan.unit}</span>
      </p>
      <p className="mt-2 text-sm text-ink-soft sm:text-base">{plan.note}</p>

      <ul className="mt-7 space-y-3.5 border-t-2 border-dashed border-forest-deep/15 pt-7">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-[0.95rem] text-ink sm:text-base">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint-soft ring-2 ring-mint">
              <Check className="h-3.5 w-3.5 text-forest" strokeWidth={3} aria-hidden="true" />
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-8">
        <Button
          href={getWhatsAppUrl(plan.message)}
          variant={plan.featured ? 'primary' : 'outline'}
          className="w-full"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {plan.cta}
        </Button>
      </div>
    </article>
  );
}

function SavingsCalculator() {
  const [perDay, setPerDay] = useState(5);
  const [pospakPrice, setPospakPrice] = useState(3500);
  const sliderId = useId();
  const groupLabelId = useId();

  const perYearCount = perDay * 365;
  const pospakAnnual = perYearCount * pospakPrice;
  const lampinAnnual = perYearCount * HARGA_RUMAH;
  const savingAnnual = pospakAnnual - lampinAnnual;
  const wasteKg = Math.round(perYearCount * KG_PER_POPOK);
  const lampinBarPct = Math.round((lampinAnnual / pospakAnnual) * 100);

  return (
    <div className="mt-16 overflow-hidden rounded-[1.75rem] border-[3px] border-forest-deep bg-paper lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* Panel input */}
      <form className="p-7 sm:p-10" onSubmit={(e) => e.preventDefault()} aria-label="Kalkulator hemat setahun">
        <Chip className="bg-sun-soft">Kalkulator hemat</Chip>
        <h3 className="mt-4 text-3xl font-semibold leading-tight text-forest-deep sm:text-4xl">
          Hitung hematmu dalam setahun
        </h3>
        <p className="mt-2 text-ink-soft">
          Perkiraan biaya setahun, dihitung dari pemakaian harian bayimu.
        </p>

        <div className="mt-8">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={sliderId} className="font-bold text-forest-deep">
              Ganti popok per hari
            </label>
            <output
              htmlFor={sliderId}
              className="rounded-full bg-mint-soft px-3 py-1 font-display text-lg font-semibold tabular-nums text-forest-deep"
            >
              {perDay}× / hari
            </output>
          </div>
          <input
            id={sliderId}
            type="range"
            min={3}
            max={8}
            step={1}
            value={perDay}
            onChange={(e) => setPerDay(Number(e.target.value))}
            aria-valuetext={`${perDay} kali per hari`}
            className="lampin-range mt-4 h-8 w-full"
          />
          <div className="mt-1 flex justify-between text-xs font-semibold text-ink-soft" aria-hidden="true">
            {[3, 4, 5, 6, 7, 8].map((n) => (
              <span key={n} className="w-6 text-center">
                {n}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <p id={groupLabelId} className="font-bold text-forest-deep">
            Popok sekali pakai yang biasa dibeli
          </p>
          <div role="radiogroup" aria-labelledby={groupLabelId} className="mt-3 grid grid-cols-2 gap-2 rounded-[1.25rem] bg-cream p-1.5">
            {PRICE_OPTIONS.map((opt) => {
              const active = pospakPrice === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPospakPrice(opt.value)}
                  className={cn(
                    'min-h-14 cursor-pointer rounded-2xl border-2 px-3 py-2 text-left transition-colors',
                    active
                      ? 'border-forest-deep bg-paper shadow-[0_3px_0_0_#123A2C]'
                      : 'border-transparent hover:bg-paper/60'
                  )}
                >
                  <span className="block font-display text-base font-semibold text-forest-deep">{opt.label}</span>
                  <span className="block text-xs font-medium text-ink-soft sm:text-sm">{opt.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* Panel hasil */}
      <div className="flex flex-col justify-center bg-forest-deep p-7 text-cream sm:p-10" aria-live="polite" aria-atomic="true">
        <p className="font-semibold text-cream/85">Perkiraan hemat setahun dengan LAMPIN Rumah</p>
        <BigNumber className="mt-2 block break-words text-5xl text-sun sm:text-6xl lg:text-[4.25rem]">
          {formatRp(savingAnnual)}
        </BigNumber>

        <div className="mt-8 space-y-4">
          <div>
            <div className="flex justify-between gap-3 text-sm font-semibold text-cream/85">
              <span>Popok sekali pakai</span>
              <span className="tabular-nums">{formatRp(pospakAnnual)}</span>
            </div>
            <div className="mt-2 h-4 w-full overflow-hidden rounded-full bg-cream/10">
              <div className="h-full w-full rounded-full bg-blush" />
            </div>
          </div>
          <div>
            <div className="flex justify-between gap-3 text-sm font-semibold text-cream">
              <span>LAMPIN Rumah</span>
              <span className="tabular-nums">{formatRp(lampinAnnual)}</span>
            </div>
            <div className="mt-2 h-4 w-full overflow-hidden rounded-full bg-cream/10">
              <div
                className="h-full rounded-full bg-sprout transition-[width] duration-500 ease-out"
                style={{ width: `${lampinBarPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-cream/10 p-4">
            <BigNumber className="text-2xl text-cream sm:text-3xl">{perYearCount.toLocaleString('id-ID')}</BigNumber>
            <p className="mt-1 text-sm text-cream/80">popok sekali pakai tidak terbuang</p>
          </div>
          <div className="rounded-2xl bg-cream/10 p-4">
            <BigNumber className="text-2xl text-cream sm:text-3xl">± {wasteKg.toLocaleString('id-ID')} kg</BigNumber>
            <p className="mt-1 text-sm text-cream/80">sampah dicegah masuk TPA</p>
          </div>
        </div>
        <p className="mt-5 text-xs leading-relaxed text-cream/75">
          Perkiraan kasar: {perDay}× sehari selama 365 hari, 1 popok bekas ± 0,15 kg. Belum termasuk deposit kit yang dikembalikan.
        </p>
      </div>
    </div>
  );
}

export function PricingSection() {
  return (
    <Section id="harga" tone="cream" aria-label="Paket langganan dan kalkulator hemat">
      <Container>
        <SectionHeading
          eyebrow="Harga"
          title={
            <>
              Lebih <span className="wavy">hemat</span> dari popok sekali pakai
            </>
          }
          lead="Popok sekali pakai premium sekitar Rp3.500 per lembar. Kedua paket LAMPIN lebih murah, dan sudah termasuk antar-jemput serta cuci higienis."
        />

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:gap-10">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* Deposit + panduan ukuran */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex items-start gap-4 rounded-[1.75rem] border-2 border-forest-deep/10 bg-mint-soft p-6 sm:p-8">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-paper ring-2 ring-forest-deep/10">
              <ShieldCheck className="h-6 w-6 text-forest" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-xl font-semibold text-forest-deep">Deposit kit Rp150.000</h3>
              <p className="mt-1.5 text-ink-soft">
                Dibayar sekali di awal untuk kit popok & ember. <strong className="text-forest-deep">Dikembalikan penuh</strong> saat kamu berhenti berlangganan dan kit dikembalikan.
              </p>
            </div>
          </div>

          <div className="rounded-[1.75rem] border-2 border-forest-deep/10 bg-paper p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <Ruler className="h-5 w-5 text-forest" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-forest-deep">Panduan ukuran</h3>
            </div>
            <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              {SIZES.map((s) => (
                <li key={s.size} className="rounded-2xl bg-cream p-3 text-center sm:p-4">
                  <BigNumber className="text-3xl text-forest-deep">{s.size}</BigNumber>
                  <p className="mt-1 text-sm font-bold text-ink">{s.weight}</p>
                  <p className="text-xs text-ink-soft">{s.age}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">
              Ini perkiraan berdasarkan berat badan bayi. Admin akan membantu menyesuaikan ukuran yang paling pas.
            </p>
          </div>
        </div>

        <SavingsCalculator />
      </Container>
    </Section>
  );
}
