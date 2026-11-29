/**
 * Server component wrapper untuk halaman reader chapter.
 * Menyediakan generateMetadata (SEO) + JSON-LD (ComicIssue + Breadcrumbs)
 * yang di-index penuh oleh search engine untuk mendatangkan traffic organik chapter.
 */
import type { Metadata } from 'next';
import ChapterReaderPage from './ChapterReaderPage';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface Props {
  params: Promise<{ slug: string; chapterSlug: string }>;
}

interface ComicRow {
  title: string;
  cover_url: string;
  type?: string;
  author?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

async function fetchComicSummary(slug: string): Promise<ComicRow | null> {
  if (!isSupabaseAdminConfigured()) return null;

  try {
    const { data: rows } = await supabaseAdmin
      .from('comics')
      .select('title, cover_url, type, author')
      .eq('slug', slug)
      .limit(1);

    return (rows?.[0] as ComicRow) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapterSlug } = await params;
  const chapterNum = chapterSlug.replace('chapter-', '');
  const comic = await fetchComicSummary(slug);

  if (comic) {
    const title = `Baca ${comic.title} Chapter ${chapterNum} Bahasa Indonesia`;
    const description = `Baca komik ${comic.title} Chapter ${chapterNum} online bahasa Indonesia gratis di KangBaca. Mode baca vertikal webtoon mulus, gambar jernih, dan update chapter terbaru.`;
    const imageUrl = comic.cover_url || `${BASE_URL}/logo.png`;

    return {
      title,
      description,
      keywords: [
        `baca ${comic.title} chapter ${chapterNum}`,
        `${comic.title} ch ${chapterNum} bahasa indonesia`,
        `komik ${comic.title} chapter ${chapterNum}`,
        `${comic.title} chapter ${chapterNum} sub indo`,
        `baca komik ${comic.title}`,
      ],
      openGraph: {
        title,
        description,
        url: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
        siteName: 'KangBaca',
        locale: 'id_ID',
        type: 'article',
        images: [
          {
            url: imageUrl,
            width: 800,
            height: 1200,
            alt: `Cover ${comic.title} Chapter ${chapterNum}`,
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
        canonical: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
    };
  }

  // Fallback metadata dari slug
  const readableTitle = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const title = `Baca ${readableTitle} Chapter ${chapterNum} Bahasa Indonesia`;
  const description = `Baca ${readableTitle} Chapter ${chapterNum} gratis bahasa Indonesia di KangBaca. Update komik terbaru dengan tampilan reader modern.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
      siteName: 'KangBaca',
      locale: 'id_ID',
      type: 'article',
      images: [{ url: `${BASE_URL}/logo.png`, alt: `${readableTitle} Chapter ${chapterNum}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${BASE_URL}/logo.png`],
    },
    alternates: {
      canonical: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug, chapterSlug } = await params;
  const chapterNum = chapterSlug.replace('chapter-', '');
  const comic = await fetchComicSummary(slug);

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
        '@type': 'ComicIssue',
        '@id': `${BASE_URL}/comics/${slug}/${chapterSlug}#issue`,
        name: `${readableTitle} Chapter ${chapterNum}`,
        issueNumber: chapterNum,
        inLanguage: 'id-ID',
        isPartOf: {
          '@type': 'ComicSeries',
          name: readableTitle,
          url: `${BASE_URL}/comics/${slug}`,
        },
        image: comic?.cover_url || `${BASE_URL}/logo.png`,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${BASE_URL}/comics/${slug}/${chapterSlug}#breadcrumb`,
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
          {
            '@type': 'ListItem',
            position: 4,
            name: `Chapter ${chapterNum}`,
            item: `${BASE_URL}/comics/${slug}/${chapterSlug}`,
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
      <ChapterReaderPage params={params} />
    </>
  );
}
