import type { Metadata } from 'next';
import { RoleHome } from '@/components/app/RoleHome';

export const metadata: Metadata = {
  title: 'Pilih peran',
};

export default function AppHomePage() {
  return <RoleHome />;
}
