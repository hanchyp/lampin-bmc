import Image from 'next/image';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Baby,
  Check,
  FileBarChart,
  Home,
  Layers,
  QrCode,
  School,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Button, Card, Chip, Section, SectionHeading, Container, cn } from '@/components/ui';
import { POPOK_PARTS } from '@/lib/lampin-data';

type Plan = {
  id: string;
  tag: string;
  title: string;
  lead: string;
  icon: LucideIcon;
  tone: 'mint' | 'sun';
  accent: string;
  points: string[];
  note: string;
};

const PLANS: Plan[] = [
  {
    id: 'daycare',
    tag: 'Paket Daycare',
    title: 'Untuk Daycare',
    lead: 'Satu urusan beres untuk semua anak di kelas. Popok bersih selalu tersedia, tanpa gudang tumpukan pospak.',
    icon: School,
    tone: 'mint',
    accent: 'bg-mint',
    points: [
      'Antar-jemput setiap hari',
      'Tagihan bulanan sesuai jumlah ganti yang benar-benar dipakai',
      'Sertifikat “Daycare Bebas Pospak”',
      'Laporan dampak untuk dibagikan ke orang tua murid',
      'Uji coba gratis 2 minggu',
    ],
    note: 'Rp2.000 per ganti',
  },
  {
    id: 'keluarga',
    tag: 'Paket Rumah',
    title: 'Untuk Keluarga',
    lead: 'Popok kain tanpa begadang mencuci. Cukup pakai, simpan di tas, lalu kami yang jemput.',
    icon: Home,
    tone: 'sun',
    accent: 'bg-blush',
    points: [
      'Antar-jemput 2× seminggu',
      '35 ganti popok setiap minggu',
      'Tas tahan basah untuk popok kotor',
      'Dibantu memilih ukuran yang pas',
      'Deposit kit dikembalikan saat berhenti langganan',
    ],
    note: 'Rp80.500 per minggu',
  },
];

const KIT: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Baby, title: 'Popok kain bersih', desc: 'Sudah dicuci, disterilkan, dan dilipat rapi.' },
  { icon: ShoppingBag, title: 'Ember / tas tahan basah', desc: 'Tempat popok kotor, tertutup dan tidak bau.' },
  { icon: QrCode, title: 'Label QR', desc: 'Riwayat cuci tiap popok tercatat.' },
  { icon: FileBarChart, title: 'Laporan bulanan', desc: 'Berapa sampah popok yang berhasil dicegah.' },
];

const PART_ICONS: LucideIcon[] = [ShieldCheck, Layers, QrCode];

function PlanCard({ plan }: { plan: Plan }) {
  const Icon = plan.icon;
  return (
    <Card tone={plan.tone} className="stitch relative flex flex-col overflow-hidden text-forest-deep">
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <Chip>{plan.tag}</Chip>
          <h3 className="mt-4 text-3xl font-semibold text-forest-deep sm:text-[2.5rem] sm:leading-tight">{plan.title}</h3>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex h-20 w-20 shrink-0 -rotate-6 items-center justify-center rounded-[1.5rem] border-2 border-forest-deep shadow-[var(--shadow-pop)] sm:h-24 sm:w-24',
            plan.accent
          )}
        >
          <Icon className="h-10 w-10 text-forest-deep sm:h-12 sm:w-12" strokeWidth={1.8} />
        </span>
      </div>

      <p className="relative z-10 mt-4 max-w-md text-base leading-relaxed text-ink-soft sm:text-lg">{plan.lead}</p>

      <ul className="relative z-10 mt-6 space-y-3">
        {plan.points.map((pt) => (
          <li key={pt} className="flex items-start gap-3 text-[0.98rem] font-medium text-ink">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-cream">
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
            </span>
            {pt}
          </li>
        ))}
      </ul>

      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-forest-deep/20 pt-6">
        <p className="font-display text-lg font-semibold text-forest-deep">
          <span className="block text-sm font-medium text-ink-soft">Mulai</span>
          {plan.note}
        </p>
        <Button href="#harga" variant={plan.tone === 'mint' ? 'primary' : 'sun'} size="md">
          Lihat harga
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

export function AudienceSection() {
  return (
    <Section id="untuk-siapa" tone="cream" aria-labelledby="untuk-siapa-judul">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Untuk siapa"
            title={
              <span id="untuk-siapa-judul">
                Dua cara <span className="wavy">berlangganan</span>
              </span>
            }
            lead="Pilih yang paling cocok. Cara kerjanya sama: kami antar yang bersih, kami jemput yang kotor."
          />
          <Image
            src="/img/stiker-si-pin.png"
            alt="Stiker Si Pin bertuliskan “aku dipakai lagi!”"
            width={2047}
            height={1767}
            sizes="180px"
            className="hidden h-auto w-[180px] rotate-[5deg] md:block"
          />
        </div>

        {/* Dua kartu bento */}
        <div className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {PLANS.map((p) => (
            <PlanCard key={p.id} plan={p} />
          ))}
        </div>

        {/* Isi paket */}
        <div className="mt-6 rounded-[1.75rem] border-2 border-forest-deep bg-paper p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
            <h3 className="shrink-0 text-2xl font-semibold leading-tight text-forest-deep lg:w-56">
              Apa yang ada di dalam paket?
            </h3>
            <ul className="grid flex-1 grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
              {KIT.map(({ icon: Icon, title, desc }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-forest-deep ring-2 ring-forest-deep/10">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-display text-base font-semibold text-forest-deep">{title}</span>
                    <span className="block text-sm leading-snug text-ink-soft">{desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Aman untuk kulit bayi */}
        <div className="mt-16 grid items-center gap-10 rounded-[2rem] bg-mint-soft p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:p-14">
          <div className="relative mx-auto aspect-square w-full max-w-[420px]">
            <div aria-hidden="true" className="absolute inset-[8%] rounded-full border-2 border-forest-deep bg-paper" />
            <div aria-hidden="true" className="absolute inset-[13%] rounded-full border-2 border-dashed border-forest-deep/30" />
            <Image
              src="/img/render-popok-v2.png"
              alt="Render popok kain LAMPIN berwarna hijau dengan kancing snap"
              width={1400}
              height={1400}
              sizes="(min-width: 1024px) 420px, 80vw"
              className="relative h-full w-full object-contain drop-shadow-[0_18px_24px_rgba(18,58,44,0.3)]"
            />
            <span className="absolute bottom-[6%] right-[2%] rotate-[-5deg] rounded-2xl border-2 border-forest-deep bg-sun px-3 py-1.5 font-display text-sm font-semibold text-forest-deep shadow-[var(--shadow-pop)]">
              Tanpa gel kimia
            </span>
          </div>

          <div>
            <SectionHeading
              eyebrow="Aman untuk kulit"
              title={<>Kenapa popok kain LAMPIN aman untuk kulit bayi</>}
              className="[&_h2]:text-[2rem] [&_h2]:sm:text-4xl [&_h2]:lg:text-[2.75rem]"
            />
            <ol className="mt-8 space-y-4">
              {POPOK_PARTS.map((part, i) => {
                const Icon = PART_ICONS[i % PART_ICONS.length];
                return (
                  <li
                    key={part.title}
                    className="flex items-start gap-4 rounded-[1.5rem] border-2 border-forest-deep/10 bg-paper p-5"
                  >
                    <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest text-cream">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                      <span className="absolute -right-1 -top-1 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-forest-deep bg-sun font-display text-xs font-semibold text-forest-deep">
                        {i + 1}
                      </span>
                    </span>
                    <span>
                      <span className="block font-display text-lg font-semibold text-forest-deep">{part.title}</span>
                      <span className="mt-1 block leading-relaxed text-ink-soft">{part.desc}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Container>
    </Section>
  );
}
