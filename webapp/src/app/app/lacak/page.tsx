import type { Metadata } from 'next';
import { LacakView } from '@/components/app/LacakView';

export const metadata: Metadata = {
  title: 'Lacak QR',
  description: 'Prototipe pelacakan QR popok LAMPIN: jumlah cuci, kondisi kancing dan serat, serta siklus terakhir (data contoh).',
};

export default function Page() {
  return <LacakView />;
}
