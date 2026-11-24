/**
 * Server component wrapper untuk halaman detail komik.
 * Menyediakan generateMetadata (SEO) + JSON-LD structured data,
 * sementara halaman client tetap bekerja via StoreContext (localStorage + DB sync).
 */
import type { Metadata } from 'next';
import ComicDetailPage from './ComicDetailPage';

interface Props {
  params: Promise<{ slug: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const { query } = await import('@/lib/db/mysql');
    const rows = await query<{
      title: string;
      synopsis: string;
      cover_url: string;
      author: string;
      type: string;
      status: string;
    }[]>(
      `SELECT title, synopsis, cover_url, author, type, status FROM comics WHERE slug = ? LIMIT 1`,
      [slug]
    );

    const comic = rows[0];
    if (comic) {
      const title = `${comic.title} – Baca Komik ${comic.type.charAt(0).toUpperCase() + comic.type.slice(1)} Online`;
      const description = comic.synopsis
        ? comic.synopsis.slice(0, 160)
        : `Baca komik ${comic.title} oleh ${comic.author} di KangBaca. ${comic.type} ${comic.status}.`;

      return {
        title,
        description,
        openGraph: {
          title,
          description,
          url: `${BASE_URL}/comics/${slug}`,
          type: 'book',
          images: comic.cover_url
            ? [{ url: comic.cover_url, alt: comic.title }]
            : [{ url: '/logo.png', alt: 'KangBaca' }],
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: comic.cover_url ? [comic.cover_url] : ['/logo.png'],
        },
        alternates: {
          canonical: `${BASE_URL}/comics/${slug}`,
        },
      };
    }
  } catch {
    // MySQL offline — fallback ke metadata generik dari slug
  }

  // Fallback SEO dari slug
  const readableTitle = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: `${readableTitle} – Baca Komik Online`,
    description: `Baca komik ${readableTitle} lengkap di KangBaca. Platform komik digital terbaik.`,
    alternates: {
      canonical: `${BASE_URL}/comics/${slug}`,
    },
  };
}

export default function Page({ params }: Props) {
  return <ComicDetailPage params={params} />;
}
