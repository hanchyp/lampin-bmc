'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Award, BarChart3, CheckCircle2, Circle, Clock, Download, Users, Wallet } from 'lucide-react';
import { BigNumber, Card, Chip, cn, formatRp } from '@/components/ui';
import {
  ANAK,
  DAYCARE,
  GANTI_AWAL_BULAN,
  GANTI_HARIAN,
  HARGA_GANTI_DAYCARE,
  KG_PER_POPOK,
  SYARAT_SERTIFIKAT,
  formatKg,
  type Ukuran,
} from './app-data';
import { PageIntro, PanelTitle, ProgressBar, SmallButton, useToast } from './shared';

const UKURAN_TONE: Record<Ukuran, string> = {
  S: 'bg-sky-soft',
  M: 'bg-mint-soft',
  L: 'bg-sun-soft',
};

export function DaycareView() {
  const toast = useToast();
  const [mengunduh, setMengunduh] = useState(false);

  const total14 = GANTI_HARIAN.reduce((s, d) => s + d.jumlah, 0);
  const totalBulan = GANTI_AWAL_BULAN + total14;
  const tagihan = totalBulan * HARGA_GANTI_DAYCARE;
  const max = Math.max(...GANTI_HARIAN.map((d) => d.jumlah));
  const hariBuka = GANTI_HARIAN.filter((d) => d.jumlah > 0);
  const rata = Math.round(hariBuka.reduce((s, d) => s + d.jumlah, 0) / hariBuka.length);
  const syaratSelesai = SYARAT_SERTIFIKAT.filter((s) => s.selesai).length;
  const hitungUkuran = (u: Ukuran) => ANAK.filter((a) => a.ukuran === u).length;

  function unduh() {
    setMengunduh(true);
    window.setTimeout(() => {
      setMengunduh(false);
      toast('Laporan dampak Desember siap (tiruan — di prototipe tidak ada file yang diunduh).');
    }, 900);
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Portal daycare"
        title={DAYCARE.nama}
        lead={`${DAYCARE.lokasi} · ${ANAK.length} anak berlangganan · ${formatRp(HARGA_GANTI_DAYCARE)} per ganti popok`}
        aside={
          <SmallButton variant="sun" onClick={unduh} disabled={mengunduh} className="self-start sm:self-auto">
            <Download className="h-4 w-4" aria-hidden="true" />
            {mengunduh ? 'Menyiapkan…' : 'Unduh laporan dampak'}
          </SmallButton>
        }
      />

      {/* Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card tone="forest" className="p-6">
          <p className="flex items-center gap-2 text-sm font-bold text-sun">
            <Wallet className="h-4 w-4" aria-hidden="true" /> Tagihan berjalan Desember
          </p>
          <BigNumber className="mt-3 block text-4xl">{formatRp(tagihan)}</BigNumber>
          <p className="mt-1 text-sm text-cream/85">
            {totalBulan.toLocaleString('id-ID')} ganti × {formatRp(HARGA_GANTI_DAYCARE)}
          </p>
        </Card>
        <Card tone="mint" className="p-6">
          <p className="text-sm font-bold text-forest">Ganti popok bulan ini</p>
          <BigNumber className="mt-3 block text-4xl text-forest-deep">{totalBulan.toLocaleString('id-ID')}</BigNumber>
          <p className="mt-1 text-sm text-ink-soft">rata-rata {rata} per hari buka</p>
        </Card>
        <Card tone="sun" className="p-6">
          <p className="text-sm font-bold text-forest">Sampah dicegah</p>
          <BigNumber className="mt-3 block text-4xl text-forest-deep">
            {formatKg(totalBulan * KG_PER_POPOK)} <span className="text-2xl">kg</span>
          </BigNumber>
          <p className="mt-1 text-sm text-ink-soft">tidak jadi masuk TPA</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Grafik */}
        <Card className="xl:col-span-2">
          <PanelTitle icon={<BarChart3 className="h-4 w-4 text-forest" />} action={<Chip>14 hari terakhir</Chip>}>
            Ganti popok harian
          </PanelTitle>
          <div aria-hidden="true" className="relative">
            <div className="flex h-56 items-end gap-1 border-b-2 border-forest-deep pb-0 sm:gap-2">
              {GANTI_HARIAN.map((d, i) => {
                const h = d.jumlah === 0 ? 4 : (d.jumlah / max) * 100;
                return (
                  <div key={d.tgl} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="hidden text-[0.65rem] font-bold tabular-nums text-ink-soft sm:block">
                      {d.jumlah > 0 ? d.jumlah : ''}
                    </span>
                    <div
                      title={`${d.hari} ${d.tgl} Des: ${d.jumlah || 'libur'}`}
                      className={cn(
                        'w-full rounded-t-lg border-2 border-b-0 border-forest-deep transition-[height] duration-500',
                        d.jumlah === 0 ? 'border-dashed border-forest-deep/30 bg-transparent' : i >= 7 ? 'bg-forest' : 'bg-mint'
                      )}
                      style={{ height: `${h}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex gap-1 sm:gap-2">
              {GANTI_HARIAN.map((d) => (
                <div key={d.tgl} className="min-w-0 flex-1 text-center leading-tight">
                  <span className="block text-[0.65rem] font-bold text-forest-deep sm:text-xs">{d.tgl}</span>
                  <span className="block text-[0.6rem] text-ink-soft sm:text-[0.65rem]">{d.hari}</span>
                </div>
              ))}
            </div>
          </div>
          <table className="sr-only">
            <caption>Jumlah ganti popok per hari, 7–20 Desember 2026 (data contoh)</caption>
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Jumlah ganti</th>
              </tr>
            </thead>
            <tbody>
              {GANTI_HARIAN.map((d) => (
                <tr key={d.tgl}>
                  <td>
                    {d.hari}, {d.tgl} Desember
                  </td>
                  <td>{d.jumlah === 0 ? 'Libur' : d.jumlah}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm text-ink-soft">
            Total 14 hari: <strong className="text-forest-deep">{total14} ganti</strong> ({formatRp(total14 * HARGA_GANTI_DAYCARE)}). Hijau tua = minggu ini, hijau muda = minggu lalu. Minggu libur, Sabtu setengah hari.
          </p>
        </Card>

        {/* Jadwal jemput */}
        <Card tone="sky">
          <PanelTitle icon={<Clock className="h-4 w-4 text-forest" />}>Jadwal jemput harian</PanelTitle>
          <ol className="relative space-y-4 border-l-2 border-dashed border-forest-deep/30 pl-5">
            <li className="relative">
              <span className="absolute -left-[1.85rem] top-0.5 grid h-5 w-5 place-items-center rounded-full bg-forest text-cream" aria-hidden="true">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
              <p className="font-display text-lg font-semibold text-forest-deep">{DAYCARE.jamAntar} · Antar bersih</p>
              <p className="text-sm text-ink-soft">±70 popok bersih untuk sehari diterima pengasuh.</p>
            </li>
            <li className="relative">
              <span className="absolute -left-[1.85rem] top-0.5 h-5 w-5 rounded-full border-2 border-forest-deep bg-sun" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-forest-deep">{DAYCARE.jamJemput} · Jemput kotor</p>
              <p className="text-sm text-ink-soft">Kurir menjemput 2 ember tertutup berisi popok kotor.</p>
            </li>
            <li className="relative">
              <span className="absolute -left-[1.85rem] top-0.5 h-5 w-5 rounded-full border-2 border-forest-deep/30 bg-paper" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-forest-deep">Senin, 21 Des · {DAYCARE.jamAntar}</p>
              <p className="text-sm text-ink-soft">Antar bersih berikutnya.</p>
            </li>
          </ol>
          <p className="mt-4 text-xs text-ink-soft">Senin–Sabtu. Daycare dijemput setiap hari buka.</p>
        </Card>

        {/* Anak */}
        <Card className="xl:col-span-2">
          <PanelTitle
            icon={<Users className="h-4 w-4 text-forest" />}
            action={
              <span className="text-xs font-bold text-ink-soft">
                S {hitungUkuran('S')} · M {hitungUkuran('M')} · L {hitungUkuran('L')}
              </span>
            }
          >
            Daftar anak
          </PanelTitle>
          <ul className="grid gap-2 sm:grid-cols-2">
            {ANAK.map((a) => (
              <li key={a.nama} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-forest-deep/10 bg-cream px-4 py-2.5">
                <div>
                  <p className="font-semibold text-forest-deep">{a.nama}</p>
                  <p className="text-xs text-ink-soft">{a.usia}</p>
                </div>
                <span
                  className={cn(
                    'grid h-10 w-10 place-items-center rounded-full border-2 border-forest-deep font-display text-lg font-semibold text-forest-deep',
                    UKURAN_TONE[a.ukuran]
                  )}
                  aria-label={`Ukuran ${a.ukuran}`}
                >
                  {a.ukuran}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Sertifikat */}
        <Card tone="mint" className="relative overflow-hidden">
          <PanelTitle icon={<Award className="h-4 w-4 text-forest" />}>Sertifikat</PanelTitle>
          <p className="font-display text-2xl font-semibold text-forest-deep">Daycare Bebas Pospak</p>
          <p className="mt-1 text-sm text-ink-soft">
            {syaratSelesai} dari {SYARAT_SERTIFIKAT.length} syarat terpenuhi
          </p>
          <ProgressBar
            className="mt-3"
            value={syaratSelesai}
            max={SYARAT_SERTIFIKAT.length}
            label={`Progres sertifikat ${syaratSelesai} dari ${SYARAT_SERTIFIKAT.length} syarat`}
            tone="sun"
          />
          <ul className="mt-4 space-y-2">
            {SYARAT_SERTIFIKAT.map((s) => (
              <li key={s.teks} className="flex items-start gap-2 text-sm">
                {s.selesai ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
                )}
                <span className={s.selesai ? 'text-forest-deep' : 'text-ink-soft'}>
                  <span className="sr-only">{s.selesai ? 'Sudah: ' : 'Belum: '}</span>
                  {s.teks}
                </span>
              </li>
            ))}
          </ul>
          <Image
            src="/img/stiker-lencana.png"
            alt=""
            width={1842}
            height={1842}
            className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rotate-12 opacity-90"
          />
        </Card>
      </div>
    </div>
  );
}
