import type { Metadata } from 'next';
import { CuciView } from '@/components/app/CuciView';

export const metadata: Metadata = {
  title: 'Tim Cuci',
  description: 'Prototipe layar tim cuci: antrean batch, tahap cuci higienis, catatan suhu, uji usap lab, dan popok yang hampir jadi kain majun (data contoh).',
};

export default function Page() {
  return <CuciView />;
}
