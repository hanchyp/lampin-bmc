import type { ReactNode } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Check,
  Coins,
  Droplets,
  ShieldQuestion,
  Sparkles,
  Sun,
  Thermometer,
  Waves,
} from 'lucide-react';
import {
  HEAP_FACTS,
  PARENT_REASONS,
  POPOK_PARTS,
  WASH_STEPS,
  type StoryStep,
} from '@/lib/lampin-data';
import { BigNumber, Chip } from '@/components/ui';

const REASON_ICONS = [Droplets, Coins, ShieldQuestion];
const WASH_ICONS = [Waves, Thermometer, Sun, Sparkles];
const PILE_TOTAL = 4000;

function Title({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-display text-[1.6rem] font-semibold leading-[1.15] text-forest-deep sm:text-[1.9rem]">
      {children}
    </h3>
  );
}

function Body({ children }: { children: ReactNode }) {
  return <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">{children}</p>;
}

function Source({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-xs font-medium text-ink-soft">{children}</p>;
}

/** Nomor langkah siklus dalam lingkaran kuning. */
export function StepBadge({ n, small }: { n: number; small?: boolean }) {
  return (
    <span
      className={
        small
          ? 'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-forest-deep bg-sun font-display text-xs font-semibold text-forest-deep'
          : 'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-forest-deep bg-sun font-display text-lg font-semibold text-forest-deep'
      }
      aria-hidden="true"
    >
      {n}
    </span>
  );
}

function StepHeader({ step }: { step: StoryStep }) {
  if (!step.stepIndex) return <Title>{step.title}</Title>;
  return (
    <div className="flex items-start gap-4">
      <StepBadge n={step.stepIndex} />
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-forest">
          Langkah {step.stepIndex} dari 7
        </p>
        <Title>{step.title}</Title>
      </div>
    </div>
  );
}

export function StepContent({ step, pileProgress }: { step: StoryStep; pileProgress: number }) {
  switch (step.id) {
    case 'pile': {
      const n = Math.round((pileProgress * PILE_TOTAL) / 10) * 10;
      return (
        <div>
          <p className="flex items-baseline gap-3 text-forest-deep">
            <BigNumber className="text-6xl sm:text-7xl lg:text-[5.25rem]">{n.toLocaleString('id-ID')}</BigNumber>
            <span className="font-display text-xl font-medium text-forest">popok</span>
          </p>
          <div className="mt-4 h-3 w-full max-w-sm overflow-hidden rounded-full border-2 border-forest-deep bg-cream" aria-hidden="true">
            <div className="h-full rounded-full bg-blush" style={{ width: `${Math.round(pileProgress * 100)}%` }} />
          </div>
          <div className="mt-6">
            <Title>{step.title}</Title>
            {step.body && <Body>{step.body}</Body>}
          </div>
        </div>
      );
    }

    case 'heap':
      return (
        <div>
          <Title>{step.title}</Title>
          <dl className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {HEAP_FACTS.map((fact) => (
              <div key={fact.value} className="rounded-2xl bg-blush-soft p-4">
                <dt className="text-forest-deep">
                  <BigNumber className="text-[1.75rem]">{fact.value}</BigNumber>
                </dt>
                <dd className="mt-2 text-sm leading-snug text-ink">{fact.desc}</dd>
              </div>
            ))}
          </dl>
          {step.source && <Source>{step.source}</Source>}
        </div>
      );

    case 'why':
      return (
        <div>
          <Title>{step.title}</Title>
          <ul className="mt-6 space-y-3">
            {PARENT_REASONS.map((reason, idx) => {
              const Icon = REASON_ICONS[idx] ?? ShieldQuestion;
              return (
                <li key={reason.title} className="flex items-start gap-4 rounded-2xl border-2 border-forest-deep/10 bg-cream p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blush-soft text-forest-deep">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight text-forest-deep">{reason.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-soft">{reason.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 inline-flex items-center gap-2 font-display text-lg font-semibold text-forest">
            Jadi, bagian repotnya kami yang ambil alih
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </p>
        </div>
      );

    case 'popok':
      return (
        <div>
          <Title>{step.title}</Title>
          <ul className="mt-6 space-y-3">
            {POPOK_PARTS.map((part) => (
              <li key={part.title} className="flex items-start gap-3 rounded-2xl bg-mint-soft p-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-cream">
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                </span>
                <p className="text-sm leading-relaxed text-ink sm:text-base">
                  <strong className="font-display text-[1.05rem] font-semibold text-forest-deep">{part.title}.</strong>{' '}
                  {part.desc}
                </p>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'j-cuci':
      return (
        <div>
          <StepHeader step={step} />
          <ol className="mt-6 grid gap-3 sm:grid-cols-2">
            {WASH_STEPS.map((label, idx) => {
              const Icon = WASH_ICONS[idx] ?? Sparkles;
              return (
                <li key={label} className="rounded-2xl bg-sky-soft p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-forest">Tahap {idx + 1}</span>
                    <Icon className="h-5 w-5 text-forest-deep" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-snug text-ink">{label}</p>
                </li>
              );
            })}
          </ol>
          {step.source && <Source>{step.source}</Source>}
        </div>
      );

    case 'majun':
      return (
        <div className="grid items-center gap-5 sm:grid-cols-[1fr_auto]">
          <div>
            <Title>{step.title}</Title>
            {step.body && <Body>{step.body}</Body>}
            <Chip className="mt-5 bg-sun-soft">Tidak ada popok LAMPIN yang berakhir di TPA</Chip>
          </div>
          <Image
            src="/img/stiker-si-pin.png"
            alt="Stiker Si Pin bertuliskan: aku dipakai lagi!"
            width={2047}
            height={1767}
            sizes="160px"
            className="mx-auto h-auto w-32 rotate-6 sm:w-40"
          />
        </div>
      );

    default:
      return (
        <div>
          <StepHeader step={step} />
          {step.body && <div className={step.stepIndex ? 'sm:pl-[60px]' : undefined}><Body>{step.body}</Body></div>}
          {step.source && <Source>{step.source}</Source>}
        </div>
      );
  }
}
