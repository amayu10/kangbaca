export async function uploadChapterImage(
  file: Blob,
  comicId: string,
  chapterNumber: number,
  index: number
): Promise<string> {
  const form = new FormData();
  form.append('file', file, `page-${index}.webp`);
  form.append('comicId', comicId);
  form.append('chapterNumber', String(chapterNumber));
  form.append('index', String(index));

  const response = await fetch('/api/upload', { method: 'POST', body: form });
  const data = (await response.json().catch(() => null)) as { success?: boolean; url?: string; error?: string } | null;

  if (!response.ok || !data?.success || !data.url) {
    throw new Error(data?.error || 'Gagal mengunggah gambar ke server.');
  }
  return data.url;
}
