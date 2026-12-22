'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { preloadAll } from '@/lib/preload';

const SEEN_KEY = 'lampin-intro-seen';
const MIN_MS = 1800;
const MAX_MS = 15000;

/* Jalankan sebelum halaman tergambar: kalau intro sudah pernah tampil di sesi ini,
   sembunyikan langsung agar tidak berkedip. */
const SKIP_SCRIPT = `try{if(sessionStorage.getItem('${SEEN_KEY}'))document.documentElement.classList.add('intro-done')}catch(e){}`;

/** Garis bergelombang ala logo, 0..1 terisi */
function WavyProgress({ value }: { value: number }) {
  const d =
    'M4 14 C 14 4, 24 4, 34 14 S 54 24, 64 14 S 84 4, 94 14 S 114 24, 124 14 S 144 4, 154 14 S 174 24, 184 14 S 204 4, 214 14 S 234 24, 244 14';
  return (
    <svg viewBox="0 0 248 28" className="h-7 w-[min(62vw,248px)]" aria-hidden="true">
      <path d={d} fill="none" stroke="var(--color-cream-deep)" strokeWidth="5" strokeLinecap="round" />
      <path
        d={d}
        fill="none"
        stroke="var(--color-sun)"
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100"
        strokeDashoffset={100 - value * 100}
      />
    </svg>
  );
}

export function Intro() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading');
  const [shown, setShown] = useState(0);
  const target = useRef(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch {}
    if (seen) {
      setPhase('gone');
      return;
    }

    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alive = true;
    const start = performance.now();

    // Angka di layar mengejar progres asli dengan halus
    let raf = 0;
    let cur = 0;
    const tick = () => {
      cur += (target.current - cur) * 0.12;
      if (target.current - cur < 0.002) cur = target.current;
      setShown(cur);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const finish = () => {
      if (!alive) return;
      target.current = 1;
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      window.setTimeout(() => {
        if (!alive) return;
        setPhase('leaving');
        try {
          sessionStorage.setItem(SEEN_KEY, '1');
        } catch {}
        window.setTimeout(
          () => {
            if (!alive) return;
            html.style.overflow = prevOverflow;
            setPhase('gone');
          },
          reduced ? 250 : 1100
        );
      }, wait + 350);
    };

    const cap = window.setTimeout(finish, MAX_MS);
    preloadAll((l, t) => {
      target.current = Math.max(target.current, Math.min(0.98, l / t));
    }).finally(() => {
      window.clearTimeout(cap);
      finish();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(cap);
      html.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'gone') return null;

  const pct = Math.round(shown * 100);
  const leaving = phase === 'leaving';

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
      <div
        className={`intro-overlay fixed inset-0 z-[100] ${leaving ? 'intro-leave' : ''}`}
        role="status"
        aria-live="polite"
        aria-label={`Memuat LAMPIN, ${pct} persen`}
      >
        {/* Panel kertas bergaris */}
        <div className="intro-paper absolute inset-0 overflow-hidden bg-cream">
          <div className="intro-content flex h-full flex-col items-center justify-center px-6 pb-[22vh]">
            <div className="intro-pop">
              <Image
                src="/img/logo-lampin.png"
                alt="LAMPIN"
                width={1643}
                height={897}
                priority
                sizes="320px"
                className="h-auto w-[min(58vw,300px)]"
              />
            </div>
            <div className="intro-pop mt-2 flex flex-col items-center gap-3 [animation-delay:150ms]">
              <WavyProgress value={shown} />
              <span className="font-display text-lg font-semibold tabular-nums text-forest-deep" aria-hidden="true">
                {pct}%
              </span>
            </div>
          </div>

          {/* Si Pin naik dari bawah */}
          <div className="intro-rise pointer-events-none absolute bottom-0 left-1/2 w-[min(46vw,250px)] -translate-x-1/2">
            <Image
              src="/img/maskot-si-pin.png"
              alt=""
              width={1532}
              height={1784}
              priority
              sizes="260px"
              className={`h-auto w-full translate-y-[18%] ${leaving ? 'intro-hop' : ''}`}
            />
          </div>
          <div className="intro-rise pointer-events-none absolute bottom-[-4%] left-[6%] hidden w-[min(22vw,200px)] -rotate-12 [animation-delay:220ms] sm:block">
            <Image src="/img/stiker-lencana.png" alt="" width={1842} height={1842} priority sizes="200px" className="h-auto w-full" />
          </div>
          <div className="intro-rise pointer-events-none absolute bottom-[-6%] right-[5%] hidden w-[min(24vw,230px)] rotate-6 [animation-delay:320ms] sm:block">
            <Image src="/img/stiker-si-pin.png" alt="" width={2047} height={1767} priority sizes="230px" className="h-auto w-full" />
          </div>
        </div>

        {/* Tepi bawah bergelombang saat tirai naik */}
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-full h-16 w-full md:h-20"
          aria-hidden="true"
        >
          <path d="M0 0 H1440 V30 C 1200 80, 960 80, 720 40 S 240 0, 0 40 Z" fill="var(--color-cream)" />
        </svg>
      </div>
    </>
  );
}
