import type { Metadata, Viewport } from 'next';
import { Fredoka, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'LAMPIN — Langganan Popok Kain Higienis di Surakarta',
  description:
    'Layanan langganan popok kain modern untuk daycare dan keluarga di Kota Surakarta. Diantar bersih, dijemput kotor, dicuci 60 °C dan disterilkan UV-C. Mulai Rp2.000 per ganti.',
  icons: {
    icon: '/img/maskot-si-pin.png',
  },
  openGraph: {
    title: 'LAMPIN — Popok Kain Bersih, Tanpa Repot Mencuci',
    description:
      'Langganan popok kain higienis untuk daycare dan keluarga di Surakarta. Mulai Rp2.000 per ganti popok.',
    type: 'website',
    locale: 'id_ID',
    images: [{ url: '/img/render-popok-v2.png', alt: 'Popok kain modern LAMPIN' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#1F5C46',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${jakarta.variable}`}
    >
      <body className="min-h-dvh bg-cream text-ink antialiased">{children}</body>
    </html>
  );
}
