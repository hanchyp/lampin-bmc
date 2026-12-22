'use client';

import { CheckCircle2, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/components/ui';

/* ---------- Toast ---------- */
type ToastItem = { id: number; text: string };
const ToastCtx = createContext<(text: string) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const show = useCallback((text: string) => {
    const id = ++seq.current;
    setItems((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-8"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full border-2 border-forest-deep bg-forest-deep py-2.5 pl-4 pr-2 text-sm font-semibold text-cream shadow-[0_4px_0_0_#E8A93A]"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-sun" aria-hidden="true" />
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-cream/10"
              aria-label="Tutup pemberitahuan"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Sheet (dialog: bottom sheet di mobile, modal di desktop) ---------- */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-0 mt-auto w-full max-w-none rounded-t-[1.75rem] border-2 border-forest-deep bg-paper p-0 text-ink backdrop:bg-forest-deep/55 sm:m-auto sm:max-w-lg sm:rounded-[1.75rem]"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-2xl font-semibold text-forest-deep">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-sm text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-forest-deep/15 hover:bg-mint-soft"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}

/* ---------- Progress bar ---------- */
export function ProgressBar({
  value,
  max,
  label,
  tone = 'forest',
  className,
}: {
  value: number;
  max: number;
  label: string;
  tone?: 'forest' | 'sun' | 'blush';
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fill = { forest: 'bg-forest', sun: 'bg-sun', blush: 'bg-blush' }[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-4 w-full overflow-hidden rounded-full border-2 border-forest-deep bg-paper', className)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500', fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ---------- Judul halaman & panel ---------- */
export function PageIntro({
  eyebrow,
  title,
  lead,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-forest">{eyebrow}</p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight text-forest-deep sm:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-ink-soft">{lead}</p>}
      </div>
      {aside}
    </header>
  );
}

export function PanelTitle({ icon, children, action }: { icon?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-forest-deep">
        {icon && (
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper ring-2 ring-forest-deep/10" aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </h2>
      {action}
    </div>
  );
}

/** Tombol kecil untuk aksi di dalam kartu (target ≥44px). */
export function SmallButton({
  children,
  onClick,
  variant = 'outline',
  disabled,
  className,
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'outline' | 'solid' | 'sun';
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-pressed'?: boolean;
}) {
  const v = {
    outline: 'border-forest-deep bg-paper text-forest-deep hover:bg-mint-soft',
    solid: 'border-forest-deep bg-forest text-cream hover:bg-leaf',
    sun: 'border-forest-deep bg-sun text-forest-deep hover:bg-[#F0B851]',
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-4 font-display text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        v,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
