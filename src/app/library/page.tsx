'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import { Bookmark, Compass } from 'lucide-react';
import ComicCard from '@/components/ComicCard';
import AuthRequired from '@/components/auth/AuthRequired';

export default function LibraryPage() {
  const { bookmarks, comics, getProgress, currentUser, isInitialized } = useStore();
  const [tab, setTab] = useState<'all' | 'ongoing' | 'completed'>('all');

  const bookmarkedComics = comics.filter(c => bookmarks.some(b => b.comic_id === c.id));
  const filtered = bookmarkedComics.filter(c => tab === 'all' || c.status === tab);

  const tabBtn = (active: boolean): React.CSSProperties => ({
    padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
    background: active ? '#fff' : 'transparent', color: active ? '#000' : '#777',
    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
  });

  if (!isInitialized) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="animate-spin" style={{ width: 28, height: 28, border: '2px solid #333', borderTopColor: '#fff', borderRadius: '50%' }} />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <AuthRequired
        title="Masuk untuk Melihat Pustaka"
        description="Pustaka menyimpan komik favorit Anda di akun. Masuk atau daftar untuk mulai menandai komik."
      />
    );
  }

  return (
    <div className="container-page" style={{ paddingTop: 24, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid #1a1a1a' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Bookmark size={18} color="#fff" fill="#fff" />
            <h1 className="page-heading" style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>Pustaka Saya</h1>
          </div>
          <p className="page-sub" style={{ fontSize: 13, color: '#777', margin: 0 }}>Komik favorit yang Anda simpan · {bookmarkedComics.length} Komik</p>
        </div>
        <div style={{ display: 'flex', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: 8, padding: 3, gap: 2 }}>
          <button onClick={() => setTab('all')} className="filter-pill" style={tabBtn(tab === 'all')}>Semua ({bookmarkedComics.length})</button>
          <button onClick={() => setTab('ongoing')} className="filter-pill" style={tabBtn(tab === 'ongoing')}>Ongoing</button>
          <button onClick={() => setTab('completed')} className="filter-pill" style={tabBtn(tab === 'completed')}>Tamat</button>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="comic-grid">
          {filtered.map(c => {
            const lastRead = getProgress(c.id)?.chapter?.chapter_number ?? 0;
            const hasNew = (c.latest_chapter || 0) > lastRead;
            return (
              <div key={c.id} style={{ position: 'relative' }}>
                <ComicCard comic={c} />
                {hasNew && (
                  <div style={{ position: 'absolute', top: 6, left: 6, zIndex: 20, pointerEvents: 'none' }}>
                    <span className="badge" style={{ display: 'flex', alignItems: 'center', gap: 3, background: '#16a34a', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 6px', borderRadius: 3, textTransform: 'uppercase' }}>
                      Baru
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ padding: '60px 20px', textAlign: 'center', background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 12 }}>
          <Bookmark size={36} color="#222" style={{ marginBottom: 12 }} />
          <div className="empty-title" style={{ fontSize: 16, fontWeight: 800, color: '#fff', marginBottom: 6 }}>Pustaka Masih Kosong</div>
          <p className="empty-sub" style={{ fontSize: 13, color: '#666', maxWidth: 340, margin: '0 auto 18px', lineHeight: 1.6 }}>
            Simpan komik favorit dengan menekan ikon bookmark pada kartu komik.
          </p>
          <Link href="/comics" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: '#fff', color: '#000', borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
            <Compass size={14} />Jelajahi Katalog
          </Link>
        </div>
      )}
    </div>
  );
}
