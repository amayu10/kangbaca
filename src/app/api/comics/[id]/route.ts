import { NextRequest, NextResponse } from 'next/server';
import { Comic } from '@/types/comic';
import { adminGuard } from '@/lib/auth/session';
import { deleteComicRecord, saveComic } from '@/lib/db/comics';

interface Context {
  params: Promise<{ id: string }>;
}

/** PATCH /api/comics/[id] — perbarui metadata komik (admin). */
export async function PATCH(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;
  const comic = (await request.json()) as Comic;

  if (!comic?.title?.trim() || !comic?.slug?.trim() || !comic?.cover_url) {
    return NextResponse.json(
      { success: false, error: 'Data komik tidak lengkap (judul, slug, cover wajib ada).' },
      { status: 400 }
    );
  }

  try {
    await saveComic({ ...comic, id });
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[PATCH /api/comics/[id]] Database offline, perubahan hanya tersimpan lokal:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}

/** DELETE /api/comics/[id] — hapus komik beserta chapter (admin). */
export async function DELETE(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;

  try {
    await deleteComicRecord(id);
    return NextResponse.json({ success: true, persisted: true });
  } catch (err) {
    console.warn('[DELETE /api/comics/[id]] Database offline:', err);
    return NextResponse.json({ success: true, persisted: false });
  }
}
