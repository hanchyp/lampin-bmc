'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_STEPS, type StoryStep } from '@/lib/lampin-data';
import { Container, Section, SectionHeading, WaveDivider, cn } from '@/components/ui';
import { StepContent } from '@/components/story/StepContent';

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
const CHAPTERS: ChapterName[] = ['Masalah', 'Kenapa masih dipakai', 'Solusi', 'Siklus 7 langkah', 'Akhir pakai'];
const chapterNo = (c: ChapterName) => CHAPTERS.indexOf(c) + 1;

export function StorySection() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pileProgress, setPileProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  const step = STORY_STEPS[activeIndex] ?? STORY_STEPS[0];

  return (
    <Section id="cerita" tone="paper" className="pb-32 md:pb-40" aria-labelledby="cerita-judul">
      <Container>
        <SectionHeading
          eyebrow="Cara kerja"
          title={
            <span id="cerita-judul">
              Dari <span className="wavy">4.000 popok</span> dibuang, jadi satu popok yang dipakai lagi
            </span>
          }
          lead="Dari tumpukan sampah popok, alasan orang tua masih memakainya, sampai perjalanan satu popok LAMPIN hingga jadi kain majun."
        />

        <div
          ref={gridRef}
          className="mt-10 grid items-start gap-4 lg:mt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14"
        >
          {/* ---------- Panggung 3D (menempel) ---------- */}
          <div className="sticky top-[78px] z-20 -mx-5 bg-paper/95 px-5 pb-3 pt-3 backdrop-blur-sm md:-mx-8 md:px-8 lg:top-[100px] lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="relative">
              <div
                className="relative h-[38vh] max-h-[400px] min-h-[220px] overflow-hidden rounded-[1.75rem] border-2 border-forest-deep transition-colors duration-700 lg:h-[min(calc(100dvh-150px),640px)] lg:max-h-none lg:min-h-[440px] lg:rounded-[2rem]"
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
