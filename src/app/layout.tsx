import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/data/StoreContext';
import Chrome from '@/components/Chrome';
import VisitTracker from '@/components/VisitTracker';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '';

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'KangBaca – Baca Komik Online Bahasa Indonesia (Manga, Manhwa, Manhua)',
    template: '%s | KangBaca',
  },
  description:
    'Platform baca komik digital modern terlengkap berbahasa Indonesia. Nikmati ribuan judul manga, manhwa, dan manhua update tercepat dengan Clean Dark Reader dan Vertical Webtoon Mode tanpa iklan mengganggu.',
  applicationName: 'KangBaca',
  keywords: [
    'baca komik',
    'baca komik online',
    'baca manga bahasa indonesia',
    'baca manhwa sub indo',
    'baca manhua online',
    'komikcast',
    'westmanga',
    'webtoon indonesia',
    'baca komik gratis',
    'kangbaca',
    'manhwa terpopuler',
    'manga update setiap hari',
  ],
  authors: [{ name: 'KangBaca Team', url: BASE_URL }],
  creator: 'KangBaca',
  publisher: 'KangBaca',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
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
    title: 'KangBaca – Baca Komik Online Bahasa Indonesia (Manga, Manhwa, Manhua)',
    description:
      'Platform baca komik digital modern terlengkap. Ribuan judul manga, manhwa, dan manhua update tercepat dengan pengalaman baca dark mode terbaik.',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'KangBaca Logo - Baca Komik Online',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KangBaca – Baca Komik Online Bahasa Indonesia',
    description:
      'Platform baca manga, manhwa, dan manhua terlengkap berbahasa Indonesia dengan Clean Dark Mode.',
    images: ['/logo.png'],
  },
  alternates: {
    canonical: BASE_URL,
    languages: {
      'id-ID': BASE_URL,
    },
  },
  category: 'entertainment',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: 'KangBaca',
        description:
          'Platform baca komik digital modern. Manga, manhwa, dan manhua terlengkap berbahasa Indonesia.',
        inLanguage: 'id-ID',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${BASE_URL}/comics?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${BASE_URL}/#organization`,
        name: 'KangBaca',
        url: BASE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/logo.png`,
          width: 512,
          height: 512,
        },
      },
    ],
  };

  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Preconnect ke CDN R2 untuk mempercepat loading gambar reader */}
        {R2_PUBLIC_URL && (
          <>
            <link rel="preconnect" href={R2_PUBLIC_URL} />
            <link rel="dns-prefetch" href={R2_PUBLIC_URL} />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        suppressHydrationWarning
        style={{
          background: '#000',
          color: '#fff',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <StoreProvider>
          <VisitTracker />
          <Chrome>{children}</Chrome>
        </StoreProvider>
      </body>
    </html>
  );
}
