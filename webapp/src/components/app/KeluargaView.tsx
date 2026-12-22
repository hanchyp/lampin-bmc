'use client';

import Image from 'next/image';
import { useState } from 'react';
import { CalendarDays, Leaf, Plus, Receipt, Ruler, ShieldCheck, Truck, Trash2 } from 'lucide-react';
import { BigNumber, Card, Chip, cn, formatRp } from '@/components/ui';
import {
  DEPOSIT_KIT,
  HARGA_MINGGUAN_RUMAH,
  HARI,
  KELUARGA,
  KG_PER_POPOK,
  KUOTA_MINGGUAN_RUMAH,
  TAGIHAN,
  UKURAN,
  formatKg,
  type Hari,
  type Ukuran,
} from './app-data';
import { PageIntro, PanelTitle, ProgressBar, Sheet, SmallButton, useToast } from './shared';

export function KeluargaView() {
  const toast = useToast();
  const [jadwal, setJadwal] = useState<Hari[]>(KELUARGA.jadwalAwal);
  const [draft, setDraft] = useState<Hari[]>(KELUARGA.jadwalAwal);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [kotor, setKotor] = useState(KELUARGA.popokKotorAwal);
  const [terpakai, setTerpakai] = useState(KELUARGA.terpakaiMingguIni);
  const [bulanIni, setBulanIni] = useState(KELUARGA.popokBulanIniAwal);
  const [ukuran, setUkuran] = useState<Ukuran>(KELUARGA.ukuran);
  const [jemputAwal, setJemputAwal] = useState(false);

  const bersih = Math.max(0, KUOTA_MINGGUAN_RUMAH - terpakai);
  const kg = bulanIni * KG_PER_POPOK;
  const urutJadwal = [...jadwal].sort((a, b) => HARI.indexOf(a) - HARI.indexOf(b));

  function catatGanti() {
    if (bersih === 0) {
      toast('Popok bersih minggu ini habis. Minta jemput lebih awal, ya.');
      return;
    }
    setKotor((k) => k + 1);
    setTerpakai((t) => t + 1);
    setBulanIni((b) => b + 1);
    toast(`Tercatat! Sisa popok bersih: ${bersih - 1}.`);
  }

  function toggleDraft(h: Hari) {
    setDraft((d) => (d.includes(h) ? d.filter((x) => x !== h) : d.length >= 2 ? [d[1], h] : [...d, h]));
  }

  function simpanJadwal() {
    if (draft.length !== 2) return;
    setJadwal(draft);
    setSheetOpen(false);
    const urut = [...draft].sort((a, b) => HARI.indexOf(a) - HARI.indexOf(b));
    toast(`Jadwal baru disimpan: ${urut.join(' & ')}.`);
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Layar keluarga"
        title={`Halo, ${KELUARGA.nama}!`}
        lead={
          <>
            Popok untuk <strong className="text-forest-deep">{KELUARGA.bayi}</strong> ({KELUARGA.usia}), ukuran{' '}
            <strong className="text-forest-deep">{ukuran}</strong>. Paket Rumah {formatRp(HARGA_MINGGUAN_RUMAH)}/minggu.
          </>
        }
        aside={<Chip className="self-start sm:self-auto">Data contoh</Chip>}
      />

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Jadwal */}
        <Card tone="forest" className="relative overflow-hidden xl:col-span-2">
          <p className="flex items-center gap-2 text-sm font-bold text-sun">
            <Truck className="h-4 w-4" aria-hidden="true" /> Antar-jemput berikutnya
          </p>
          <BigNumber className="mt-3 block text-4xl sm:text-5xl">{urutJadwal[0]}</BigNumber>
          <p className="mt-2 text-cream/85">
            Jam {KELUARGA.jamAntar} · kurir menukar ember kotor dengan popok bersih.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm text-cream/85">Rutin 2× seminggu:</span>
            {urutJadwal.map((h) => (
              <span key={h} className="rounded-full bg-cream/15 px-3 py-1 text-sm font-bold">
                {h}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <SmallButton
              variant="sun"
              onClick={() => {
                setDraft(jadwal);
                setSheetOpen(true);
              }}
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" /> Ubah jadwal
            </SmallButton>
            <SmallButton
              variant="outline"
              disabled={jemputAwal}
              onClick={() => {
                setJemputAwal(true);
                toast('Permintaan jemput lebih awal terkirim. Admin akan mengabari lewat WhatsApp.');
              }}
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              {jemputAwal ? 'Permintaan terkirim' : 'Minta jemput lebih awal'}
            </SmallButton>
          </div>
          <Image
            src="/img/maskot-si-pin.png"
            alt=""
            width={1532}
            height={1784}
            className="pointer-events-none absolute -bottom-4 right-3 hidden h-36 w-auto -rotate-6 sm:block"
          />
        </Card>

        {/* Ember */}
        <Card tone="mint">
          <PanelTitle icon={<Trash2 className="h-4 w-4 text-forest" />}>Status ember</PanelTitle>
          <div className="flex items-end justify-between gap-4">
            <div>
              <BigNumber className="text-5xl text-forest-deep">{kotor}</BigNumber>
              <p className="text-sm text-ink-soft">popok kotor di ember</p>
            </div>
            <div className="text-right">
              <BigNumber className="text-3xl text-forest">{bersih}</BigNumber>
              <p className="text-sm text-ink-soft">sisa bersih dari {KUOTA_MINGGUAN_RUMAH}</p>
            </div>
          </div>
          <ProgressBar
            className="mt-4"
            value={Math.min(kotor, KELUARGA.kapasitasEmber)}
            max={KELUARGA.kapasitasEmber}
            label={`Isi ember ${kotor} dari ${KELUARGA.kapasitasEmber}`}
            tone={kotor >= KELUARGA.kapasitasEmber * 0.8 ? 'sun' : 'forest'}
          />
          <p className="mt-2 text-xs text-ink-soft">
            Ember muat ±{KELUARGA.kapasitasEmber} popok. {kotor >= KELUARGA.kapasitasEmber * 0.8 && 'Hampir penuh!'}
          </p>
          <SmallButton variant="solid" className="mt-4 w-full" onClick={catatGanti}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Catat ganti popok (+1)
          </SmallButton>
        </Card>

        {/* Ukuran */}
        <Card>
          <PanelTitle icon={<Ruler className="h-4 w-4 text-forest" />}>Ukuran popok</PanelTitle>
          <fieldset>
            <legend className="text-sm text-ink-soft">Ganti ukuran berlaku mulai antaran berikutnya.</legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {UKURAN.map((u) => {
                const active = ukuran === u.id;
                return (
                  <label
                    key={u.id}
                    className={cn(
                      'flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sun',
                      active ? 'border-forest-deep bg-forest text-cream' : 'border-forest-deep/15 bg-paper text-forest-deep hover:border-forest-deep'
                    )}
                  >
                    <input
                      type="radio"
                      name="ukuran"
                      value={u.id}
                      checked={active}
                      onChange={() => {
                        setUkuran(u.id);
                        toast(`Ukuran diganti ke ${u.id}. Berlaku mulai antaran berikutnya.`);
                      }}
                      className="sr-only"
                    />
                    <span className="font-display text-2xl font-semibold">{u.id}</span>
                    <span className={cn('text-xs', active ? 'text-cream/85' : 'text-ink-soft')}>{u.berat}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Card>

        {/* Dampak */}
        <Card tone="sun" className="relative overflow-hidden xl:col-span-2">
          <PanelTitle icon={<Leaf className="h-4 w-4 text-forest" />}>Dampak bulan ini</PanelTitle>
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
            <div>
              <BigNumber className="text-5xl text-forest-deep">{bulanIni}</BigNumber>
              <p className="text-sm text-ink-soft">popok sekali pakai tergantikan</p>
            </div>
            <div>
              <BigNumber className="text-5xl text-forest-deep">
                {formatKg(kg)}
                <span className="text-2xl"> kg</span>
              </BigNumber>
              <p className="text-sm text-ink-soft">sampah dicegah masuk TPA</p>
            </div>
            <Image
              src="/img/stiker-lencana.png"
              alt="Lencana Si Pin: Keluarga Peduli Bumi"
              width={1842}
              height={1842}
              className="h-28 w-28 rotate-6 justify-self-start sm:justify-self-end"
            />
          </div>
          <p className="mt-4 text-xs text-ink-soft">Perkiraan: 1 popok sekali pakai bekas ≈ 0,15 kg sampah. Angka bertambah tiap kamu catat ganti popok.</p>
        </Card>

        {/* Tagihan */}
        <Card className="xl:col-span-2">
          <PanelTitle icon={<Receipt className="h-4 w-4 text-forest" />}>Tagihan mingguan</PanelTitle>
          <ul className="divide-y-2 divide-dashed divide-forest-deep/10">
            {TAGIHAN.map((t) => (
              <li key={t.minggu} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold text-forest-deep">{t.minggu}</p>
                  <p className="text-xs text-ink-soft">
                    Terbit {t.tanggal} · {KUOTA_MINGGUAN_RUMAH} ganti
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-semibold tabular-nums">{formatRp(HARGA_MINGGUAN_RUMAH)}</span>
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-bold',
                      t.status === 'Lunas' ? 'bg-mint-soft text-forest' : 'bg-blush-soft text-forest-deep'
                    )}
                  >
                    {t.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Deposit */}
        <Card tone="blush">
          <PanelTitle icon={<ShieldCheck className="h-4 w-4 text-forest" />}>Deposit kit</PanelTitle>
          <BigNumber className="text-4xl text-forest-deep">{formatRp(DEPOSIT_KIT)}</BigNumber>
          <p className="mt-2 text-sm text-ink-soft">
            Untuk ember tertutup dan tas tahan basah. Dikembalikan saat kit dikembalikan ketika berhenti langganan.
          </p>
          <Chip className="mt-4">Sudah dibayar</Chip>
        </Card>
      </div>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Ubah jadwal antar-jemput"
        description="Pilih tepat 2 hari dalam seminggu."
      >
        <fieldset>
          <legend className="sr-only">Hari antar-jemput</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {HARI.map((h) => {
              const on = draft.includes(h);
              return (
                <label
                  key={h}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center justify-center rounded-full border-2 font-display font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sun',
                    on ? 'border-forest-deep bg-forest text-cream' : 'border-forest-deep/15 bg-paper text-forest-deep hover:border-forest-deep'
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggleDraft(h)} />
                  {h}
                </label>
              );
            })}
          </div>
        </fieldset>
        <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
          {draft.length === 2 ? `Terpilih: ${draft.join(' & ')}` : `Pilih ${2 - draft.length} hari lagi.`}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <SmallButton onClick={() => setSheetOpen(false)}>Batal</SmallButton>
          <SmallButton variant="solid" disabled={draft.length !== 2} onClick={simpanJadwal}>
            Simpan jadwal
          </SmallButton>
        </div>
      </Sheet>
    </div>
  );
}
