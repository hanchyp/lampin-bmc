'use client';

import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import { BarChart3, MessageCircle, Package, QrCode, Truck } from 'lucide-react';
import type { SceneId } from '@/lib/lampin-data';
import { cn } from '@/components/ui';

/*
  Pengganti panggung 3D: dipakai kalau WebGL tidak ada, pengguna memilih
  "kurangi gerakan", konteks WebGL hilang, atau model GLB gagal dimuat.
  Tiap babak tetap punya gambar yang sesuai ceritanya.
*/

const IMAGE: Partial<Record<SceneId, { src: string; w: number; h: number; rotate?: string }>> = {
  why: { src: '/img/maskot-si-pin.png', w: 1532, h: 1784 },
  popok: { src: '/img/render-popok-v2.png', w: 1400, h: 1400 },
  'j-pakai': { src: '/img/render-popok-v2.png', w: 1400, h: 1400, rotate: '-rotate-6' },
  'j-qc': { src: '/img/render-popok-v2.png', w: 1400, h: 1400 },
  'j-cuci': { src: '/img/render-realistis-miring.png', w: 1600, h: 1600 },
  majun: { src: '/img/stiker-si-pin.png', w: 2047, h: 1767, rotate: 'rotate-3' },
};

const ICON: Partial<Record<SceneId, { Icon: LucideIcon; text: string }>> = {
  'j-pesan': { Icon: MessageCircle, text: 'Halo LAMPIN, saya mau langganan' },
  'j-antar': { Icon: Package, text: 'Paket popok bersih' },
  'j-jemput': { Icon: Truck, text: 'Tukar ember kotor ↔ bersih' },
  'j-laporan': { Icon: BarChart3, text: 'Laporan dampak bulan ini' },
};

/** 100 kotak kecil, 1 kotak = 40 popok. */
function PileGrid({ progress, heap }: { progress: number; heap?: boolean }) {
  const filled = heap ? 100 : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <div className="grid w-[min(78%,300px)] grid-cols-10 gap-1 sm:gap-1.5" aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => {
        // isi dari bawah ke atas
        const row = 9 - Math.floor(i / 10);
        const idx = row * 10 + (i % 10);
        const on = idx < filled;
        return (
          <span
            key={i}
            className={cn(
              'aspect-[4/3] rounded-[4px] border transition-colors duration-300',
              on
                ? heap
                  ? 'border-forest-deep/25 bg-[#D9CBB5]'
                  : 'border-forest-deep/25 bg-paper'
                : 'border-forest-deep/10 bg-transparent'
            )}
          />
        );
      })}
    </div>
  );
}

export function StageFallback({
  sceneId,
  pileProgress,
  label,
}: {
  sceneId: SceneId;
  pileProgress: number;
  label: string;
}) {
  const img = IMAGE[sceneId];
  const icon = ICON[sceneId];

  return (
    <div role="img" aria-label={label} className="absolute inset-0 flex items-center justify-center px-6 pb-14 pt-14">
      {(sceneId === 'pile' || sceneId === 'heap') && (
        <div className="flex w-full flex-col items-center gap-3">
          <PileGrid progress={pileProgress} heap={sceneId === 'heap'} />
          <span className="rounded-full bg-paper/80 px-3 py-1 text-xs font-semibold text-ink-soft">
            1 kotak = 40 popok
          </span>
        </div>
      )}

      {img && (
        <div className={cn('relative h-full w-full max-w-[420px]', img.rotate)}>
          <Image
            src={img.src}
            alt=""
            fill
            sizes="(max-width: 1024px) 80vw, 420px"
            className="object-contain drop-shadow-[0_18px_24px_rgba(18,58,44,0.18)]"
          />
          {sceneId === 'j-qc' && (
            <span className="absolute right-[6%] top-[8%] inline-flex rotate-6 items-center gap-1.5 rounded-full border-2 border-forest-deep bg-sun px-3 py-1.5 font-display text-sm font-semibold text-forest-deep">
              <QrCode className="h-4 w-4" aria-hidden="true" /> +1 cuci
            </span>
          )}
        </div>
      )}

      {icon && (
        <div className="flex flex-col items-center gap-4">
          <span className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-forest-deep bg-paper text-forest shadow-[0_6px_0_0_#123A2C] sm:h-36 sm:w-36">
            <icon.Icon className="h-12 w-12 sm:h-16 sm:w-16" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="max-w-[240px] rounded-2xl bg-paper px-4 py-2 text-center text-sm font-semibold text-forest-deep ring-2 ring-forest-deep/10">
            {icon.text}
          </span>
        </div>
      )}
    </div>
  );
}
