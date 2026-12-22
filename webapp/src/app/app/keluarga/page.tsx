import type { Metadata } from 'next';
import { KeluargaView } from '@/components/app/KeluargaView';

export const metadata: Metadata = {
  title: 'Keluarga',
  description: 'Prototipe layar keluarga: jadwal antar-jemput, isi ember, ukuran popok, dampak, dan tagihan mingguan (data contoh).',
};

export default function Page() {
  return <KeluargaView />;
}
