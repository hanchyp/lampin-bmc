'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Button, Container, cn } from '@/components/ui';

const LINKS = [
  { href: '#cerita', label: 'Cara kerja' },
  { href: '#untuk-siapa', label: 'Untuk siapa' },
  { href: '#harga', label: 'Harga' },
  { href: '#dampak', label: 'Dampak' },
  { href: '#faq', label: 'FAQ' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-200',
        scrolled || open
          ? 'border-b-2 border-forest-deep/10 bg-cream/85 shadow-[0_10px_30px_-24px_rgba(18,58,44,0.5)] backdrop-blur-md'
          : 'border-b-2 border-transparent bg-cream'
      )}
    >
      <Container className="flex h-[76px] items-center justify-between gap-4">
        <Link href="/" aria-label="LAMPIN, ke beranda" className="-ml-2 inline-flex shrink-0 items-center rounded-xl" onClick={close}>
          {/* Gambar logo punya ruang kosong di sekelilingnya, jadi dibuat sedikit lebih tinggi dari bar */}
          <Image
            src="/img/logo-lampin.png"
            alt="LAMPIN"
            width={1643}
            height={897}
            priority
            sizes="140px"
            className="-my-3 h-[64px] w-auto object-contain md:h-[72px]"
          />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-[0.95rem] font-semibold text-forest-deep transition-colors hover:bg-mint-soft"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/app"
            className="hidden min-h-11 items-center gap-1 rounded-full px-4 text-[0.95rem] font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4 transition-colors hover:text-leaf md:inline-flex"
          >
            Coba aplikasi
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Button href="#daftar" variant="primary" size="md" className="hidden sm:inline-flex">
            Daftar
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-seluler"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-forest-deep bg-paper text-forest-deep transition-colors hover:bg-mint-soft lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>

      <div
        id="menu-seluler"
        hidden={!open}
        className="border-t-2 border-forest-deep/10 bg-cream lg:hidden"
      >
        <Container className="py-4">
          <nav aria-label="Navigasi seluler">
            <ul className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={close}
                    className="flex min-h-12 items-center rounded-2xl px-4 font-display text-lg font-medium text-forest-deep hover:bg-mint-soft"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/app"
                  onClick={close}
                  className="flex min-h-12 items-center gap-2 rounded-2xl px-4 font-display text-lg font-medium text-forest hover:bg-mint-soft"
                >
                  Coba aplikasi <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </nav>
          <div className="mt-4 pb-2" onClick={close}>
            <Button href="#daftar" variant="primary" size="lg" className="w-full">
              Daftar sekarang
            </Button>
          </div>
        </Container>
      </div>
    </header>
  );
}
