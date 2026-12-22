'use client';

import { useId, useState, type FormEvent } from 'react';
import { AlertTriangle, ChevronRight, FlaskConical, Recycle, Scissors, Thermometer, WashingMachine } from 'lucide-react';
import { BigNumber, Card, Chip, cn } from '@/components/ui';
import {
  BATAS_CUCI,
  BATCH_AWAL,
  CATATAN_SUHU_AWAL,
  POPOK_HAMPIR_BATAS,
  TAHAP_CUCI,
  UJI_USAP,
  type Batch,
} from './app-data';
import { PageIntro, PanelTitle, ProgressBar, SmallButton, useToast } from './shared';

export function CuciView() {
  const toast = useToast();
  const [batches, setBatches] = useState<Batch[]>(BATCH_AWAL);
  const [log, setLog] = useState(CATATAN_SUHU_AWAL);
  const [batchSuhu, setBatchSuhu] = useState(BATCH_AWAL[0].id);
  const [suhu, setSuhu] = useState('60');
  const [majun, setMajun] = useState<string[]>([]);
  const selectId = useId();
  const suhuId = useId();
  const hintId = useId();

  const selesai = batches.filter((b) => b.tahap >= TAHAP_CUCI.length).length;
  const totalPopok = batches.reduce((s, b) => s + b.jumlah, 0);

  function majukan(id: string) {
    const b = batches.find((x) => x.id === id);
    if (!b || b.tahap >= TAHAP_CUCI.length) return;
    const next = b.tahap + 1;
    setBatches((prev) => prev.map((x) => (x.id === id ? { ...x, tahap: next } : x)));
    toast(next >= TAHAP_CUCI.length ? `${b.id} selesai dilipat, siap diantar!` : `${b.id} masuk tahap ${TAHAP_CUCI[next]}.`);
  }

  function simpanSuhu(e: FormEvent) {
    e.preventDefault();
    const n = Number(suhu.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) {
      toast('Isi suhu dengan angka, ya.');
      return;
    }
    const now = new Date();
    const jam = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
    setLog((l) => [{ batch: batchSuhu, suhu: n, jam }, ...l]);
    toast(n < 60 ? `Suhu ${n} °C di bawah 60 °C — ulangi cuci ${batchSuhu}.` : `Suhu ${n} °C untuk ${batchSuhu} tercatat.`);
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Operasional cuci"
        title="Ruang cuci LAMPIN"
        lead="Setiap popok melewati 6 tahap sebelum diantar lagi. Majukan tahap begitu satu langkah selesai."
        aside={
          <div className="flex gap-2 self-start sm:self-auto">
            <Chip>
              {selesai}/{batches.length} batch selesai
            </Chip>
            <Chip>{totalPopok} popok</Chip>
          </div>
        }
      />

      {/* Antrean batch */}
      <Card className="p-5 sm:p-8">
        <PanelTitle icon={<WashingMachine className="h-4 w-4 text-forest" />}>Antrean batch hari ini</PanelTitle>
        <ul className="space-y-3">
          {batches.map((b) => {
            const done = b.tahap >= TAHAP_CUCI.length;
            return (
              <li key={b.id} className={cn('rounded-[1.5rem] border-2 p-4 sm:p-5', done ? 'border-forest-deep/10 bg-mint-soft' : 'border-forest-deep/10 bg-cream')}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-forest-deep">{b.id}</p>
                    <p className="text-sm text-ink-soft">
                      {b.sumber} · {b.jumlah} popok
                    </p>
                  </div>
                  <SmallButton variant={done ? 'outline' : 'solid'} disabled={done} onClick={() => majukan(b.id)} aria-label={done ? `${b.id} sudah selesai` : `Majukan ${b.id} ke tahap berikutnya`}>
                    {done ? 'Selesai ✓' : (
                      <>
                        {b.tahap + 1 >= TAHAP_CUCI.length ? 'Tandai selesai' : `Lanjut: ${TAHAP_CUCI[b.tahap + 1]}`}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </SmallButton>
                </div>
                <ol className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label={`Tahap ${b.id}`}>
                  {TAHAP_CUCI.map((t, i) => {
                    const state = i < b.tahap ? 'lewat' : i === b.tahap ? 'sekarang' : 'nanti';
                    return (
                      <li
                        key={t}
                        aria-current={state === 'sekarang' ? 'step' : undefined}
                        className={cn(
                          'rounded-full border-2 px-2 py-1.5 text-center text-xs font-bold',
                          state === 'lewat' && 'border-forest bg-forest text-cream',
                          state === 'sekarang' && 'border-forest-deep bg-sun text-forest-deep',
                          state === 'nanti' && 'border-dashed border-forest-deep/25 text-ink-soft'
                        )}
                      >
                        <span className="sr-only">{state === 'lewat' ? 'Sudah: ' : state === 'sekarang' ? 'Sedang: ' : 'Belum: '}</span>
                        {t}
                      </li>
                    );
                  })}
                </ol>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Suhu */}
        <Card tone="sky">
          <PanelTitle icon={<Thermometer className="h-4 w-4 text-forest" />}>Catatan suhu</PanelTitle>
          <form onSubmit={simpanSuhu} className="space-y-3">
            <div>
              <label htmlFor={selectId} className="text-sm font-semibold text-forest-deep">
                Batch
              </label>
              <select
                id={selectId}
                value={batchSuhu}
                onChange={(e) => setBatchSuhu(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-full border-2 border-forest-deep/20 bg-paper px-4 font-semibold text-forest-deep"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.sumber}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={suhuId} className="text-sm font-semibold text-forest-deep">
                Suhu air (°C)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id={suhuId}
                  inputMode="decimal"
                  value={suhu}
                  onChange={(e) => setSuhu(e.target.value)}
                  aria-describedby={hintId}
                  className="min-h-11 w-full min-w-0 rounded-full border-2 border-forest-deep/20 bg-paper px-4 font-semibold tabular-nums text-forest-deep"
                />
                <button
                  type="submit"
                  className="min-h-11 shrink-0 rounded-full border-2 border-forest-deep bg-forest px-5 font-display text-sm font-semibold text-cream hover:bg-leaf"
                >
                  Catat
                </button>
              </div>
              <p id={hintId} className="mt-1 text-xs text-ink-soft">
                Minimal 60 °C.
              </p>
            </div>
          </form>
          <ul className="mt-4 max-h-48 space-y-1.5 overflow-y-auto">
            {log.map((l, i) => (
              <li key={`${l.batch}-${l.jam}-${i}`} className="flex items-center justify-between rounded-xl bg-paper px-3 py-2 text-sm">
                <span className="font-semibold text-forest-deep">
                  {l.jam} · {l.batch}
                </span>
                <span className={cn('flex items-center gap-1 font-bold tabular-nums', l.suhu < 60 ? 'text-[#A3412F]' : 'text-forest')}>
                  {l.suhu < 60 && <AlertTriangle className="h-4 w-4" aria-label="Di bawah standar" />}
                  {l.suhu.toLocaleString('id-ID')} °C
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Uji usap */}
        <Card tone="sun">
          <PanelTitle icon={<FlaskConical className="h-4 w-4 text-forest" />}>Uji usap lab</PanelTitle>
          <p className="text-sm text-ink-soft">Jadwal berikutnya</p>
          <BigNumber className="mt-1 block text-3xl text-forest-deep">{UJI_USAP.berikutnya}</BigNumber>
          <p className="mt-1 text-sm text-ink-soft">{UJI_USAP.lab}</p>
          <div className="mt-5 rounded-2xl border-2 border-dashed border-forest-deep/20 bg-paper p-4">
            <p className="text-sm text-ink-soft">Uji terakhir · {UJI_USAP.terakhir}</p>
            <p className="mt-1 font-display text-xl font-semibold text-forest">Hasil: {UJI_USAP.hasilTerakhir}</p>
          </div>
          <SmallButton className="mt-4 w-full" onClick={() => toast('Pengingat uji usap dipasang H-1 (tiruan).')}>
            Pasang pengingat
          </SmallButton>
        </Card>

        {/* Mendekati batas */}
        <Card tone="blush">
          <PanelTitle icon={<Recycle className="h-4 w-4 text-forest" />}>Hampir batas cuci</PanelTitle>
          <p className="text-sm text-ink-soft">Popok mendekati ~{BATAS_CUCI} cuci dipotong jadi kain majun untuk UMKM.</p>
          <ul className="mt-4 space-y-3">
            {POPOK_HAMPIR_BATAS.map((p) => {
              const sudah = majun.includes(p.kode);
              return (
                <li key={p.kode} className="rounded-2xl bg-paper p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-forest-deep">{p.kode}</p>
                      <p className="text-xs text-ink-soft">
                        Ukuran {p.ukuran} · {p.cuci}/{BATAS_CUCI} cuci
                      </p>
                    </div>
                    <SmallButton
                      variant={sudah ? 'outline' : 'sun'}
                      disabled={sudah}
                      className="shrink-0 px-3"
                      onClick={() => {
                        setMajun((m) => [...m, p.kode]);
                        toast(`${p.kode} dipindah ke antrean kain majun.`);
                      }}
                      aria-label={sudah ? `${p.kode} sudah jadi majun` : `Jadikan ${p.kode} kain majun`}
                    >
                      <Scissors className="h-4 w-4" aria-hidden="true" />
                      {sudah ? 'Majun' : 'Jadikan majun'}
                    </SmallButton>
                  </div>
                  <ProgressBar className="mt-2 h-3" value={p.cuci} max={BATAS_CUCI} label={`${p.kode}: ${p.cuci} dari ${BATAS_CUCI} cuci`} tone="blush" />
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}
