'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, FlaskConical, LayoutGrid } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/components/ui';
import { ROLES } from './app-data';
import { ToastProvider } from './shared';

const NAV = [
  { href: '/app', label: 'Beranda', short: 'Beranda', icon: LayoutGrid },
  ...ROLES.map((r) => ({ href: r.href, label: r.label, short: r.short, icon: r.icon })),
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/app';
  const isActive = (href: string) => (href === '/app' ? pathname === '/app' : pathname.startsWith(href));

  return (
    <ToastProvider>
      <a
        href="#isi-aplikasi"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:font-bold focus:text-forest-deep"
      >
        Lompat ke isi
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b-2 border-forest-deep/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 md:px-6">
          <Link href="/app" className="flex shrink-0 items-center rounded-lg" aria-label="LAMPIN — beranda aplikasi">
            <Image src="/img/logo-lampin.png" alt="" width={1643} height={897} sizes="120px" className="-my-2 h-14 w-auto" priority />
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border-2 border-dashed border-sun bg-sun-soft px-3 py-1 text-xs font-bold text-forest-deep sm:inline-flex">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Prototipe — data contoh
          </span>
          <Link
            href="/"
            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-forest-deep/15 bg-paper px-4 text-sm font-semibold text-forest-deep transition-colors hover:border-forest-deep hover:bg-mint-soft"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden min-[400px]:inline">Kembali ke situs</span>
            <span className="min-[400px]:hidden">Situs</span>
          </Link>
        </div>
        <p className="border-t-2 border-dashed border-sun/60 bg-sun-soft px-4 py-1 text-center text-xs font-bold text-forest-deep sm:hidden">
          Prototipe — data contoh
        </p>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 md:px-6">
        {/* Sidebar desktop */}
        <nav aria-label="Pilih peran" className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-60 shrink-0 flex-col py-6 lg:flex">
          <p className="px-3 text-xs font-bold uppercase tracking-[0.1em] text-ink-soft">Masuk sebagai</p>
          <ul className="mt-3 space-y-1.5">
            {NAV.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-12 items-center gap-3 rounded-full border-2 px-4 font-display text-base font-semibold transition-colors',
                      active
                        ? 'btn-pop border-forest-deep bg-forest text-cream'
                        : 'border-transparent text-forest-deep hover:border-forest-deep/15 hover:bg-paper'
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-auto rounded-[1.5rem] border-2 border-forest-deep/10 bg-mint-soft p-4">
            <Image src="/img/maskot-si-pin.png" alt="" width={1532} height={1784} className="h-16 w-auto" />
            <p className="mt-2 text-sm font-semibold text-forest-deep">Halo, aku Si Pin!</p>
            <p className="text-xs text-ink-soft">Semua angka di sini contoh untuk peragaan, bukan data asli.</p>
          </div>
        </nav>

        <main id="isi-aplikasi" className="min-w-0 flex-1 pb-32 pt-6 lg:pb-16">
          {children}
        </main>
      </div>

      {/* Tab bar mobile */}
      <nav
        aria-label="Pilih peran"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-forest-deep/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-bold text-forest-deep"
                >
                  <span
                    className={cn(
                      'grid h-8 w-12 place-items-center rounded-full transition-colors',
                      active ? 'bg-forest text-cream' : 'text-forest'
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {item.short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </ToastProvider>
  );
}
