'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import ComicCard from '@/components/ComicCard';
import { INITIAL_GENRES } from '@/lib/data/initialData';
import { Search, RotateCcw, BookOpen } from 'lucide-react';

function CatalogInner() {
  const searchParams = useSearchParams();
  const { comics } = useStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [status, setStatus] = useState('');
  const [genres, setGenres] = useState<string[]>(searchParams.get('genre') ? [searchParams.get('genre')!] : []);
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');

  const toggleGenre = (slug: string) =>
    setGenres((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  const reset = () => {
    setQuery('');
    setType('');
    setStatus('');
    setGenres([]);
    setSort('popular');
  };

  const results = useMemo(() => {
    return comics
      .filter((c) => {
        if (
          query.trim() &&
          !c.title.toLowerCase().includes(query.toLowerCase()) &&
          !c.author.toLowerCase().includes(query.toLowerCase())
        )
          return false;
        if (type && c.type !== type) return false;
        if (status && c.status !== status) return false;
        if (genres.length && !genres.every((g) => c.genres?.some((cg) => cg.slug === g))) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === 'popular') return b.views_count - a.views_count;
        if (sort === 'newest')
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        if (sort === 'rating') return b.rating - a.rating;
        if (sort === 'title') return a.title.localeCompare(b.title);
        return 0;
      });
  }, [comics, query, type, status, genres, sort]);

  const pill = (active: boolean) => ({
    padding: '5px 12px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600 as const,
    background: active ? '#fff' : '#111',
    color: active ? '#000' : '#888',
    border: `1px solid ${active ? '#fff' : '#2a2a2a'}`,
    cursor: 'pointer' as const,
    transition: 'all 0.15s',
  });

  return (
    <div
      className="container-page"
      style={{
        paddingTop: 24,
        paddingBottom: 48,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Page title */}
      <div>
        <h1
          className="page-heading"
          style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}
        >
          Katalog Komik
        </h1>
        <p className="page-sub" style={{ fontSize: 13, color: '#777', margin: 0 }}>
          Temukan manga, manhwa, dan manhua dengan filter multi-kategori
        </p>
      </div>

      {/* Filter Box */}
      <div
        style={{
          background: '#0d0d0d',
          border: '1px solid #1a1a1a',
          borderRadius: 12,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Search + Sort */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#555',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Cari judul, author, artist..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                height: 38,
                paddingLeft: 36,
                paddingRight: 12,
                background: '#111',
                border: '1px solid #2a2a2a',
                borderRadius: 8,
                color: '#fff',
                fontSize: 13,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              height: 38,
              padding: '0 12px',
              background: '#111',
              border: '1px solid #2a2a2a',
              borderRadius: 8,
              color: '#fff',
              fontSize: 12,
              outline: 'none',
            }}
          >
            <option value="popular">Terpopuler</option>
            <option value="newest">Terbaru</option>
            <option value="rating">Rating Tertinggi</option>
            <option value="title">Judul A-Z</option>
          </select>
        </div>

        {/* Type + Status + Reset */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span
            className="micro-text"
            style={{
              fontSize: 10,
              fontWeight: 800,
              color: '#555',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Tipe:
          </span>
          {[
            { v: '', l: 'Semua' },
            { v: 'manhwa', l: 'Manhwa' },
            { v: 'manga', l: 'Manga' },
            { v: 'manhua', l: 'Manhua' },
          ].map((t) => (
            <button
              key={t.v}
              onClick={() => setType(t.v)}
              className="filter-pill"
              style={pill(type === t.v)}
            >
              {t.l}
            </button>
          ))}
          <div style={{ width: 1, height: 16, background: '#2a2a2a', margin: '0 4px' }} />
          <span
            className="micro-text"
            style={{
              fontSize: 10,
              fontWeight: 800,
              color: '#555',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Status:
          </span>
          {[
            { v: '', l: 'Semua' },
            { v: 'ongoing', l: 'Ongoing' },
            { v: 'completed', l: 'Tamat' },
          ].map((s) => (
            <button
              key={s.v}
              onClick={() => setStatus(s.v)}
              className="filter-pill"
              style={pill(status === s.v)}
            >
              {s.l}
            </button>
          ))}
          <button
            onClick={reset}
            className="btn-action"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 12px',
              background: 'transparent',
              border: '1px solid #2a2a2a',
              borderRadius: 6,
              color: '#777',
              fontSize: 12,
              cursor: 'pointer',
              marginLeft: 'auto',
            }}
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>

        {/* Genres */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {INITIAL_GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => toggleGenre(g.slug)}
              className="filter-pill"
              style={pill(genres.includes(g.slug))}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="text-meta" style={{ fontSize: 12, color: '#666' }}>
          Menampilkan <strong style={{ color: '#fff' }}>{results.length}</strong> komik
        </span>
        {query && (
          <span className="text-meta" style={{ fontSize: 12, color: '#666' }}>
            Hasil untuk: <strong style={{ color: '#fff' }}>{query}</strong>
          </span>
        )}
      </div>

      {/* Grid */}
      {results.length > 0 ? (
        <div className="comic-grid">
          {results.map((c) => (
            <ComicCard key={c.id} comic={c} />
          ))}
        </div>
      ) : (
        <div
          style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: '#0d0d0d',
            border: '1px solid #1a1a1a',
            borderRadius: 12,
          }}
        >
          <BookOpen size={36} color="#333" style={{ marginBottom: 12 }} />
          <div
            className="empty-title"
            style={{ fontSize: 15, fontWeight: 700, color: '#fff', marginBottom: 6 }}
          >
            Tidak ada komik yang cocok
          </div>
          <p className="empty-sub" style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>
            Coba kurangi kombinasi filter atau cari dengan kata kunci lain.
          </p>
          <button
            onClick={reset}
            style={{
              padding: '8px 20px',
              background: '#fff',
              color: '#000',
              border: 'none',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}

export default function CatalogContent() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: 'center', color: '#555' }}>
          Memuat katalog komik...
        </div>
      }
    >
      <CatalogInner />
    </Suspense>
  );
}
