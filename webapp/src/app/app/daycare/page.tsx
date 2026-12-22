import type { Metadata } from 'next';
import { DaycareView } from '@/components/app/DaycareView';

export const metadata: Metadata = {
  title: 'Daycare',
  description: 'Prototipe portal daycare: rekap ganti popok harian, tagihan berjalan, daftar anak, dan sertifikat Daycare Bebas Pospak (data contoh).',
};

export default function Page() {
  return <DaycareView />;
}
