'use client';

import React from 'react';
import { useParams, notFound } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import ComicDetailView from '@/components/ComicDetailView';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function ComicDetailPage({ params: _params }: { params?: Promise<{ slug: string }> }) {
  const params = useParams();
  const slug = params?.slug as string;
  const { comics, chapters, isInitialized } = useStore();

  // Tunggu store selesai load dari localStorage + DB sync
  if (!isInitialized) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 36, height: 36, border: '3px solid #222', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const comic = comics.find((c) => c.slug === slug);

  if (!comic) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center', gap: 12 }}>
        <h2 className="empty-title" style={{ fontSize: 12, fontWeight: 800, color: '#fff', margin: 0 }}>Komik Tidak Ditemukan</h2>
        <p className="empty-sub" style={{ fontSize: 10, color: '#666', margin: 0, maxWidth: 340 }}>
          Komik dengan tautan ini tidak tersedia atau sudah dihapus.
        </p>
        <Link
          href="/comics"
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
          <span>Kembali ke Katalog</span>
        </Link>
      </div>
    );
  }

  const comicChapters = chapters.filter((ch) => ch.comic_id === comic.id);

  return <ComicDetailView comic={comic} chapters={comicChapters} />;
}
