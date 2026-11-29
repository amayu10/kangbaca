/**
 * Server component wrapper untuk halaman detail komik.
 * Menyediakan generateMetadata (SEO) + JSON-LD structured data (ComicSeries + Breadcrumbs).
 */
import type { Metadata } from 'next';
import ComicDetailPage from './ComicDetailPage';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface Props {
  params: Promise<{ slug: string }>;
}

interface ComicMetaRow {
  title: string;
  synopsis: string;
  cover_url: string;
  banner_url?: string;
  author: string;
  artist?: string;
  type: string;
  status: string;
  rating?: number;
  views_count?: number;
  latest_chapter?: number;
  updated_at?: string;
  created_at?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

async function fetchComicBySlug(slug: string): Promise<ComicMetaRow | null> {
  if (!isSupabaseAdminConfigured()) return null;

  try {
    const { data: rows } = await supabaseAdmin
      .from('comics')
      .select(
        'title, synopsis, cover_url, banner_url, author, artist, type, status, rating, views_count, latest_chapter, updated_at, created_at'
      )
      .eq('slug', slug)
      .limit(1);

    return (rows?.[0] as ComicMetaRow) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const comic = await fetchComicBySlug(slug);

  if (comic) {
    const typeLabel = comic.type
      ? comic.type.charAt(0).toUpperCase() + comic.type.slice(1)
      : 'Komik';

    const title = `${comic.title} Bahasa Indonesia – Baca ${typeLabel} Online`;
    const cleanSynopsis = comic.synopsis ? comic.synopsis.replace(/\s+/g, ' ').trim() : '';
    const description = cleanSynopsis
      ? cleanSynopsis.slice(0, 160)
      : `Baca ${comic.type || 'komik'} ${comic.title} karya ${comic.author || 'penulis'} online bahasa Indonesia di KangBaca. Status: ${comic.status || 'ongoing'}, update chapter tercepat.`;

    const imageUrl = comic.banner_url || comic.cover_url || `${BASE_URL}/logo.png`;

    return {
      title,
      description,
      keywords: [
        `baca ${comic.title}`,
        `${comic.title} bahasa indonesia`,
        `${comic.title} sub indo`,
        `komik ${comic.title}`,
        `${comic.type} ${comic.title}`,
        `${comic.title} chapter terbaru`,
        `baca ${comic.type} online`,
      ],
      openGraph: {
        title,
        description,
        url: `${BASE_URL}/comics/${slug}`,
        siteName: 'KangBaca',
        locale: 'id_ID',
        type: 'book',
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: `Cover komik ${comic.title}`,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [imageUrl],
      },
      alternates: {
        canonical: `${BASE_URL}/comics/${slug}`,
      },
    };
  }

  // Fallback SEO dari slug jika database offline / tidak ada record
  const readableTitle = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const title = `${readableTitle} Bahasa Indonesia – Baca Komik Online`;
  const description = `Baca komik ${readableTitle} online gratis bahasa Indonesia di KangBaca. Gambar jernih, update cepat, bebas iklan mengganggu.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/comics/${slug}`,
      siteName: 'KangBaca',
      locale: 'id_ID',
      type: 'book',
      images: [{ url: `${BASE_URL}/logo.png`, alt: readableTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${BASE_URL}/logo.png`],
    },
    alternates: {
      canonical: `${BASE_URL}/comics/${slug}`,
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const comic = await fetchComicBySlug(slug);

  const readableTitle =
    comic?.title ||
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ComicSeries',
        '@id': `${BASE_URL}/comics/${slug}#series`,
        name: readableTitle,
        url: `${BASE_URL}/comics/${slug}`,
        description:
          comic?.synopsis ||
          `Baca komik ${readableTitle} online gratis bahasa Indonesia di KangBaca.`,
        image: comic?.cover_url || `${BASE_URL}/logo.png`,
        inLanguage: 'id-ID',
        author: {
          '@type': 'Person',
          name: comic?.author || 'Unknown',
        },
        genre: comic?.type ? [comic.type] : ['Manga'],
        ...(comic?.rating
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(comic.rating) || 5,
                bestRating: '5',
                worstRating: '1',
                ratingCount: Math.max(1, Math.floor((comic.views_count || 50) / 5)),
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${BASE_URL}/comics/${slug}#breadcrumb`,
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
          {
            '@type': 'ListItem',
            position: 3,
            name: readableTitle,
            item: `${BASE_URL}/comics/${slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ComicDetailPage params={params} />
    </>
  );
}
