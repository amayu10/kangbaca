/**
 * Server component wrapper untuk halaman reader chapter.
 * Menyediakan generateMetadata (SEO) + JSON-LD.
 */
import type { Metadata } from 'next';
import ChapterReaderPage from './ChapterReaderPage';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface Props {
  params: Promise<{ slug: string; chapterSlug: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterSlug } = await params;
  const chapterNum = chapterSlug.replace('chapter-', '');

  if (isSupabaseAdminConfigured()) {
    try {
      const { data: rows } = await supabaseAdmin
        .from('comics')
        .select('title, cover_url')
        .eq('slug', slug)
        .limit(1);

      const comic = rows?.[0];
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
          robots: { index: false, follow: true },
        };
      }
    } catch {
      // Supabase offline
    }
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
