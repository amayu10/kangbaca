import type { Metadata } from 'next';
import CatalogContent from './CatalogContent';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export const metadata: Metadata = {
  title: 'Katalog Komik – Daftar Manga, Manhwa & Manhua Terlengkap',
  description:
    'Jelajahi ribuan komik online gratis bahasa Indonesia. Filter berdasarkan genre (Action, Fantasy, Romance, Isekai, Martial Arts), tipe (Manga, Manhwa, Manhua), dan status rilis.',
  keywords: [
    'katalog komik',
    'daftar manhwa',
    'daftar manga',
    'komik manhwa terlengkap',
    'komik action',
    'komik isekai',
    'komik romance',
    'manhwa ongoing sub indo',
  ],
  openGraph: {
    title: 'Katalog Komik – Daftar Manga, Manhwa & Manhua Terlengkap | KangBaca',
    description:
      'Jelajahi ribuan komik online gratis bahasa Indonesia. Filter genre, tipe komik, dan status dengan navigasi cepat.',
    url: `${BASE_URL}/comics`,
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'Katalog Komik KangBaca',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Katalog Komik – Daftar Manga, Manhwa & Manhua Terlengkap | KangBaca',
    description:
      'Jelajahi ribuan komik online gratis bahasa Indonesia. Filter genre, tipe komik, dan status rilis.',
    images: ['/logo.png'],
  },
  alternates: {
    canonical: `${BASE_URL}/comics`,
  },
};

export default function ComicsCatalogPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Katalog Komik KangBaca',
    description:
      'Daftar komik online terlengkap mencakup manga, manhwa, dan manhua berbahasa Indonesia.',
    url: `${BASE_URL}/comics`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: BASE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Katalog Komik',
          item: `${BASE_URL}/comics`,
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CatalogContent />
    </>
  );
}
