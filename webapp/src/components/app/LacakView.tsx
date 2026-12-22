'use client';

import Image from 'next/image';
import { useId, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, CircleAlert, MapPin, QrCode, ScanLine, Wrench } from 'lucide-react';
import { BigNumber, Card, cn } from '@/components/ui';
import { BATAS_CUCI, POPOK_QR, type Kondisi, type RiwayatPopok } from './app-data';
import { PageIntro, PanelTitle, ProgressBar, SmallButton } from './shared';

const KONDISI_TONE: Record<Kondisi, string> = {
  Baik: 'bg-mint-soft text-forest',
  'Perlu dicek': 'bg-sun-soft text-forest-deep',
  'Perlu ganti': 'bg-blush-soft text-[#8A3426]',
};

const STATUS = {
  layak: { label: 'Layak pakai', icon: CheckCircle2, cls: 'bg-forest text-cream' },
  'segera-majun': { label: 'Layak, segera jadi majun', icon: CircleAlert, cls: 'bg-sun text-forest-deep' },
  perbaikan: { label: 'Sedang diperbaiki', icon: Wrench, cls: 'bg-blush text-forest-deep' },
} as const;

type Hasil = { kind: 'idle' } | { kind: 'scanning' } | { kind: 'found'; data: RiwayatPopok } | { kind: 'notfound'; kode: string };

export function LacakView() {
  const [kode, setKode] = useState('');
  const [hasil, setHasil] = useState<Hasil>({ kind: 'idle' });
  const inputId = useId();
  const hintId = useId();
  const resultRef = useRef<HTMLDivElement>(null);

  function pindai(raw: string) {
    const k = raw.trim().toUpperCase().replace(/\s+/g, '');
    if (!k) return;
    setKode(k);
    setHasil({ kind: 'scanning' });
    window.setTimeout(() => {
      const data = POPOK_QR.find((p) => p.kode === k);
      setHasil(data ? { kind: 'found', data } : { kind: 'notfound', kode: k });
      resultRef.current?.focus();
    }, 650);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    pindai(kode);
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Lacak QR"
        title="Riwayat tiap popok"
        lead="Setiap popok LAMPIN punya label QR. Ketik kodenya untuk melihat berapa kali sudah dicuci dan bagaimana kondisinya."
      />

      <Card tone="blush" className="relative overflow-hidden">
        <form onSubmit={onSubmit} className="relative z-10 max-w-xl">
          <label htmlFor={inputId} className="font-display text-lg font-semibold text-forest-deep">
            Kode QR popok
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <QrCode className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-forest" aria-hidden="true" />
              <input
                id={inputId}
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="mis. LMP-M-00421"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-describedby={hintId}
                className="min-h-14 w-full rounded-full border-2 border-forest-deep bg-paper pl-12 pr-4 font-display text-lg font-semibold uppercase tracking-wide text-forest-deep placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft/80"
              />
            </div>
            <button
              type="submit"
              disabled={hasil.kind === 'scanning'}
              className="btn-pop inline-flex min-h-14 items-center justify-center gap-2 rounded-full border-2 border-forest-deep bg-forest px-7 font-display font-semibold text-cream hover:bg-leaf disabled:opacity-60"
            >
              <ScanLine className="h-5 w-5" aria-hidden="true" />
              {hasil.kind === 'scanning' ? 'Memindai…' : 'Pindai'}
            </button>
          </div>
          <p id={hintId} className="mt-2 text-sm text-ink-soft">
            Simulasi — tidak memakai kamera. Coba kode contoh:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPOK_QR.map((p) => (
              <SmallButton key={p.kode} onClick={() => pindai(p.kode)} className="tracking-wide">
                {p.kode}
              </SmallButton>
            ))}
          </div>
        </form>
        <Image
          src="/img/stiker-si-pin.png"
          alt=""
          width={2047}
          height={1767}
          className="pointer-events-none absolute -bottom-4 right-3 hidden h-36 w-auto rotate-6 xl:block"
        />
      </Card>

      <div ref={resultRef} tabIndex={-1} aria-live="polite" className="rounded-[1.75rem] focus:outline-none">
        {hasil.kind === 'scanning' && (
          <Card className="flex items-center gap-3">
            <ScanLine className="h-6 w-6 animate-pulse text-forest" aria-hidden="true" />
            <p className="font-semibold text-forest-deep">Membaca label {kode}…</p>
          </Card>
        )}

        {hasil.kind === 'notfound' && (
          <Card tone="sun" className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Image src="/img/maskot-si-pin.png" alt="" width={1532} height={1784} className="h-20 w-auto" />
            <div>
              <p className="font-display text-xl font-semibold text-forest-deep">Hmm, Si Pin belum kenal kode {hasil.kode}.</p>
              <p className="mt-1 text-ink-soft">
                Cek lagi penulisannya (formatnya LMP-ukuran-nomor, mis. LMP-M-00421), atau pakai salah satu kode contoh di atas.
              </p>
            </div>
          </Card>
        )}

        {hasil.kind === 'found' && <KartuRiwayat p={hasil.data} />}

        {hasil.kind === 'idle' && (
          <Card tone="cream" className="border-dashed text-center">
            <QrCode className="mx-auto h-10 w-10 text-forest/60" aria-hidden="true" />
            <p className="mt-2 font-semibold text-forest-deep">Riwayat popok akan muncul di sini.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function KartuRiwayat({ p }: { p: RiwayatPopok }) {
  const st = STATUS[p.layak];
  const Icon = st.icon;
  const sisa = BATAS_CUCI - p.cuci;
  return (
    <div className="grid gap-4 xl:grid-cols-5">
      <Card className="xl:col-span-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-ink-soft">Kode</p>
            <p className="font-display text-3xl font-semibold tracking-wide text-forest-deep">{p.kode}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
              <MapPin className="h-4 w-4" aria-hidden="true" /> Posisi terakhir: {p.lokasi}
            </p>
          </div>
          <span className={cn('inline-flex items-center gap-2 rounded-full border-2 border-forest-deep px-4 py-2 font-display font-semibold', st.cls)}>
            <Icon className="h-5 w-5" aria-hidden="true" />
            {st.label}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-mint-soft p-4">
            <p className="text-sm text-ink-soft">Ukuran</p>
            <BigNumber className="text-4xl text-forest-deep">{p.ukuran}</BigNumber>
          </div>
          <div className="rounded-2xl bg-cream p-4">
            <p className="text-sm text-ink-soft">Kancing</p>
            <span className={cn('mt-1 inline-block rounded-full px-3 py-1 text-sm font-bold', KONDISI_TONE[p.kancing])}>{p.kancing}</span>
          </div>
          <div className="rounded-2xl bg-cream p-4">
            <p className="text-sm text-ink-soft">Serat kain</p>
            <span className={cn('mt-1 inline-block rounded-full px-3 py-1 text-sm font-bold', KONDISI_TONE[p.serat])}>{p.serat}</span>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-end justify-between">
            <p className="font-semibold text-forest-deep">Jumlah cuci</p>
            <p className="font-display text-lg font-semibold tabular-nums text-forest-deep">
              {p.cuci} <span className="text-ink-soft">dari ~{BATAS_CUCI}</span>
            </p>
          </div>
          <ProgressBar
            className="mt-2"
            value={p.cuci}
            max={BATAS_CUCI}
            label={`Sudah dicuci ${p.cuci} dari sekitar ${BATAS_CUCI} kali`}
            tone={p.cuci >= BATAS_CUCI * 0.9 ? 'sun' : 'forest'}
          />
          <p className="mt-2 text-sm text-ink-soft">
            {sisa > 0 ? `Kira-kira masih ${sisa} kali cuci lagi sebelum jadi kain majun.` : 'Sudah mencapai batas, waktunya jadi kain majun.'} {p.catatan}
          </p>
        </div>
      </Card>

      <Card tone="sky" className="xl:col-span-2">
        <PanelTitle>Siklus terakhir</PanelTitle>
        <ol className="relative space-y-5 border-l-2 border-dashed border-forest-deep/30 pl-6">
          {p.siklus.map((s, i) => (
            <li key={s.tahap} className="relative">
              <span
                className={cn(
                  'absolute -left-[2.1rem] top-0.5 grid h-6 w-6 place-items-center rounded-full border-2 border-forest-deep text-[0.7rem] font-bold',
                  i === p.siklus.length - 1 ? 'bg-sun text-forest-deep' : 'bg-forest text-cream'
                )}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <p className="font-display text-lg font-semibold text-forest-deep">{s.tahap}</p>
              <p className="text-sm text-ink-soft">
                {s.waktu} · {s.ket}
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
