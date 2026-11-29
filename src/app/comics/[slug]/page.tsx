/**
 * Server component wrapper untuk halaman detail komik.
 * Menyediakan generateMetadata (SEO) + JSON-LD structured data,
 * sementara halaman client tetap bekerja via StoreContext (localStorage + DB sync).
 */
import type { Metadata } from 'next';
import ComicDetailPage from './ComicDetailPage';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface Props {
  params: Promise<{ slug: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  if (isSupabaseAdminConfigured()) {
    try {
      const { data: rows } = await supabaseAdmin
        .from('comics')
        .select('title, synopsis, cover_url, author, type, status')
        .eq('slug', slug)
        .limit(1);

      const comic = rows?.[0];
      if (comic) {
        const title = `${comic.title} – Baca Komik ${comic.type ? comic.type.charAt(0).toUpperCase() + comic.type.slice(1) : 'Online'}`;
        const description = comic.synopsis
          ? comic.synopsis.slice(0, 160)
          : `Baca komik ${comic.title} oleh ${comic.author || 'penulis'} di KangBaca. ${comic.type || ''} ${comic.status || ''}.`;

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
      // Supabase offline — fallback ke metadata generik dari slug
    }
  }

  // Fallback SEO dari slug
  const readableTitle = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const title = `${readableTitle} – Baca Komik Online`;
  const description = `Baca komik ${readableTitle} online gratis di KangBaca. Gambar jernih, update cepat, bebas iklan mengganggu.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/comics/${slug}`,
      type: 'book',
      images: [{ url: '/logo.png', alt: readableTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/logo.png'],
    },
    alternates: {
      canonical: `${BASE_URL}/comics/${slug}`,
    },
  };
}

export default function Page({ params }: Props) {
  return <ComicDetailPage params={params} />;
}
