/**
 * Server component wrapper untuk halaman reader chapter.
 * Menyediakan generateMetadata (SEO) + JSON-LD.
 */
import type { Metadata } from 'next';
import ChapterReaderPage from './ChapterReaderPage';

interface Props {
  params: Promise<{ slug: string; chapterSlug: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterSlug } = await params;
  const chapterNum = chapterSlug.replace('chapter-', '');

  try {
    const { query } = await import('@/lib/db/mysql');
    const rows = await query<{ title: string; cover_url: string }[]>(
      `SELECT title, cover_url FROM comics WHERE slug = ? LIMIT 1`,
      [slug]
    );
    const comic = rows[0];
    if (comic) {
      const title = `${comic.title} Chapter ${chapterNum}`;
      return {
        title,
        description: `Baca ${comic.title} Chapter ${chapterNum} di KangBaca. Reader nyaman dengan mode webtoon vertikal.`,
        openGraph: {
          title,
          images: comic.cover_url ? [{ url: comic.cover_url, alt: comic.title }] : [],
          url: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
        },
        alternates: {
          canonical: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
        },
        // Halaman reader tidak perlu diindex
        robots: { index: false, follow: true },
      };
    }
  } catch {
    // MySQL offline
  }

  const readableTitle = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: `${readableTitle} Chapter ${chapterNum} – KangBaca`,
    robots: { index: false, follow: true },
    alternates: {
      canonical: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
    },
  };
}

export default function Page({ params }: Props) {
  return <ChapterReaderPage params={params} />;
}
