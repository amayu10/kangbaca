import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/data/StoreContext';
import Chrome from '@/components/Chrome';
import VisitTracker from '@/components/VisitTracker';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'KangBaca – Baca Komik Online (Manga, Manhwa, Manhua)',
    template: '%s | KangBaca',
  },
  description: 'Platform baca komik digital modern dengan Clean Dark Reader, auto-resume, dan Webtoon Vertical Mode. Nikmati manga, manhwa, dan manhua terbaru.',
  keywords: ['baca komik', 'manga', 'manhwa', 'manhua', 'komik online', 'webtoon', 'baca manga gratis'],
  authors: [{ name: 'KangBaca Team' }],
  creator: 'KangBaca',
  publisher: 'KangBaca',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: BASE_URL,
    siteName: 'KangBaca',
    title: 'KangBaca – Baca Komik Online (Manga, Manhwa, Manhua)',
    description: 'Platform baca komik digital modern. Manga, manhwa, dan manhua terlengkap dengan pengalaman baca terbaik.',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'KangBaca Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KangBaca – Baca Komik Online',
    description: 'Platform baca komik digital modern. Manga, manhwa, dan manhua terlengkap.',
    images: ['/logo.png'],
  },
  alternates: {
    canonical: BASE_URL,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'KangBaca',
    url: BASE_URL,
    description: 'Platform baca komik digital modern. Manga, manhwa, dan manhua terlengkap.',
    inLanguage: 'id',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/comics?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning style={{ background: '#000', color: '#fff', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <StoreProvider>
          <VisitTracker />
          <Chrome>{children}</Chrome>
        </StoreProvider>
      </body>
    </html>
  );
}
