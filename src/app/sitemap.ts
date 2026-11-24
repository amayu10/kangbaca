import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kangbaca.com';

/**
 * Sitemap dinamis untuk KangBaca.
 * Mengambil data komik dari MySQL (jika tersedia) atau menggunakan data statis.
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

  // Ambil data komik dari DB untuk sitemap dinamis
  try {
    const { query } = await import('@/lib/db/mysql');
    const comics = await query<{ slug: string; updated_at: string }[]>(
      `SELECT slug, DATE_FORMAT(updated_at, '%Y-%m-%dT%H:%i:%s.000Z') as updated_at
       FROM comics ORDER BY updated_at DESC`
    );

    const comicRoutes: MetadataRoute.Sitemap = comics.map((c) => ({
      url: `${BASE_URL}/comics/${c.slug}`,
      lastModified: new Date(c.updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...comicRoutes];
  } catch {
    // MySQL tidak aktif — kembalikan hanya static routes
    return staticRoutes;
  }
}
