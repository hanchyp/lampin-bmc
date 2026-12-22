import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/components/ui';
import { ROLES } from './app-data';

const TONE = {
  mint: 'bg-mint-soft',
  sun: 'bg-sun-soft',
  sky: 'bg-sky-soft',
  blush: 'bg-blush-soft',
};

export function RoleHome() {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-forest-deep bg-forest-deep p-6 text-cream sm:p-10">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-sun">Prototipe aplikasi LAMPIN</p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight sm:text-5xl">
            Mau coba sebagai <span className="wavy">siapa</span> hari ini?
          </h1>
          <p className="mt-3 text-cream/85">
            Semua data di sini contoh dan tidak tersimpan.
          </p>
        </div>
        <Image
          src="/img/maskot-si-pin.png"
          alt=""
          width={1532}
          height={1784}
          className="pointer-events-none absolute -bottom-6 right-2 hidden h-48 w-auto rotate-6 sm:block md:h-60"
          priority
        />
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ROLES.map((r) => {
          const Icon = r.icon;
          return (
            <li key={r.id}>
              <Link
                href={r.href}
                className={cn(
                  'group flex h-full flex-col rounded-[1.75rem] border-2 border-forest-deep/10 p-6 transition-colors hover:border-forest-deep',
                  TONE[r.tone]
                )}
              >
                <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-forest-deep bg-paper text-forest" aria-hidden="true">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="mt-4 font-display text-2xl font-semibold text-forest-deep">{r.label}</span>
                <span className="mt-1 text-ink-soft">{r.desc}</span>
                <span className="mt-5 inline-flex items-center gap-2 font-display font-semibold text-forest">
                  Buka layar {r.label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
