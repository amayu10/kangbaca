import { NextRequest, NextResponse } from 'next/server';
import { Chapter } from '@/types/comic';
import { adminGuard } from '@/lib/auth/session';
import { deleteChapterRecord, saveChapter } from '@/lib/db/comics';

interface Context {
  params: Promise<{ id: string }>;
}

/** PATCH /api/chapters/[id] — perbarui chapter (admin). */
export async function PATCH(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;
  const chapter = (await request.json()) as Chapter;

  if (!chapter?.comic_id || !Number.isFinite(chapter?.chapter_number) || chapter.chapter_number <= 0) {
    return NextResponse.json(
      { success: false, error: 'Data chapter tidak valid.' },
      { status: 400 }
    );
  }

  try {
    await saveChapter({ ...chapter, id, pages: Array.isArray(chapter.pages) ? chapter.pages : [] });
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[PATCH /api/chapters/[id]] Database offline:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}

/** DELETE /api/chapters/[id] — hapus chapter (admin). */
export async function DELETE(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;

  try {
    await deleteChapterRecord(id);
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[DELETE /api/chapters/[id]] Database offline:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}
