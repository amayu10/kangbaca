import { NextRequest, NextResponse } from 'next/server';
import { Chapter } from '@/types/comic';
import { adminGuard } from '@/lib/auth/session';
import { saveChapter } from '@/lib/db/comics';

/** POST /api/chapters — simpan / ganti chapter (admin). */
export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const chapter = (await request.json()) as Chapter;

  if (!chapter?.id || !chapter?.comic_id || !Number.isFinite(chapter?.chapter_number) || chapter.chapter_number <= 0) {
    return NextResponse.json(
      { success: false, error: 'Data chapter tidak valid (id, comic_id, dan nomor chapter wajib ada).' },
      { status: 400 }
    );
  }

  try {
    await saveChapter({ ...chapter, pages: Array.isArray(chapter.pages) ? chapter.pages : [] });
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[POST /api/chapters] Database offline, chapter hanya tersimpan lokal:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}
