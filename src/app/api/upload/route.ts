import crypto from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { adminGuard } from '@/lib/auth/session';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const MAX_FILE_BYTES = 20 * 1024 * 1024;

function sanitizeSegment(value: string, fallback: string): string {
  const safe = value.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  return safe || fallback;
}

/** POST /api/upload — simpan satu halaman chapter (admin). */
export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const form = await request.formData();
  const file = form.get('file');
  const comicId = String(form.get('comicId') || '');
  const chapterNumber = String(form.get('chapterNumber') || '0').replace(/[^0-9.]/g, '') || '0';
  const index = Number(form.get('index') || 0);
  const kind = String(form.get('kind') || 'chapter');

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: 'File gambar tidak ditemukan.' }, { status: 400 });
  }
  if (!MIME_EXTENSIONS[file.type]) {
    return NextResponse.json(
      { success: false, error: 'Format gambar harus WebP, JPEG, atau PNG.' },
      { status: 415 }
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { success: false, error: 'Ukuran gambar melebihi batas 20 MB.' },
      { status: 413 }
    );
  }

  const safeComicId = sanitizeSegment(comicId, 'unknown-comic');
  const extension = MIME_EXTENSIONS[file.type];
  const isCover = kind === 'cover';
  const folder = isCover
    ? path.join('public', 'uploads', safeComicId, 'cover')
    : path.join('public', 'uploads', safeComicId, `ch-${chapterNumber}`);
  const order = Number.isFinite(index) ? String(Math.max(0, Math.trunc(index))).padStart(3, '0') : '000';
  const filename = isCover
    ? `cover-${crypto.randomUUID().slice(0, 8)}.${extension}`
    : `${order}-${crypto.randomUUID().slice(0, 8)}.${extension}`;

  try {
    const absoluteFolder = path.join(process.cwd(), folder);
    await mkdir(absoluteFolder, { recursive: true });
    await writeFile(path.join(absoluteFolder, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({
      success: true,
      url: `/api/uploads/${safeComicId}/${isCover ? 'cover' : `ch-${chapterNumber}`}/${filename}`,
    });
  } catch (err) {
    console.error('[POST /api/upload] Gagal menyimpan file:', err);
    return NextResponse.json(
      { success: false, error: 'Gagal menyimpan gambar ke server.' },
      { status: 500 }
    );
  }
}
