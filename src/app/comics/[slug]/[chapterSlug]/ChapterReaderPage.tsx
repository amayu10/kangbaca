'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import ReaderEngine from '@/components/reader/ReaderEngine';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function ChapterReaderPage({ params: _params }: { params?: Promise<{ slug: string; chapterSlug: string }> }) {
  const params = useParams();
  const slug = params?.slug as string;
  const chapterParam = (params?.chapterSlug as string) || '';

  const { comics, chapters, isInitialized } = useStore();

  if (!isInitialized) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 36, height: 36, border: '3px solid #222', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const comic = comics.find((c) => c.slug === slug);

  // Extract chapter number from slug (e.g. 'chapter-1' -> 1, or '1' -> 1)
  // Gunakan regex yang lebih ketat untuk menghindari NaN
  const rawNum = chapterParam.replace(/^chapter-/i, '');
  const chapterNumber = /^\d+(\.\d+)?$/.test(rawNum) ? parseFloat(rawNum) : NaN;

  const comicChapters = chapters.filter((ch) => ch.comic_id === comic?.id);
  const chapter = Number.isFinite(chapterNumber)
    ? comicChapters.find((ch) => ch.chapter_number === chapterNumber)
    : undefined;

  if (!comic || !chapter) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', gap: 12 }}>
        <h2 className="empty-title" style={{ fontSize: 12, fontWeight: 800, color: '#fff', margin: 0 }}>Chapter Tidak Ditemukan</h2>
        <p className="empty-sub" style={{ fontSize: 10, color: '#666', margin: 0, maxWidth: 340 }}>
          {Number.isFinite(chapterNumber)
            ? `Chapter ${chapterNumber} untuk komik ini belum tersedia atau sudah dipindahkan.`
            : 'Chapter tidak valid.'}
        </p>
        <Link
          href={comic ? `/comics/${comic.slug}` : '/comics'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            borderRadius: 6,
            background: '#fff',
            color: '#000',
            fontSize: 10,
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={13} />
          <span>Kembali ke Detail Komik</span>
        </Link>
      </div>
    );
  }

  return <ReaderEngine comic={comic} chapter={chapter} allChapters={comicChapters} />;
}
