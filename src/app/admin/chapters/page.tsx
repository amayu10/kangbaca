'use client';

import React, { useState } from 'react';
import { useStore } from '@/lib/data/StoreContext';
import ComicFormModal from '@/components/admin/ComicFormModal';
import ComicChaptersManager from '@/components/admin/ComicChaptersManager';
import { Comic } from '@/types/comic';

export default function AdminChaptersPage() {
  const { comics, chapters } = useStore();
  const [selectedComicId, setSelectedComicId] = useState(comics[0]?.id || '');
  const [editingComic, setEditingComic] = useState<Comic | null>(null);

  const selectedComic = comics.find((c) => c.id === selectedComicId) || comics[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0 }}>Chapter</h1>
        <p style={{ fontSize: 12, color: '#777', margin: '4px 0 0' }}>{chapters.length} chapter terpublikasi · pilih komik lalu kelola isinya</p>
      </div>

      {/* Comic Switcher */}
      <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, padding: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.04em' }}>
          Pilih Komik Target untuk Dikelola:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {comics.map((c) => {
            const count = chapters.filter((ch) => ch.comic_id === c.id).length;
            const isSelected = selectedComic?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedComicId(c.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  background: isSelected ? '#1c1c1c' : '#111111',
                  border: `1px solid ${isSelected ? '#ffffff' : '#222222'}`,
                  borderRadius: 8,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
              >
                <img src={c.cover_url} alt={c.title} style={{ width: 34, height: 46, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                  <div style={{ fontSize: 10, color: '#888', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ textTransform: 'uppercase', color: '#60a5fa' }}>{c.type}</span>
                    <span>·</span>
                    <span>{count} chapter</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedComic ? (
        <ComicChaptersManager comic={selectedComic} onEditComic={(c) => setEditingComic(c)} />
      ) : (
        <div style={{ padding: 36, textAlign: 'center', color: '#666', background: '#0d0d0d', borderRadius: 12 }}>Pilih salah satu komik di atas untuk mengelola chapternya.</div>
      )}

      {editingComic && <ComicFormModal comic={editingComic} onClose={() => setEditingComic(null)} />}
    </div>
  );
}
