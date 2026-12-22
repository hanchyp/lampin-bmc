import { Sprout } from '@/components/ui';

const PHRASES = [
  'Diantar bersih',
  'Dijemput kotor',
  'Cuci 60 °C',
  'Sterilisasi UV-C',
  'Tanpa gel kimia',
  'Uji usap lab berkala',
  'Label QR tiap popok',
  'Berakhir jadi kain lap, bukan sampah',
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {PHRASES.map((p) => (
        <li key={p} className="flex items-center gap-6 whitespace-nowrap pr-6 md:gap-8 md:pr-8">
          <span>{p}</span>
          <Sprout className="h-6 w-6 shrink-0 text-sun md:h-7 md:w-7" />
        </li>
      ))}
    </ul>
  );
}

export function Marquee() {
  return (
    <section aria-label="Keunggulan LAMPIN singkat" className="relative overflow-hidden bg-forest-deep py-5 text-cream md:py-6">
      <div className="animate-marquee flex w-max font-display text-xl font-medium md:text-3xl">
        <Row />
        <Row hidden />
      </div>
    </section>
  );
}
