'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { IMPACT_STATS, IMPACT_YEARS, SDGS } from '@/lib/lampin-data';
import { BigNumber, Container, Section, SectionHeading, WaveDivider, cn } from '@/components/ui';

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, inView };
}

export function ImpactSection() {
  const maxPopok = Math.max(...IMPACT_YEARS.map((y) => y.popok));
  const { ref: chartRef, inView } = useInView<HTMLDivElement>();
  const [hero, ...rest] = IMPACT_STATS;

  return (
    <Section id="dampak" tone="forest" className="overflow-hidden pt-28 pb-28 md:pt-36 md:pb-36" aria-label="Target dampak dalam 3 tahun">
      <WaveDivider fill="var(--color-cream)" flip />

      <Container className="relative">
        <Image
          src="/img/stiker-lencana.png"
          alt=""
          width={1842}
          height={1842}
          className="pointer-events-none absolute -top-6 right-4 hidden h-auto w-32 rotate-[8deg] select-none drop-shadow-xl md:block lg:right-8 lg:w-40"
        />

        <SectionHeading
          dark
          eyebrow="Dampak"
          title={
            <>
              Target dampak dalam <span className="wavy">3 tahun</span>
            </>
          }
          lead="Dihitung dari rencana melayani 24 daycare dan 220 keluarga di Kota Surakarta pada tahun ke-3."
        />

        {/* Bento angka */}
        <dl className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <div className="flex flex-col justify-between rounded-[1.75rem] border-[3px] border-forest-deep bg-sun-soft p-7 text-forest-deep sm:col-span-2 lg:row-span-2 sm:p-9">
            <dt className="order-2 mt-4 max-w-xs text-lg font-semibold leading-snug sm:text-xl">{hero.label}</dt>
            <dd className="order-1">
              <BigNumber className="block text-5xl sm:text-6xl lg:text-7xl">{hero.value}</BigNumber>
            </dd>
          </div>
          {rest.map((s, i) => (
            <div
              key={s.value}
              className={cn(
                'flex flex-col rounded-[1.75rem] border-2 border-cream/15 bg-cream/[0.07] p-6',
                i === 0 && 'sm:col-span-2'
              )}
            >
              <dt className="order-2 mt-2 text-cream/85">{s.label}</dt>
              <dd className="order-1">
                <BigNumber className="text-4xl text-sun sm:text-[2.75rem]">{s.value}</BigNumber>
              </dd>
            </div>
          ))}
        </dl>

        {/* Grafik + tabel */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="rounded-[1.75rem] border-2 border-cream/15 bg-cream/[0.07] p-6 sm:p-8">
            <h3 className="text-2xl font-semibold text-cream">Popok sekali pakai tergantikan</h3>
            <p className="mt-1 text-sm text-cream/80">Per tahun, berdasarkan proyeksi jumlah mitra.</p>

            <div
              ref={chartRef}
              className="mt-8 flex h-64 items-end gap-4 border-b-2 border-cream/25 sm:gap-8"
              role="img"
              aria-label={`Grafik batang: ${IMPACT_YEARS.map((y) => `${y.year} ${y.popok.toLocaleString('id-ID')} popok`).join(', ')}`}
            >
              {IMPACT_YEARS.map((y, i) => {
                const pct = (y.popok / maxPopok) * 100;
                return (
                  <div key={y.year} className="flex h-full flex-1 flex-col items-center justify-end">
                    <span
                      className={cn(
                        'mb-2 font-display text-sm font-semibold tabular-nums text-cream transition-opacity duration-500 sm:text-base',
                        inView ? 'opacity-100' : 'opacity-0'
                      )}
                      style={{ transitionDelay: `${300 + i * 180}ms` }}
                    >
                      {Math.round(y.popok / 1000).toLocaleString('id-ID')} rb
                    </span>
                    <div
                      className={cn(
                        'w-full max-w-[96px] rounded-t-2xl border-2 border-b-0 border-forest-deep transition-[height] duration-1000 ease-out',
                        i === IMPACT_YEARS.length - 1 ? 'bg-sun' : 'bg-sprout'
                      )}
                      style={{ height: inView ? `${pct}%` : '0%', transitionDelay: `${i * 180}ms` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex gap-4 sm:gap-8" aria-hidden="true">
              {IMPACT_YEARS.map((y) => (
                <span key={y.year} className="flex-1 text-center text-sm font-bold text-cream/85">
                  {y.year}
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-[1.75rem] bg-paper p-6 text-ink sm:p-8">
            <table className="w-full min-w-[420px] border-collapse text-left tabular-nums">
              <caption className="pb-4 text-left font-display text-2xl font-semibold text-forest-deep">
                Rincian proyeksi per tahun
              </caption>
              <thead>
                <tr className="border-b-2 border-forest-deep/15 text-xs font-bold uppercase tracking-wider text-ink-soft">
                  <th scope="col" className="py-3 pr-4">
                    Indikator
                  </th>
                  {IMPACT_YEARS.map((y) => (
                    <th key={y.year} scope="col" className="py-3 pr-4 text-right last:pr-0">
                      {y.year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[
                  { label: 'Mitra daycare', get: (y: (typeof IMPACT_YEARS)[number]) => y.daycare.toString() },
                  { label: 'Keluarga', get: (y: (typeof IMPACT_YEARS)[number]) => y.keluarga.toString() },
                  { label: 'Popok tergantikan', get: (y: (typeof IMPACT_YEARS)[number]) => y.popok.toLocaleString('id-ID') },
                  {
                    label: 'Sampah dicegah',
                    get: (y: (typeof IMPACT_YEARS)[number]) => `${y.sampahTon.toLocaleString('id-ID')} ton`,
                    strong: true,
                  },
                ].map((row) => (
                  <tr key={row.label} className={row.strong ? 'bg-mint-soft/60' : undefined}>
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-ink">
                      {row.label}
                    </th>
                    {IMPACT_YEARS.map((y) => (
                      <td
                        key={y.year}
                        className={cn(
                          'py-3.5 pr-4 text-right font-display text-lg last:pr-0',
                          row.strong ? 'font-semibold text-forest' : 'text-forest-deep'
                        )}
                      >
                        {row.get(y)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SDG + metodologi */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t-2 border-dashed border-cream/20 pt-8 md:flex-row md:items-center">
          <ul className="flex flex-wrap items-center gap-2" aria-label="Tujuan Pembangunan Berkelanjutan yang didukung">
            {SDGS.map((sdg) => (
              <li
                key={sdg}
                className="rounded-full border-2 border-cream/25 px-3.5 py-1 text-sm font-bold text-cream"
              >
                {sdg}
              </li>
            ))}
          </ul>
          <p className="max-w-[62ch] text-sm leading-relaxed text-cream/75">
            Semua angka adalah proyeksi tim, dengan asumsi 1 popok bekas ± 0,15 kg. Emisi dihitung memakai perkiraan rendah dari kajian Environment Agency Inggris.
          </p>
        </div>
      </Container>

      <WaveDivider fill="var(--color-cream)" />
    </Section>
  );
}
