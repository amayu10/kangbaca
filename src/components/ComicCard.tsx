'use client';

import React from 'react';
import Link from 'next/link';
import { Comic } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { Bookmark, Star, BookOpen } from 'lucide-react';

interface ComicCardProps {
  comic: Comic;
}

export default function ComicCard({ comic }: ComicCardProps) {
  const { isBookmarked, toggleBookmark, getProgress } = useStore();
  const bookmarked = isBookmarked(comic.id);
  const progress = getProgress(comic.id);

  const typeColor: Record<string, string> = { manhwa: '#C9A227', manga: '#C9A227', manhua: '#C9A227' };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 8,
        background: '#111',
        border: '1px solid #222',
        overflow: 'hidden',
        transition: 'border-color 0.2s, transform 0.2s',
        width: '100%',
        minWidth: 0,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = '#444';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = '#222';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
      }}
    >
      {/* Cover Poster */}
      <div style={{ position: 'relative', aspectRatio: '3/3.9', background: '#0a0a0a', overflow: 'hidden' }}>
        <Link href={`/comics/${comic.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={comic.cover_url}
            alt={comic.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
            loading="lazy"
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        </Link>

        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 45%)', pointerEvents: 'none' }} />

        {/* Type badge */}
        <div
          className="comic-card-badge badge"
          style={{
            position: 'absolute',
            top: 5,
            left: 5,
            fontSize: 9,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            background: typeColor[comic.type] ?? '#C9A227',
            color: '#141005',
            padding: '1px 5px',
            borderRadius: 3,
          }}
        >
          {comic.type}
        </div>

        {/* Bookmark icon button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleBookmark(comic.id);
          }}
          aria-label="Bookmark"
          style={{
            position: 'absolute',
            top: 5,
            right: 5,
            background: bookmarked ? '#fff' : 'rgba(0,0,0,0.6)',
            border: 'none',
            borderRadius: 4,
            padding: 3,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s',
          }}
        >
          <Bookmark size={11} color={bookmarked ? '#000' : '#fff'} fill={bookmarked ? '#000' : 'none'} />
        </button>

        {/* Rating + latest chapter strip */}
        <div style={{ position: 'absolute', bottom: 5, left: 5, right: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            className="comic-card-rating rating-badge"
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#fbbf24',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              background: 'rgba(0,0,0,0.75)',
              padding: '1px 5px',
              borderRadius: 3,
            }}
          >
            <Star size={9} fill="#fbbf24" color="#fbbf24" />{comic.rating.toFixed(1)}
          </span>
          {comic.latest_chapter && (
            <span
              className="comic-card-rating rating-badge"
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(0,0,0,0.75)',
                padding: '1px 5px',
                borderRadius: 3,
              }}
            >
              Ch.{comic.latest_chapter}
            </span>
          )}
        </div>
      </div>

      {/* Reading progress bar */}
      {progress && (
        <div style={{ height: 2, background: '#222' }}>
          <div style={{ height: '100%', background: '#fff', width: `${progress.progress_percentage}%`, transition: 'width 0.5s' }} />
        </div>
      )}

      {/* Info Details */}
      <div style={{ padding: '8px 8px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Link href={`/comics/${comic.slug}`} style={{ textDecoration: 'none' }}>
          <div
            className="comic-card-title"
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#fff',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.3,
            }}
            title={comic.title}
          >
            {comic.title}
          </div>
        </Link>
        <div
          className="comic-card-meta text-meta"
          style={{ fontSize: 11, color: '#777', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {comic.author || '-'}
        </div>

        <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4, borderTop: '1px solid #1a1a1a' }}>
          <span className="comic-card-meta text-meta" style={{ fontSize: 10, color: '#666' }}>
            {comic.status === 'ongoing' ? 'Ongoing' : 'Tamat'}
          </span>
          {progress ? (
            <Link
              href={`/comics/${comic.slug}/chapter-${progress.chapter?.chapter_number || 1}`}
              className="comic-card-btn"
              style={{ fontSize: 11, color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}
            >
              <BookOpen size={10} />Lanjut
            </Link>
          ) : (
            <Link
              href={`/comics/${comic.slug}/chapter-1`}
              className="comic-card-btn"
              style={{ fontSize: 10, color: '#888', fontWeight: 500, textDecoration: 'none' }}
            >
              Ch.1
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
