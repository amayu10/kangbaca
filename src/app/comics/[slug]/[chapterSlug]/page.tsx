'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import ReaderEngine from '@/components/reader/ReaderEngine';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function ChapterReaderPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const chapterParam = (params?.chapterSlug as string) || '';

  const { comics, chapters } = useStore();

  const comic = comics.find((c) => c.slug === slug);

  // Extract chapter number from slug (e.g. 'chapter-1' -> 1, or '1' -> 1)
  const chapterNumber = parseFloat(chapterParam.replace('chapter-', ''));

  const comicChapters = chapters.filter((ch) => ch.comic_id === comic?.id);
  const chapter = comicChapters.find((ch) => ch.chapter_number === chapterNumber);

  if (!comic || !chapter) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', gap: 12 }}>
        <h2 className="empty-title" style={{ fontSize: 12, fontWeight: 800, color: '#fff', margin: 0 }}>Chapter Tidak Ditemukan</h2>
        <p className="empty-sub" style={{ fontSize: 10, color: '#666', margin: 0, maxWidth: 340 }}>
          Chapter {chapterNumber || ''} untuk komik ini belum tersedia atau sudah dipindahkan.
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
