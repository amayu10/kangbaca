import { NextRequest, NextResponse } from 'next/server';
import { Comic, Chapter, Genre } from '@/types/comic';
import { adminGuard } from '@/lib/auth/session';
import { saveComic } from '@/lib/db/comics';

/**
 * GET /api/comics
 * Mengambil daftar komik, genre terkait, dan chapter langsung dari MySQL (Laragon).
 * Jika MySQL sedang tidak aktif, mengembalikan list kosong secara aman.
 */
export async function GET() {
  try {
    const { query } = await import('@/lib/db/mysql');

    // 1. Ambil semua komik
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const comicRows = await query<any[]>(
      `SELECT id, title, slug, synopsis, cover_url, banner_url, author, artist,
              type, status, CAST(rating AS DOUBLE) as rating, CAST(views_count AS UNSIGNED) as views_count,
              CAST(latest_chapter AS DOUBLE) as latest_chapter,
              DATE_FORMAT(updated_at, '%Y-%m-%dT%H:%i:%s.000Z') as updated_at,
              DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') as created_at
       FROM comics
       ORDER BY rating DESC, created_at DESC`
    );

    if (!comicRows || comicRows.length === 0) {
      return NextResponse.json({ success: true, comics: [], chapters: [] });
    }

    // 2. Ambil semua relasi genre
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const genreRows = await query<any[]>(
      `SELECT cg.comic_id, g.id, g.name, g.slug
       FROM comic_genres cg
       JOIN genres g ON cg.genre_id = g.id`
    );

    const genresByComicId: Record<string, Genre[]> = {};
    for (const row of genreRows) {
      if (!genresByComicId[row.comic_id]) {
        genresByComicId[row.comic_id] = [];
      }
      genresByComicId[row.comic_id].push({
        id: row.id,
        name: row.name,
        slug: row.slug,
      });
    }

    // 3. Ambil semua chapter
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chapterRows = await query<any[]>(
      `SELECT id, comic_id, CAST(chapter_number AS DOUBLE) as chapter_number,
              title, pages,
              DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') as created_at
       FROM chapters
       ORDER BY chapter_number ASC`
    );

    const parsedChapters: Chapter[] = (chapterRows || []).map((ch) => ({
      id: ch.id,
      comic_id: ch.comic_id,
      chapter_number: Number(ch.chapter_number),
      title: ch.title || undefined,
      pages: typeof ch.pages === 'string' ? JSON.parse(ch.pages) : ch.pages || [],
      created_at: ch.created_at || new Date().toISOString(),
    }));

    // 4. Susun struktur Comic lengkap
    const comics: Comic[] = comicRows.map((c) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      synopsis: c.synopsis || '',
      cover_url: c.cover_url,
      banner_url: c.banner_url || undefined,
      author: c.author || '',
      artist: c.artist || '',
      type: c.type || 'manhwa',
      status: c.status || 'ongoing',
      rating: Number(c.rating) || 0,
      views_count: Number(c.views_count) || 0,
      latest_chapter: c.latest_chapter != null ? Number(c.latest_chapter) : undefined,
      genres: genresByComicId[c.id] || [],
      updated_at: c.updated_at || new Date().toISOString(),
      created_at: c.created_at || new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      comics,
      chapters: parsedChapters,
    });
  } catch (err) {
    console.warn('[GET /api/comics] MySQL offline atau error:', err);
    return NextResponse.json({ success: true, comics: [], chapters: [] });
  }
}

/**
 * POST /api/comics
 * Upsert metadata komik + relasi genre ke MySQL. Hanya administrator.
 */
export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const comic = (await request.json()) as Comic;

  if (!comic?.id || !comic?.title?.trim() || !comic?.slug?.trim() || !comic?.cover_url) {
    return NextResponse.json(
      { success: false, error: 'Data komik tidak lengkap (id, judul, slug, cover wajib ada).' },
      { status: 400 }
    );
  }

  try {
    await saveComic(comic);
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[POST /api/comics] MySQL offline, perubahan hanya tersimpan lokal:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}
