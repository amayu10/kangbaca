import { Comic, Chapter } from '@/types/comic';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

export async function saveComic(comic: Comic): Promise<void> {
  if (!isSupabaseAdminConfigured()) {
    console.warn('[saveComic] Supabase belum dikonfigurasi. Lewati persistensi database.');
    return;
  }

  const { error: comicError } = await supabaseAdmin.from('comics').upsert(
    {
      id: comic.id,
      title: comic.title,
      slug: comic.slug,
      synopsis: comic.synopsis || '',
      cover_url: comic.cover_url,
      banner_url: comic.banner_url || null,
      author: comic.author || '',
      artist: comic.artist || '',
      type: comic.type,
      status: comic.status,
      rating: comic.rating ?? 0,
      views_count: comic.views_count ?? 0,
      latest_chapter: comic.latest_chapter ?? null,
    },
    { onConflict: 'id' }
  );

  if (comicError) {
    throw new Error(`[saveComic] Gagal menyimpan komik: ${comicError.message}`);
  }

  if (Array.isArray(comic.genres)) {
    // Hapus relasi genre lama
    await supabaseAdmin.from('comic_genres').delete().eq('comic_id', comic.id);

    if (comic.genres.length > 0) {
      const genreRows = comic.genres.map((genre) => ({
        comic_id: comic.id,
        genre_id: genre.id,
      }));
      const { error: genreError } = await supabaseAdmin.from('comic_genres').insert(genreRows);
      if (genreError) {
        console.warn('[saveComic] Gagal menyimpan relasi genre:', genreError.message);
      }
    }
  }
}

export async function deleteComicRecord(id: string): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;

  const { error } = await supabaseAdmin.from('comics').delete().eq('id', id);
  if (error) {
    throw new Error(`[deleteComicRecord] Gagal menghapus komik: ${error.message}`);
  }
}

export async function saveChapter(chapter: Chapter): Promise<void> {
  if (!isSupabaseAdminConfigured()) {
    console.warn('[saveChapter] Supabase belum dikonfigurasi. Lewati persistensi database.');
    return;
  }

  const { error: chapterError } = await supabaseAdmin.from('chapters').upsert(
    {
      id: chapter.id,
      comic_id: chapter.comic_id,
      chapter_number: chapter.chapter_number,
      title: chapter.title || null,
      pages: chapter.pages || [],
    },
    { onConflict: 'id' }
  );

  if (chapterError) {
    throw new Error(`[saveChapter] Gagal menyimpan chapter: ${chapterError.message}`);
  }

  await recalcLatestChapter(chapter.comic_id);
}

export async function deleteChapterRecord(id: string): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;

  const { data } = await supabaseAdmin
    .from('chapters')
    .select('comic_id')
    .eq('id', id)
    .single();

  const { error } = await supabaseAdmin.from('chapters').delete().eq('id', id);
  if (error) {
    throw new Error(`[deleteChapterRecord] Gagal menghapus chapter: ${error.message}`);
  }

  if (data?.comic_id) {
    await recalcLatestChapter(data.comic_id);
  }
}

async function recalcLatestChapter(comicId: string): Promise<void> {
  if (!isSupabaseAdminConfigured()) return;

  const { data: latest } = await supabaseAdmin
    .from('chapters')
    .select('chapter_number')
    .eq('comic_id', comicId)
    .order('chapter_number', { ascending: false })
    .limit(1);

  const maxNumber = latest && latest.length > 0 ? latest[0].chapter_number : null;

  await supabaseAdmin
    .from('comics')
    .update({ latest_chapter: maxNumber })
    .eq('id', comicId);
}
