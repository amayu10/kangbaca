import type { MetadataRoute } from 'next';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

/**
 * Sitemap dinamis untuk KangBaca.
 * Mengambil data komik dari Supabase (jika tersedia) atau menggunakan data statis.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${BASE_URL}/comics`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/library`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/history`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];

  if (isSupabaseAdminConfigured()) {
    try {
      const { data: comics } = await supabaseAdmin
        .from('comics')
        .select('slug, updated_at')
        .order('updated_at', { ascending: false });

      if (comics && comics.length > 0) {
        const comicRoutes: MetadataRoute.Sitemap = comics.map((c) => ({
          url: `${BASE_URL}/comics/${c.slug}`,
          lastModified: new Date(c.updated_at),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }));

        return [...staticRoutes, ...comicRoutes];
      }
    } catch {
      // Abaikan jika Supabase tidak merespons
    }
  }

  return staticRoutes;
}
