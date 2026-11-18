'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import { History, BookOpen, Clock, Trash2, ArrowRight } from 'lucide-react';
import { formatDateTime } from '@/lib/utils/format';
import AuthRequired from '@/components/auth/AuthRequired';

export default function HistoryPage() {
  const { readingHistory, comics, clearReadingHistory, currentUser, isInitialized } = useStore();

  const typeColor: Record<string, string> = { manhwa: '#C9A227', manga: '#C9A227', manhua: '#C9A227' };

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
        title="Masuk untuk Melihat Riwayat"
        description="Riwayat baca tersimpan di akun Anda. Masuk atau daftar untuk melanjutkan bacaan dari posisi terakhir."
      />
    );
  }

  return (
    <div className="container-page" style={{ paddingTop: 20, paddingBottom: 40, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid #1a1a1a', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 32, height: 32, background: '#141414', border: '1px solid #282828', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <History size={16} color="#fff" />
            </div>
            <h1 className="page-heading" style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>Riwayat Baca</h1>
          </div>
          <p className="page-sub" style={{ fontSize: 13, color: '#777', margin: 0 }}>
            Daftar komik yang baru saja Anda buka beserta progres persentase membaca
          </p>
        </div>

        {readingHistory.length > 0 && (
          <button
            type="button"
            onClick={clearReadingHistory}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              background: '#141414',
              border: '1px solid #333',
              borderRadius: 6,
              color: '#ff6b6b',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.background = '#2a1515';
              el.style.borderColor = '#ff4d4f';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.background = '#141414';
              el.style.borderColor = '#333';
            }}
          >
            <Trash2 size={12} />
            Hapus Semua Riwayat
          </button>
        )}
      </div>

      {/* History List */}
      {readingHistory.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {readingHistory.map((item) => {
            const comic = item.comic || comics.find((c) => c.id === item.comic_id);
            if (!comic) return null;

            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 14,
                  background: '#0d0d0d',
                  border: '1px solid #1a1a1a',
                  borderRadius: 10,
                  gap: 14,
                  flexWrap: 'wrap',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = '#333')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = '#1a1a1a')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 240, flex: 1 }}>
                  <Link href={`/comics/${comic.slug}`} style={{ flexShrink: 0 }}>
                    <img
                      src={comic.cover_url}
                      alt={comic.title}
                      style={{ width: 56, height: 76, objectFit: 'cover', borderRadius: 6, border: '1px solid #282828' }}
                    />
                  </Link>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        className="badge"
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          background: typeColor[comic.type] || '#C9A227',
                          color: '#141005',
                          padding: '2px 6px',
                          borderRadius: 3,
                        }}
                      >
                        {comic.type}
                      </span>
                      <span className="micro-text" style={{ fontSize: 11, color: '#666', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} />
                        {formatDateTime(item.updated_at)}
                      </span>
                    </div>

                    <Link href={`/comics/${comic.slug}`} style={{ textDecoration: 'none' }}>
                      <div className="comic-card-title" style={{ fontSize: 14, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {comic.title}
                      </div>
                    </Link>

                    <div className="comic-card-meta" style={{ fontSize: 12, color: '#aaa', fontWeight: 500 }}>
                      Chapter {item.chapter?.chapter_number || 1}
                    </div>

                    {/* Progress Bar */}
                    <div style={{ width: '100%', maxWidth: 220, background: '#1a1a1a', height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 }}>
                      <div
                        style={{
                          height: '100%',
                          background: '#ffffff',
                          width: `${item.progress_percentage}%`,
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Continue button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Link
                    href={`/comics/${comic.slug}/chapter-${item.chapter?.chapter_number || 1}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 16px',
                      background: '#ffffff',
                      color: '#000000',
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 700,
                      textDecoration: 'none',
                      boxShadow: '0 2px 8px rgba(255,255,255,0.1)',
                      transition: 'transform 0.15s, opacity 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                  >
                    <BookOpen size={13} />
                    <span>Lanjutkan ({item.progress_percentage}%)</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ padding: '60px 20px', textAlign: 'center', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12 }}>
          <History size={36} color="#333" style={{ marginBottom: 12 }} />
          <h3 className="empty-title" style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 6px' }}>Belum Ada Riwayat Membaca</h3>
          <p className="empty-sub" style={{ fontSize: 13, color: '#666', maxWidth: 400, margin: '0 auto 18px', lineHeight: 1.6 }}>
            Saat Anda membuka dan membaca chapter komik, sistem akan otomatis mencatat posisi scroll dan progres membaca Anda di sini.
          </p>
          <Link
            href="/comics"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 22px',
              background: '#ffffff',
              color: '#000000',
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <BookOpen size={14} />
            Mulai Jelajah Komik
          </Link>
        </div>
      )}
    </div>
  );
}
