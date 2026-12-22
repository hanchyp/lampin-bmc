/*
  Komponen dasar bersama LAMPIN. Semua bagian halaman WAJIB memakai ini
  supaya tampilan konsisten. Jangan ubah API tanpa koordinasi.
*/
import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

/* ---------- Container & Section ---------- */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-[1240px] px-5 md:px-8', className)}>{children}</div>;
}

type Tone = 'cream' | 'paper' | 'mint' | 'sun' | 'blush' | 'forest' | 'sky';
const TONE: Record<Tone, string> = {
  cream: 'bg-cream text-ink',
  paper: 'bg-paper text-ink',
  mint: 'bg-mint-soft text-ink',
  sun: 'bg-sun-soft text-ink',
  blush: 'bg-blush-soft text-ink',
  sky: 'bg-sky-soft text-ink',
  forest: 'bg-forest-deep text-cream',
};

export function Section({
  id,
  tone = 'cream',
  className,
  children,
  ...rest
}: { id?: string; tone?: Tone; className?: string; children: ReactNode } & Omit<ComponentProps<'section'>, 'id' | 'className' | 'children'>) {
  return (
    <section id={id} className={cn('relative py-20 md:py-28', TONE[tone], className)} {...rest}>
      {children}
    </section>
  );
}

/* ---------- Typography ---------- */
export function Eyebrow({ children, className, dark }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1 text-[0.8rem] font-bold uppercase tracking-[0.08em]',
        dark ? 'border-cream/30 text-sun' : 'border-forest-deep/15 bg-paper text-forest',
        className
      )}
    >
      <Sprout className="h-3.5 w-3.5" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'left',
  dark,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
}) {
  return (
    <header className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          'mt-5 text-[2.25rem] font-semibold leading-[1.05] sm:text-5xl lg:text-[3.5rem]',
          dark ? 'text-cream' : 'text-forest-deep'
        )}
      >
        {title}
      </h2>
      {lead && (
        <p className={cn('mt-5 text-lg leading-relaxed md:text-xl', dark ? 'text-cream/75' : 'text-ink-soft', align === 'center' && 'mx-auto max-w-2xl')}>
          {lead}
        </p>
      )}
    </header>
  );
}

/* ---------- Buttons ---------- */
type BtnVariant = 'primary' | 'sun' | 'outline' | 'ghost-light';
const BTN: Record<BtnVariant, string> = {
  primary: 'btn-pop bg-forest text-cream hover:bg-leaf border-2 border-forest-deep',
  sun: 'btn-pop bg-sun text-forest-deep hover:bg-[#F0B851] border-2 border-forest-deep',
  outline: 'border-2 border-forest-deep bg-paper text-forest-deep hover:bg-mint-soft',
  'ghost-light': 'border-2 border-cream/40 text-cream hover:bg-cream/10',
};
const BTN_SIZE = {
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-14 px-7 text-base',
};

export function Button({
  href,
  variant = 'primary',
  size = 'lg',
  external,
  className,
  children,
  ...rest
}: {
  href?: string;
  variant?: BtnVariant;
  size?: 'md' | 'lg';
  external?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<'button'>, 'className' | 'children'>) {
  const cls = cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-display font-semibold tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    BTN[variant],
    BTN_SIZE[size],
    className
  );
  if (href) {
    if (external || href.startsWith('http')) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

/* ---------- Card ---------- */
export function Card({
  className,
  children,
  tone = 'paper',
}: {
  className?: string;
  children: ReactNode;
  tone?: 'paper' | 'mint' | 'sun' | 'blush' | 'sky' | 'forest' | 'cream';
}) {
  const t = {
    paper: 'bg-paper',
    mint: 'bg-mint-soft',
    sun: 'bg-sun-soft',
    blush: 'bg-blush-soft',
    sky: 'bg-sky-soft',
    cream: 'bg-cream',
    forest: 'bg-forest-deep text-cream',
  }[tone];
  return <div className={cn('rounded-[1.75rem] border-2 border-forest-deep/10 p-6 sm:p-8', t, className)}>{children}</div>;
}

/* ---------- Badge / chip ---------- */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-xs font-bold text-forest-deep ring-2 ring-forest-deep/10', className)}>
      {children}
    </span>
  );
}

/* ---------- Brand marks ---------- */
export function Sprout({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 21V11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 12C12 8 9 5.5 4.5 5.5 4.5 9.5 7.5 12 12 12Z" fill="currentColor" />
      <path d="M12 10.5C12 6.8 14.8 4 19.5 4c0 4-2.8 6.5-7.5 6.5Z" fill="currentColor" opacity=".7" />
    </svg>
  );
}

/** Pemisah bergelombang antar section. `fill` = warna section BERIKUTNYA (CSS color). */
export function WaveDivider({ fill, className, flip }: { fill: string; className?: string; flip?: boolean }) {
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 -bottom-px h-10 md:h-14', flip && 'top-[-1px] bottom-auto rotate-180', className)}>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0 30 C 120 0, 240 0, 360 30 S 600 60, 720 30 S 960 0, 1080 30 S 1320 60, 1440 30 V60 H0 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

/** Angka besar berhuruf Fredoka */
export function BigNumber({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('font-display font-semibold leading-none tabular-nums tracking-tight', className)}>{children}</span>;
}

export function formatRp(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}
