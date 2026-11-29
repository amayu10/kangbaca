import type { MetadataRoute } from 'next';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

/**
 * Sitemap dinamis untuk KangBaca.
 * Mengambil seluruh data komik dan chapter dari Supabase untuk di-index oleh Google.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/comics`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  if (!isSupabaseAdminConfigured()) {
    return staticRoutes;
  }

  try {
    // 1. Ambil seluruh komik aktif
    const { data: comics } = await supabaseAdmin
      .from('comics')
      .select('id, slug, updated_at')
      .order('updated_at', { ascending: false });

    if (!comics || comics.length === 0) {
      return staticRoutes;
    }

    const comicRoutes: MetadataRoute.Sitemap = comics.map((c) => ({
      url: `${BASE_URL}/comics/${c.slug}`,
      lastModified: new Date(c.updated_at),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));

    // 2. Ambil seluruh chapter
    const { data: chapters } = await supabaseAdmin
      .from('chapters')
      .select('comic_id, chapter_number, created_at')
      .order('created_at', { ascending: false });

    const comicMap = new Map<string, string>();
    for (const c of comics) {
      comicMap.set(c.id, c.slug);
    }

    const chapterRoutes: MetadataRoute.Sitemap = [];
    for (const ch of (chapters || [])) {
      const slug = comicMap.get(ch.comic_id);
      if (!slug) continue;

      chapterRoutes.push({
        url: `${BASE_URL}/comics/${slug}/chapter-${ch.chapter_number}`,
        lastModified: new Date(ch.created_at),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      });
    }

    return [...staticRoutes, ...comicRoutes, ...chapterRoutes];
  } catch (err) {
    console.warn('[sitemap] Gagal mengambil data dinamis dari Supabase:', err);
    return staticRoutes;
  }
}
