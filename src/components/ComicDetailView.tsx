'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Comic, Chapter } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { Star, Bookmark, BookOpen, ArrowUpDown, Search, Eye, User, Paintbrush } from 'lucide-react';
import { formatNumber, formatShortDate } from '@/lib/utils/format';
import CommentSection from '@/components/comments/CommentSection';

interface ComicDetailViewProps { comic: Comic; chapters: Chapter[]; }

export default function ComicDetailView({ comic, chapters }: ComicDetailViewProps) {
  const { isBookmarked, toggleBookmark, getProgress, userRatings, rateComic } = useStore();
  const [sortAsc, setSortAsc] = useState(false);
  const [chSearch, setChSearch] = useState('');
  const [showRating, setShowRating] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const bookmarked = isBookmarked(comic.id);
  const progress = getProgress(comic.id);
  const myScore = userRatings[comic.id];

  const filtered = chapters
    .filter(ch => !chSearch || ch.chapter_number.toString().includes(chSearch) || (ch.title || '').toLowerCase().includes(chSearch.toLowerCase()))
    .sort((a, b) => sortAsc ? a.chapter_number - b.chapter_number : b.chapter_number - a.chapter_number);

  const typeBadge = { manhwa: { bg: '#C9A227', label: 'Manhwa' }, manga: { bg: '#C9A227', label: 'Manga' }, manhua: { bg: '#C9A227', label: 'Manhua' } };
  const badge = typeBadge[comic.type] ?? { bg: '#C9A227', label: comic.type };

  return (
    <div style={{ background: '#000', minHeight: '100vh' }}>

      {/* Header background: same image as the cover */}
      <div className="detail-banner" style={{ position: 'relative', height: 280, overflow: 'hidden' }}>
        <img
          src={comic.cover_url}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', opacity: 0.9 }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.55) 55%, #000 100%)' }} />
      </div>

      {/* Main content */}
      <div className="container-page" style={{ paddingBottom: 60 }}>
        <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 32, marginTop: -120, position: 'relative', zIndex: 10 }}>

          {/* Left: Poster */}
          <div className="detail-poster" style={{ width: 200 }}>
            <div className="detail-poster-img">
              <img src={comic.cover_url} alt={comic.title} style={{ width: '100%', aspectRatio: '3/4.2', objectFit: 'cover', borderRadius: 10, border: '2px solid #222', boxShadow: '0 20px 60px rgba(0,0,0,0.9)' }} />
            </div>

            {/* Quick meta */}
            <div className="detail-meta-card" style={{ marginTop: 16, background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10, overflow: 'hidden' }}>
              {[{ icon: <User size={12} color="#888" />, label: 'Penulis', val: comic.author },
                { icon: <Paintbrush size={12} color="#888" />, label: 'Ilustrator', val: comic.artist },
                { icon: <Eye size={12} color="#888" />, label: 'Views', val: formatNumber(comic.views_count) },
              ].map(({ icon, label, val }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderBottom: '1px solid #1a1a1a' }}>
                  <span className="text-meta" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#666' }}>{icon}{label}</span>
                  <span className="text-meta" style={{ fontSize: 12, fontWeight: 600, color: '#ccc', textAlign: 'right', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
                </div>
              ))}
              <div style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-meta" style={{ fontSize: 12, color: '#666' }}>Status</span>
                <span className="text-meta" style={{ fontSize: 12, fontWeight: 600, color: comic.status === 'ongoing' ? '#4ade80' : '#a1a1aa', textTransform: 'capitalize' }}>{comic.status}</span>
              </div>
            </div>
          </div>

          {/* Right: Info */}
          <div className="detail-info" style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 80 }}>

            {/* Badges + Title */}
            <div className="detail-head">
              <div className="detail-badges" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <span className="detail-badge badge" style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', background: badge.bg, color: '#141005', padding: '3px 8px', borderRadius: 4 }}>{badge.label}</span>
                <button onClick={() => setShowRating(true)}
                  className="detail-badge rating-badge"
                  style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, background: '#1a1a0a', border: '1px solid #3a3a00', color: '#fbbf24', padding: '3px 8px', borderRadius: 4, cursor: 'pointer' }}>
                  <Star size={11} fill="#fbbf24" color="#fbbf24" />{comic.rating.toFixed(2)}
                  {myScore && <span style={{ color: '#888', fontWeight: 400 }}>· Nilai Anda: {myScore}★</span>}
                </button>
              </div>

              <h1 className="detail-title page-heading" style={{ fontSize: 26, fontWeight: 900, color: '#fff', margin: '0 0 12px', letterSpacing: '-0.5px', lineHeight: 1.2 }}>{comic.title}</h1>

              {/* Genres */}
              <div className="detail-genres-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                {comic.genres?.map(g => (
                  <Link key={g.id} href={`/comics?genre=${g.slug}`}
                    className="detail-genre tag"
                    style={{ padding: '4px 10px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, fontSize: 12, color: '#777', textDecoration: 'none', transition: 'all 0.15s' }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = '#555'; el.style.color = '#fff'; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = '#2a2a2a'; el.style.color = '#777'; }}
                  >
                    {g.name}
                  </Link>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="detail-ctas" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {progress ? (
                  <Link href={`/comics/${comic.slug}/chapter-${progress.chapter?.chapter_number || 1}`}
                    className="detail-cta"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: '#fff', color: '#000', borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: 'none', boxShadow: '0 4px 20px rgba(255,255,255,0.15)' }}>
                    <BookOpen size={15} />Lanjut Ch. {progress.chapter?.chapter_number || 1} ({progress.progress_percentage}%)
                  </Link>
                ) : (
                  <Link href={`/comics/${comic.slug}/chapter-1`}
                    className="detail-cta"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px', background: '#fff', color: '#000', borderRadius: 8, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>
                    <BookOpen size={15} />Mulai Baca (Ch. 1)
                  </Link>
                )}
                <button onClick={() => toggleBookmark(comic.id)}
                  className="detail-cta"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', background: bookmarked ? '#fff' : '#111', color: bookmarked ? '#000' : '#ccc', border: '1px solid #333', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                  <Bookmark size={15} fill={bookmarked ? '#000' : 'none'} />
                  {bookmarked ? 'Tersimpan' : 'Tambah ke Pustaka'}
                </button>
              </div>
            </div>

            {/* Synopsis */}
            <div className="detail-synopsis" style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10, padding: 18 }}>
              <div style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginBottom: 10 }}>Sinopsis</div>
              <p className="detail-synopsis-text" style={{ fontSize: 13, color: '#888', lineHeight: 1.7, margin: 0, overflow: expanded ? 'visible' : 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: expanded ? 999 : 3 }}>
                {comic.synopsis}
              </p>
              {comic.synopsis?.length > 200 && (
                <button onClick={() => setExpanded(v => !v)} style={{ marginTop: 8, fontSize: 12, fontWeight: 600, color: '#fff', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {expanded ? 'Sembunyikan ↑' : 'Baca selengkapnya ↓'}
                </button>
              )}
            </div>

            {/* Chapter List */}
            <div className="detail-chapters" style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>Daftar Chapter <span style={{ color: '#555', fontWeight: 500 }}>({chapters.length})</span></div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={12} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#555', pointerEvents: 'none' }} />
                    <input type="text" placeholder="Cari ch..." value={chSearch} onChange={e => setChSearch(e.target.value)}
                      style={{ height: 32, paddingLeft: 26, paddingRight: 8, background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#fff', fontSize: 12, outline: 'none', width: 110 }} />
                  </div>
                  <button onClick={() => setSortAsc(v => !v)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, height: 32, padding: '0 12px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#888', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                    <ArrowUpDown size={12} />{sortAsc ? 'Lama → Baru' : 'Baru → Lama'}
                  </button>
                </div>
              </div>

              <div style={{ maxHeight: 480, overflowY: 'auto' }}>
                {filtered.map(ch => {
                  const isLast = progress?.chapter_id === ch.id;
                  return (
                    <Link key={ch.id} href={`/comics/${comic.slug}/chapter-${ch.chapter_number}`}
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderBottom: '1px solid #111', background: isLast ? '#161610' : 'transparent', textDecoration: 'none', transition: 'background 0.15s' }}
                      onMouseEnter={e => { if (!isLast) (e.currentTarget as HTMLElement).style.background = '#111'; }}
                      onMouseLeave={e => { if (!isLast) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="chapter-row-title" style={{ fontSize: 13, fontWeight: 700, color: isLast ? '#fbbf24' : '#fff' }}>Chapter {ch.chapter_number}</span>
                        {ch.title && <span className="chapter-row-title" style={{ fontSize: 12, color: '#555' }}>— {ch.title}</span>}
                        {isLast && <span className="badge" style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', background: '#fbbf24', color: '#000', padding: '2px 6px', borderRadius: 4 }}>Terakhir Dibaca</span>}
                      </div>
                      <div className="chapter-row-meta" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 11, color: '#555' }}>
                        <span>{ch.pages.length} Hal</span>
                        <span>{formatShortDate(ch.created_at)}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Comments */}
            <div className="detail-comments" style={{ order: 6 }}>
              <CommentSection comicId={comic.id} chapterId="" />
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRating && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 12, padding: 28, maxWidth: 360, width: '100%', textAlign: 'center' }}>
            <h3 style={{ fontSize: 12, fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>Beri Rating</h3>
            <p style={{ fontSize: 10, color: '#666', margin: '0 0 20px' }}>{comic.title}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => { rateComic(comic.id, s); setShowRating(false); }}
                  onMouseEnter={() => setHoverRating(s)}
                  onMouseLeave={() => setHoverRating(0)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, transform: hoverRating >= s ? 'scale(1.3)' : 'scale(1)', transition: 'transform 0.15s' }}>
                  <Star size={32} color="#fbbf24" fill={hoverRating >= s || (myScore || 0) >= s ? '#fbbf24' : 'none'} />
                </button>
              ))}
            </div>
            <button onClick={() => setShowRating(false)} style={{ padding: '8px 20px', background: '#222', border: '1px solid #333', borderRadius: 8, color: '#888', fontSize: 10, cursor: 'pointer' }}>Batal</button>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .detail-banner {
            height: 200px !important;
          }
          .detail-grid {
            grid-template-columns: 1fr !important;
            gap: 14px !important;
            margin-top: -60px !important;
          }
          .detail-poster,
          .detail-info {
            display: contents !important;
          }
          .detail-poster-img {
            order: 1;
            width: 132px !important;
            margin: 0 auto;
          }
          .detail-head {
            order: 2;
            padding-top: 0 !important;
          }
          .detail-synopsis {
            order: 3;
          }
          .detail-meta-card {
            order: 4;
            margin-top: 0 !important;
          }
          .detail-chapters {
            order: 5;
          }
          .detail-badges,
          .detail-genres-wrap,
          .detail-ctas {
            justify-content: center !important;
          }
          .detail-title {
            font-size: 13px !important;
            line-height: 1.3 !important;
            letter-spacing: 0 !important;
            margin: 0 0 10px !important;
            text-align: center;
          }
          .detail-cta {
            font-size: 10px !important;
            padding: 7px 14px !important;
          }
          .detail-genre {
            font-size: 8px !important;
            padding: 3px 8px !important;
          }
          .detail-badge {
            font-size: 8px !important;
          }
          .detail-synopsis-text {
            font-size: 10px !important;
          }
          .chapter-row-title {
            font-size: 10px !important;
          }
          .chapter-row-meta {
            font-size: 8px !important;
          }
        }
      `}</style>
    </div>
  );
}
