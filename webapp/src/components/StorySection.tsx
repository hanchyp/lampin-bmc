'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STORY_STEPS, type StoryStep } from '@/lib/lampin-data';
import { Chip, Container, Section, SectionHeading, WaveDivider, cn } from '@/components/ui';
import { StepBadge, StepContent } from '@/components/story/StepContent';

gsap.registerPlugin(ScrollTrigger);

const StageCanvas = dynamic(() => import('./StageCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="font-display text-sm font-medium text-forest-deep">Memuat panggung…</span>
    </div>
  ),
});

type ChapterName = StoryStep['chapter'];
const CHAPTERS: Array<{ name: ChapterName; short: string }> = [
  { name: 'Masalah', short: 'Masalah' },
  { name: 'Kenapa masih dipakai', short: 'Kenapa masih dipakai' },
  { name: 'Solusi', short: 'Solusi' },
  { name: 'Siklus 7 langkah', short: 'Siklus 7 langkah' },
  { name: 'Akhir pakai', short: 'Akhir pakai' },
];
const chapterNo = (c: ChapterName) => CHAPTERS.findIndex((x) => x.name === c) + 1;
const firstIndexOf = (c: ChapterName) => STORY_STEPS.findIndex((s) => s.chapter === c);

/** Tinggi navbar sticky (76px + garis 2px). */
const NAV_H = 78;
const TOTAL = STORY_STEPS.length;

export function StorySection() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const reducedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pileProgress, setPileProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedRef.current = reduced;
    if (reduced) setPileProgress(1);

    const isLg = () => window.matchMedia('(min-width: 1024px)').matches;
    // Di HP panggung menempel di atas, jadi garis aktif diletakkan di bawah panggung.
    const line = () => (isLg() ? '55%' : '68%');

    const triggers: ScrollTrigger[] = [];
    stepRefs.current.forEach((el, i) => {
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: () => `top ${line()}`,
          end: () => `bottom ${line()}`,
          onToggle: (self) => {
            if (self.isActive) setActiveIndex(i);
          },
        })
      );
    });

    if (!reduced && gridRef.current && stepRefs.current[0]) {
      let last = -1;
      triggers.push(
        ScrollTrigger.create({
          trigger: gridRef.current,
          start: 'top 70%',
          endTrigger: stepRefs.current[0],
          end: () => `bottom ${line()}`,
          onUpdate: (self) => {
            // dibulatkan per 10 popok supaya tidak render ulang tiap piksel
            const q = Math.round(self.progress * 400) / 400;
            if (q !== last) {
              last = q;
              setPileProgress(q);
            }
          },
        })
      );
    }

    return () => triggers.forEach((t) => t.kill());
  }, []);

  const jumpToStep = useCallback((idx: number) => {
    const i = Math.max(0, Math.min(TOTAL - 1, idx));
    const el = stepRefs.current[i];
    setActiveIndex(i);
    if (!el) return;
    const behavior: ScrollBehavior = reducedRef.current ? 'auto' : 'smooth';
    if (window.matchMedia('(min-width: 1024px)').matches) {
      el.scrollIntoView({ behavior, block: 'center' });
    } else {
      // Gulir sampai kartu tepat di bawah panggung yang menempel.
      const offset = NAV_H + (stickyRef.current?.offsetHeight ?? 0) + 12;
      const card = (el.querySelector('[data-card]') as HTMLElement | null) ?? el;
      const top = card.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior });
    }
  }, []);

  const step = STORY_STEPS[activeIndex] ?? STORY_STEPS[0];
  const activeChapter = step.chapter;

  return (
    <Section id="cerita" tone="paper" className="pb-32 md:pb-40" aria-labelledby="cerita-judul">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Cara kerja"
            title={
              <span id="cerita-judul">
                Dari <span className="wavy">4.000 popok</span> dibuang, jadi satu popok yang dipakai lagi
              </span>
            }
            lead="Dari tumpukan sampah popok, alasan orang tua masih memakainya, sampai perjalanan satu popok LAMPIN hingga jadi kain majun."
          />
          <nav aria-label="Lompat ke bab cerita" className="lg:max-w-[23rem]">
            <ul className="flex flex-wrap gap-2 lg:justify-end">
              {CHAPTERS.map((c, ci) => {
                const on = c.name === activeChapter;
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      onClick={() => jumpToStep(firstIndexOf(c.name))}
                      aria-current={on ? 'step' : undefined}
                      className={cn(
                        'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold transition-colors',
                        on
                          ? 'border-forest-deep bg-forest-deep text-cream'
                          : 'border-forest-deep/15 bg-paper text-forest-deep hover:border-forest-deep/40 hover:bg-mint-soft'
                      )}
                    >
                      <span className={cn('font-display tabular-nums', on ? 'text-sun' : 'text-forest')}>{ci + 1}</span>
                      {c.short}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div
          ref={gridRef}
          className="mt-10 grid items-start gap-4 lg:mt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14"
        >
          {/* ---------- Panggung 3D (menempel) ---------- */}
          <div
            ref={stickyRef}
            className="sticky top-[78px] z-20 -mx-5 bg-paper/95 px-5 pb-3 pt-3 backdrop-blur-sm md:-mx-8 md:px-8 lg:top-[100px] lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
          >
            <div className="relative">
              <div
                className="relative h-[38vh] max-h-[400px] min-h-[220px] overflow-hidden rounded-[1.75rem] border-2 border-forest-deep transition-colors duration-700 lg:h-[min(calc(100dvh-210px),600px)] lg:max-h-none lg:min-h-[440px] lg:rounded-[2rem]"
                style={{ backgroundColor: step.tint }}
              >
                {/* tekstur titik halus supaya panggung tidak datar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-70"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(18,58,44,0.09) 1.2px, transparent 1.3px)',
                    backgroundSize: '18px 18px',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-forest-deep/[0.06] to-transparent"
                />

                <StageCanvas sceneId={step.id} pileProgress={pileProgress} stageLabel={step.stageLabel} />

                {/* chip babak */}
                <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
                  <Chip className="ring-forest-deep/15">
                    <span className="font-display text-forest tabular-nums">Bab {chapterNo(step.chapter)}</span>
                    <span aria-hidden="true">·</span>
                    {step.chapter}
                  </Chip>
                  {step.stepIndex && (
                    <Chip className="gap-2 py-0.5 pl-1 ring-forest-deep/15">
                      <StepBadge n={step.stepIndex} small />
                      dari 7
                    </Chip>
                  )}
                </div>

                {/* keterangan adegan */}
                <p className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
                  <span className="inline-block max-w-full truncate rounded-full bg-forest-deep px-3.5 py-1.5 text-xs font-semibold text-cream">
                    {step.stageLabel}
                  </span>
                </p>
              </div>

              {/* stiker lencana (hiasan, hanya layar lebar) */}
              <Image
                src="/img/stiker-lencana.png"
                alt=""
                aria-hidden="true"
                width={1842}
                height={1842}
                sizes="96px"
                className="pointer-events-none absolute -right-5 -top-6 hidden h-auto w-24 rotate-6 drop-shadow-[0_8px_12px_rgba(18,58,44,0.18)] lg:block"
              />
            </div>

            {/* ---------- Penunjuk kemajuan ---------- */}
            <div className="mt-3 flex items-center gap-3 lg:mt-5">
              <p className="shrink-0 font-display text-sm font-medium text-forest-deep tabular-nums" aria-live="polite">
                Babak <span className="text-lg font-semibold">{activeIndex + 1}</span>
                <span className="text-ink-soft">/{TOTAL}</span>
              </p>

              {/* titik-titik (tablet & desktop) */}
              <div className="hidden flex-1 items-center sm:flex" role="group" aria-label="Pilih babak">
                {STORY_STEPS.map((s, i) => {
                  const on = i === activeIndex;
                  const newChapter = i > 0 && s.chapter !== STORY_STEPS[i - 1].chapter;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => jumpToStep(i)}
                      aria-label={`Babak ${i + 1}: ${s.stageLabel}`}
                      aria-current={on ? 'step' : undefined}
                      className={cn('group flex h-7 cursor-pointer items-center justify-center px-[3px]', newChapter && 'ml-2')}
                    >
                      <span
                        className={cn(
                          'block h-2.5 rounded-full transition-all duration-300',
                          on
                            ? 'w-7 bg-forest'
                            : i < activeIndex
                              ? 'w-2.5 bg-forest/45 group-hover:bg-forest/70'
                              : 'w-2.5 bg-forest-deep/15 group-hover:bg-forest/45'
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              {/* bilah kemajuan (HP) */}
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-forest-deep/10 sm:hidden" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-forest transition-[width] duration-300"
                  style={{ width: `${((activeIndex + 1) / TOTAL) * 100}%` }}
                />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToStep(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Babak sebelumnya"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-forest-deep bg-paper text-forest-deep transition-colors hover:bg-mint-soft disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToStep(activeIndex + 1)}
                  disabled={activeIndex === TOTAL - 1}
                  aria-label="Babak berikutnya"
                  className="btn-pop inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-forest-deep bg-sun text-forest-deep disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* ---------- Narasi ---------- */}
          <ol className="relative pb-6 pt-2 lg:pb-24 lg:pt-0">
            {STORY_STEPS.map((s, i) => {
              const on = i === activeIndex;
              const firstOfChapter = i === 0 || s.chapter !== STORY_STEPS[i - 1].chapter;
              return (
                <li key={s.id}>
                  <article
                    ref={(el) => {
                      stepRefs.current[i] = el;
                    }}
                    aria-current={on ? 'step' : undefined}
                    className="flex flex-col justify-center py-3 lg:min-h-[68vh] lg:py-6"
                  >
                    {firstOfChapter && (
                      <div className={cn('mb-4 flex items-center gap-3', i > 0 && 'mt-8 lg:mt-0')}>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-deep font-display text-sm font-semibold text-sun">
                          {chapterNo(s.chapter)}
                        </span>
                        <span className="font-display text-lg font-semibold text-forest-deep">{s.chapter}</span>
                        <span aria-hidden="true" className="h-0 flex-1 border-t-2 border-dashed border-forest-deep/20" />
                      </div>
                    )}
                    <div
                      data-card
                      className={cn(
                        'rounded-[1.75rem] border-2 p-6 transition-[opacity,background-color,border-color,box-shadow,transform] duration-300 sm:p-8',
                        on
                          ? 'border-forest-deep bg-paper opacity-100 shadow-[0_6px_0_0_#123A2C] lg:-translate-y-0.5'
                          : 'border-forest-deep/10 bg-cream/60 opacity-[0.72] hover:opacity-90'
                      )}
                    >
                      <StepContent step={s} pileProgress={pileProgress} />
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
      <WaveDivider fill="var(--color-cream)" />
    </Section>
  );
}
