import { Comic, Chapter } from '@/types/comic';
import { query } from './mysql';

export async function saveComic(comic: Comic): Promise<void> {
  await query(
    `INSERT INTO comics
       (id, title, slug, synopsis, cover_url, banner_url, author, artist, type, status,
        rating, views_count, latest_chapter, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       slug = VALUES(slug),
       synopsis = VALUES(synopsis),
       cover_url = VALUES(cover_url),
       banner_url = VALUES(banner_url),
       author = VALUES(author),
       artist = VALUES(artist),
       type = VALUES(type),
       status = VALUES(status),
       rating = VALUES(rating),
       views_count = VALUES(views_count),
       latest_chapter = VALUES(latest_chapter),
       updated_at = NOW()`,
    [
      comic.id,
      comic.title,
      comic.slug,
      comic.synopsis || '',
      comic.cover_url,
      comic.banner_url || null,
      comic.author || '',
      comic.artist || '',
      comic.type,
      comic.status,
      comic.rating ?? 0,
      comic.views_count ?? 0,
      comic.latest_chapter ?? null,
    ]
  );

  if (Array.isArray(comic.genres)) {
    await query('DELETE FROM comic_genres WHERE comic_id = ?', [comic.id]);
    if (comic.genres.length > 0) {
      const placeholders = comic.genres.map(() => '(?, ?)').join(', ');
      const params = comic.genres.flatMap((genre) => [comic.id, genre.id]);
      await query(
        `INSERT IGNORE INTO comic_genres (comic_id, genre_id) VALUES ${placeholders}`,
        params
      );
    }
  }
}

export async function deleteComicRecord(id: string): Promise<void> {
  await query('DELETE FROM comics WHERE id = ?', [id]);
}

export async function saveChapter(chapter: Chapter): Promise<void> {
  await query(
    `INSERT INTO chapters (id, comic_id, chapter_number, title, pages)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       comic_id = VALUES(comic_id),
       chapter_number = VALUES(chapter_number),
       title = VALUES(title),
       pages = VALUES(pages)`,
    [
      chapter.id,
      chapter.comic_id,
      chapter.chapter_number,
      chapter.title || null,
      JSON.stringify(chapter.pages || []),
    ]
  );
  await recalcLatestChapter(chapter.comic_id);
}

export async function deleteChapterRecord(id: string): Promise<void> {
  const rows = await query<{ comic_id: string }[]>(
    'SELECT comic_id FROM chapters WHERE id = ? LIMIT 1',
    [id]
  );
  await query('DELETE FROM chapters WHERE id = ?', [id]);
  if (rows[0]?.comic_id) await recalcLatestChapter(rows[0].comic_id);
}

async function recalcLatestChapter(comicId: string): Promise<void> {
  await query(
    `UPDATE comics
     SET latest_chapter = (SELECT MAX(chapter_number) FROM chapters WHERE comic_id = ?),
         updated_at = NOW()
     WHERE id = ?`,
    [comicId, comicId]
  );
}
