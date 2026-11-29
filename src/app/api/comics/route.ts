import { NextRequest, NextResponse } from 'next/server';
import { Comic, Chapter, Genre } from '@/types/comic';
import { adminGuard } from '@/lib/auth/session';
import { saveComic } from '@/lib/db/comics';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

/**
 * GET /api/comics
 * Mengambil daftar komik, genre terkait, dan chapter dari Supabase API.
 * Jika Supabase belum aktif atau kosong, mengembalikan list kosong secara aman.
 */
export async function GET() {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ success: true, comics: [], chapters: [] });
  }

  try {
    // 1. Ambil semua komik
    const { data: comicRows, error: comicErr } = await supabaseAdmin
      .from('comics')
      .select('*')
      .order('rating', { ascending: false })
      .order('created_at', { ascending: false });

    if (comicErr || !comicRows || comicRows.length === 0) {
      if (comicErr) console.warn('[GET /api/comics] Supabase comicErr:', comicErr.message);
      return NextResponse.json({ success: true, comics: [], chapters: [] });
    }

    // 2. Ambil semua relasi genre
    const { data: genreRows, error: genreErr } = await supabaseAdmin
      .from('comic_genres')
      .select('comic_id, genres(id, name, slug)');

    if (genreErr) console.warn('[GET /api/comics] Supabase genreErr:', genreErr.message);

    const genresByComicId: Record<string, Genre[]> = {};
    for (const row of (genreRows || [])) {
      if (!row.comic_id) continue;
      if (!genresByComicId[row.comic_id]) {
        genresByComicId[row.comic_id] = [];
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = row.genres as any;
      if (g) {
        genresByComicId[row.comic_id].push({
          id: g.id,
          name: g.name,
          slug: g.slug,
        });
      }
    }

    // 3. Ambil semua chapter
    const { data: chapterRows, error: chapterErr } = await supabaseAdmin
      .from('chapters')
      .select('id, comic_id, chapter_number, title, pages, created_at')
      .order('chapter_number', { ascending: true });

    if (chapterErr) console.warn('[GET /api/comics] Supabase chapterErr:', chapterErr.message);

    const parsedChapters: Chapter[] = (chapterRows || []).map((ch) => ({
      id: ch.id,
      comic_id: ch.comic_id,
      chapter_number: Number(ch.chapter_number),
      title: ch.title || undefined,
      pages: Array.isArray(ch.pages)
        ? ch.pages
        : typeof ch.pages === 'string'
          ? JSON.parse(ch.pages)
          : [],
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
    console.warn('[GET /api/comics] Supabase error:', err);
    return NextResponse.json({ success: true, comics: [], chapters: [] });
  }
}

/**
 * POST /api/comics
 * Upsert metadata komik + relasi genre ke Supabase. Hanya administrator.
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
    console.warn('[POST /api/comics] Supabase error, perubahan hanya tersimpan lokal:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}
