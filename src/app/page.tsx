'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import FeaturedCarousel from '@/components/FeaturedCarousel';
import ComicCard from '@/components/ComicCard';
import { INITIAL_GENRES } from '@/lib/data/initialData';
import { Clock, Flame, Star, ChevronRight, BookOpen } from 'lucide-react';

export default function HomePage() {
  const { comics, currentUser } = useStore();
  const [popularTab, setPopularTab] = useState<'today' | 'week' | 'all'>('week');

  const latest = useMemo(() => {
    return [...comics].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }, [comics]);

  const popular = useMemo(() => {
    const list = [...comics];
    if (popularTab === 'today') {
      // Hot trending today (weighted by rating and recent activity)
      return list.sort((a, b) => (b.rating * 100000 + (b.views_count % 500000)) - (a.rating * 100000 + (a.views_count % 500000)));
    }
    if (popularTab === 'week') {
      // Weekly trending (weighted by views & rating)
      return list.sort((a, b) => (b.views_count * 0.7 + b.rating * 200000) - (a.views_count * 0.7 + a.rating * 200000));
    }
    // All-time highest views
    return list.sort((a, b) => b.views_count - a.views_count);
  }, [comics, popularTab]);

  const editorPicks = useMemo(() => {
    return comics.filter(c => c.rating >= 4.9).slice(0, 4);
  }, [comics]);

  const sectionHeader = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap' as const,
    gap: 8,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottom: '1px solid #1a1a1a',
  };
  const sectionTitle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  };
  const h2 = {
    fontSize: 15,
    fontWeight: 800,
    color: '#fff',
    margin: 0,
    whiteSpace: 'nowrap' as const,
  };
  const sub = {
    fontSize: 11,
    color: '#666',
    marginTop: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
    maxWidth: 220,
  };
  const iconBox = (color = '#fff') => ({
    width: 24,
    height: 24,
    background: '#141414',
    border: '1px solid #282828',
    borderRadius: 6,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  });
  const viewAll = {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 11,
    fontWeight: 600,
    color: '#888',
    textDecoration: 'none',
    whiteSpace: 'nowrap' as const,
    transition: 'color 0.15s',
  };
  return (
    <div className="container-page" style={{ paddingTop: 18, paddingBottom: 40, display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* Featured Carousel */}
      <FeaturedCarousel comics={comics} />

      {/* Genre pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto', padding: '8px 12px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 8 }} className="no-scrollbar">
        <span className="micro-text" style={{ fontSize: 10, fontWeight: 800, color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', flexShrink: 0 }}>Genre:</span>
        {INITIAL_GENRES.map(g => (
          <Link
            key={g.id}
            href={`/comics?genre=${g.slug}`}
            className="filter-pill"
            style={{
              flexShrink: 0,
              padding: '4px 10px',
              background: '#141414',
              border: '1px solid #282828',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 500,
              color: '#888',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = '#fff';
              el.style.color = '#000';
              el.style.borderColor = '#fff';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = '#141414';
              el.style.color = '#888';
              el.style.borderColor = '#282828';
            }}
          >
            {g.name}
          </Link>
        ))}
      </div>

      {comics.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <img src="/logo.png" alt="KangBaca" style={{ height: 60, width: 'auto', objectFit: 'contain' }} />
          <h2 className="empty-title" style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Selamat Datang di KangBaca</h2>
          <p className="empty-sub" style={{ fontSize: 13, color: '#777', maxWidth: 460, margin: 0, lineHeight: 1.6 }}>
            Platform baca komik digital modern. Belum ada komik di katalog — administrator dapat menambahkan judul baru melalui dashboard admin.
          </p>
          {currentUser?.role === 'admin' ? (
            <Link
              href="/admin"
              style={{
                marginTop: 6,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 22px',
                background: '#fff',
                color: '#000',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Buka Dashboard Admin untuk Tambah Komik →
            </Link>
          ) : (
            <Link
              href="/comics"
              style={{
                marginTop: 6,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                background: '#1a1a1a',
                border: '1px solid #333',
                color: '#ddd',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Jelajahi Katalog Komik
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Latest Updates */}
          <section>
            <div style={sectionHeader}>
              <div style={sectionTitle}>
                <div style={iconBox()}><Clock size={16} color="#fff" /></div>
                <div>
                  <div style={h2}>Update Terbaru</div>
                  <div style={sub}>Chapter rilis terhangat minggu ini</div>
                </div>
              </div>
              <Link
                href="/comics?sort=newest"
                style={viewAll}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#888')}
              >
                Lihat Semua <ChevronRight size={14} />
              </Link>
            </div>
            <div className="comic-grid">
              {latest.slice(0, 14).map(c => <ComicCard key={c.id} comic={c} />)}
            </div>
          </section>

          {/* Popular */}
          <section>
            <div style={sectionHeader}>
              <div style={sectionTitle}>
                <div style={iconBox()}><Flame size={16} color="#f97316" /></div>
                <div>
                  <div style={h2}>Komik Populer</div>
                  <div style={sub}>Paling banyak dibaca komunitas KangBaca</div>
                </div>
              </div>
              {/* Period tabs */}
              <div style={{ display: 'flex', background: '#0d0d0d', border: '1px solid #282828', borderRadius: 8, padding: 2, gap: 2, flexShrink: 0 }}>
                {(['today', 'week', 'all'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPopularTab(t)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 600,
                      background: popularTab === t ? '#ffffff' : 'transparent',
                      color: popularTab === t ? '#000000' : '#888888',
                      border: 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s',
                    }}
                  >
                    {t === 'today' ? 'Hari Ini' : t === 'week' ? 'Minggu Ini' : 'Semua'}
                  </button>
                ))}
              </div>
            </div>
            <div className="comic-grid">
              {popular.slice(0, 14).map(c => <ComicCard key={c.id} comic={c} />)}
            </div>
          </section>

          {/* Editor's Picks */}
          {editorPicks.length > 0 && (
            <section>
              <div style={sectionHeader}>
                <div style={sectionTitle}>
                  <div style={iconBox()}><Star size={16} color="#fbbf24" fill="#fbbf24" /></div>
                  <div>
                    <div style={h2}>Pilihan Editor</div>
                    <div style={sub}>Karya berkualitas dengan alur cerita dan art style luar biasa</div>
                  </div>
                </div>
                <Link
                  href="/comics?sort=rating"
                  style={viewAll}
                  onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#888')}
                >
                  Lihat Semua <ChevronRight size={14} />
                </Link>
              </div>

              <div className="editor-grid">
                {editorPicks.map(c => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: 12,
                      background: '#0d0d0d',
                      border: '1px solid #1a1a1a',
                      borderRadius: 10,
                      transition: 'border-color 0.2s',
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#333')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = '#1a1a1a')}
                  >
                    <Link href={`/comics/${c.slug}`} style={{ flexShrink: 0 }}>
                      <img
                        src={c.cover_url}
                        alt={c.title}
                        style={{ width: 68, height: 92, objectFit: 'cover', borderRadius: 6, border: '1px solid #282828' }}
                      />
                    </Link>
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                          <span style={{ fontSize: 8, fontWeight: 800, textTransform: 'uppercase', background: '#fff', color: '#000', padding: '2px 5px', borderRadius: 3 }}>
                            {c.type}
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 700, color: '#fbbf24' }}>
                            ⭐ {c.rating.toFixed(2)}
                          </span>
                        </div>
                        <Link href={`/comics/${c.slug}`} style={{ textDecoration: 'none' }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>
                            {c.title}
                          </div>
                        </Link>
                        <p style={{ fontSize: 10, color: '#777', lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, margin: 0 }}>
                          {c.synopsis}
                        </p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                        <span style={{ fontSize: 10, color: '#555' }}>Ch. {c.latest_chapter || 1}</span>
                        <Link
                          href={`/comics/${c.slug}/chapter-1`}
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: '#000',
                            textDecoration: 'none',
                            background: '#ffffff',
                            padding: '3px 10px',
                            borderRadius: 5,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            transition: 'opacity 0.15s',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                        >
                          <BookOpen size={11} />
                          Baca →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
