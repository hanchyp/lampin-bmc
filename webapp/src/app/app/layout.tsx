import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/app/AppShell';

export const metadata: Metadata = {
  title: {
    default: 'Aplikasi LAMPIN (Prototipe)',
    template: '%s · Aplikasi LAMPIN (Prototipe)',
  },
  description:
    'Prototipe interaktif aplikasi LAMPIN untuk keluarga, mitra daycare, tim cuci, dan pelacakan QR tiap popok. Semua data contoh.',
  robots: { index: false },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
