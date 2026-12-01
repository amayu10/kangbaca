'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Comic } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { BookOpen, Bookmark, Star, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { formatNumber } from '@/lib/utils/format';

interface FeaturedCarouselProps {
  comics: Comic[];
}

export default function FeaturedCarousel({ comics }: FeaturedCarouselProps) {
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [prevHover, setPrevHover] = useState(false);
  const [nextHover, setNextHover] = useState(false);
  const { isBookmarked, toggleBookmark } = useStore();
  const touchStartX = useRef<number | null>(null);

  const featured = comics.slice(0, 5);

  const handlePrev = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIndex((i) => (i - 1 + featured.length) % featured.length);
  }, [featured.length]);

  const handleNext = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIndex((i) => (i + 1) % featured.length);
  }, [featured.length]);

  // Auto-slide every 6 seconds when not hovered
  useEffect(() => {
    if (featured.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % featured.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featured.length, isHovered]);

  if (!featured.length) return null;
  const c = featured[index] || featured[0];
  const bookmarked = isBookmarked(c.id);

  return (
    <div
      style={{
        position: 'relative',
        isolation: 'isolate',
        zIndex: 1,
        borderRadius: 14,
        overflow: 'hidden',
        border: '1px solid #222',
        background: '#0a0a0a',
        userSelect: 'none',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(dx) > 50) {
          if (dx < 0) handleNext();
          else handlePrev();
        }
        touchStartX.current = null;
      }}
    >
      <div style={{ height: 'clamp(200px, 26vw, 340px)', position: 'relative', overflow: 'hidden' }}>
        {/* Comic banner background */}
        <img
          key={`bg-${c.id}`}
          src={c.banner_url || c.cover_url}
          alt=""
          className="carousel-bg-banner"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.92,
            transition: 'opacity 0.6s ease',
          }}
        />

        {/* Readability gradients: dark on the text side, banner visible on the right */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.82) 36%, rgba(0,0,0,0.42) 68%, rgba(0,0,0,0.12) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(0deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 48%, rgba(0,0,0,0) 100%)',
          }}
        />

        {/* Left Arrow Button */}
        <button
          type="button"
          className="carousel-arrow"
          aria-label="Komik Sebelumnya"
          onClick={handlePrev}
          onMouseEnter={() => setPrevHover(true)}
          onMouseLeave={() => setPrevHover(false)}
          style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: prevHover ? 'translateY(-50%) scale(1.1)' : 'translateY(-50%) scale(1)',
            zIndex: 3,
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: prevHover ? '#ffffff' : 'rgba(15,15,15,0.85)',
            color: prevHover ? '#000000' : '#ffffff',
            border: `1.5px solid ${prevHover ? '#ffffff' : '#444444'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
            transition: 'all 0.15s ease',
            pointerEvents: 'auto',
          }}
        >
          <ChevronLeft size={22} strokeWidth={2.5} />
        </button>

        {/* Right Arrow Button */}
        <button
          type="button"
          className="carousel-arrow"
          aria-label="Komik Berikutnya"
          onClick={handleNext}
          onMouseEnter={() => setNextHover(true)}
          onMouseLeave={() => setNextHover(false)}
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: nextHover ? 'translateY(-50%) scale(1.1)' : 'translateY(-50%) scale(1)',
            zIndex: 3,
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: nextHover ? '#ffffff' : 'rgba(15,15,15,0.85)',
            color: nextHover ? '#000000' : '#ffffff',
            border: `1.5px solid ${nextHover ? '#ffffff' : '#444444'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
            transition: 'all 0.15s ease',
            pointerEvents: 'auto',
          }}
        >
          <ChevronRight size={22} strokeWidth={2.5} />
        </button>

        {/* Content Container */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'flex-end',
            padding: '40px 72px',
            gap: 28,
            zIndex: 2,
            pointerEvents: 'none',
          }}
          className="carousel-content-wrap"
        >
          {/* Cover poster */}
          <div
            style={{
              width: 140,
              aspectRatio: '3/4.2',
              flexShrink: 0,
              borderRadius: 10,
              overflow: 'hidden',
              border: '2px solid #333',
              boxShadow: '0 20px 60px rgba(0,0,0,0.95)',
              background: '#111',
              pointerEvents: 'auto',
            }}
            className="carousel-cover-poster"
          >
            <Link href={`/comics/${c.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
              <img
                src={c.cover_url}
                alt={c.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Link>
          </div>

          {/* Metadata & Actions */}
          <div style={{ flex: 1, minWidth: 0, paddingBottom: 6, pointerEvents: 'auto' }}>
            <div className="carousel-meta" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12, alignItems: 'center' }}>
              <span
                className="carousel-type-badge"
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  background: '#fff',
                  color: '#000',
                  padding: '3px 8px',
                  borderRadius: 4,
                  letterSpacing: '0.05em',
                }}
              >
                Featured {c.type}
              </span>
              <span
                className="carousel-rating"
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#fbbf24',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid #333',
                  padding: '3px 8px',
                  borderRadius: 4,
                }}
              >
                <Star size={12} fill="#fbbf24" color="#fbbf24" />
                {c.rating.toFixed(2)}
              </span>
              <span className="carousel-views" style={{ fontSize: 11, color: '#888', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Eye size={12} />
                {formatNumber(c.views_count)} dibaca
              </span>
            </div>

            <Link href={`/comics/${c.slug}`} style={{ textDecoration: 'none' }}>
              <h2
                className="carousel-title"
                style={{
                  fontSize: 30,
                  fontWeight: 900,
                  color: '#fff',
                  margin: '0 0 10px',
                  letterSpacing: '-0.5px',
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                }}
              >
                {c.title}
              </h2>
            </Link>

            <p
              className="carousel-synopsis"
              style={{
                fontSize: 13,
                color: '#aaa',
                lineHeight: 1.6,
                margin: '0 0 16px',
                maxWidth: 720,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
              }}
            >
              {c.synopsis}
            </p>

            {/* Genre pills */}
            <div className="carousel-genres" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
              {c.genres?.slice(0, 4).map((g) => (
                <Link
                  key={g.id}
                  href={`/comics?genre=${g.slug}`}
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: '#888',
                    background: '#141414',
                    border: '1px solid #282828',
                    padding: '3px 9px',
                    borderRadius: 4,
                    textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = '#666';
                    el.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = '#282828';
                    el.style.color = '#888';
                  }}
                >
                  {g.name}
                </Link>
              ))}
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <Link
                href={`/comics/${c.slug}/chapter-1`}
                className="carousel-action-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 22px',
                  background: '#ffffff',
                  color: '#000000',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 4px 20px rgba(255,255,255,0.15)',
                  transition: 'transform 0.15s, background 0.15s',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                }}
              >
                <BookOpen size={16} />
                Baca Chapter 1
              </Link>

              <Link
                href={`/comics/${c.slug}`}
                className="carousel-action-btn carousel-detail-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '11px 20px',
                  background: '#141414',
                  border: '1px solid #333333',
                  color: '#e0e0e0',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.borderColor = '#666';
                  el.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.borderColor = '#333333';
                  el.style.color = '#e0e0e0';
                }}
              >
                Detail Komik
              </Link>

              <button
                type="button"
                className="carousel-action-btn carousel-bookmark-btn"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleBookmark(c.id);
                }}
                title={bookmarked ? 'Hapus dari Pustaka' : 'Simpan ke Pustaka'}
                style={{
                  padding: '11px 16px',
                  background: bookmarked ? '#ffffff' : '#141414',
                  border: `1px solid ${bookmarked ? '#ffffff' : '#333333'}`,
                  color: bookmarked ? '#000000' : '#cccccc',
                  borderRadius: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  transition: 'all 0.15s',
                }}
              >
                <Bookmark size={15} fill={bookmarked ? '#000000' : 'none'} color={bookmarked ? '#000000' : '#ffffff'} />
                <span className="carousel-bookmark-label">{bookmarked ? 'Tersimpan' : 'Pustaka'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Indicator Dots */}
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            right: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            zIndex: 4,
            padding: '4px 8px',
            background: 'rgba(0,0,0,0.6)',
            borderRadius: 20,
            backdropFilter: 'blur(4px)',
            border: '1px solid #222',
          }}
        >
          {featured.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              style={{
                height: 8,
                width: i === index ? 24 : 8,
                background: i === index ? '#ffffff' : '#555555',
                border: 'none',
                borderRadius: 9999,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .carousel-arrow {
            display: none !important;
          }
          .carousel-content-wrap {
            padding: 12px 14px !important;
            gap: 10px !important;
            align-items: flex-end !important;
          }
          .carousel-meta {
            gap: 5px !important;
            margin-bottom: 6px !important;
          }
          .carousel-type-badge {
            font-size: 8px !important;
            padding: 2px 5px !important;
          }
          .carousel-rating {
            font-size: 8px !important;
            padding: 2px 5px !important;
          }
          .carousel-views {
            font-size: 8px !important;
          }
          .carousel-cover-poster {
            width: 64px !important;
          }
          .carousel-title {
            font-size: 12px !important;
            line-height: 1.25 !important;
            letter-spacing: 0 !important;
            margin: 0 0 8px !important;
          }
          .carousel-action-btn {
            font-size: 10px !important;
            padding: 6px 10px !important;
          }
          .carousel-detail-btn {
            display: none !important;
          }
          .carousel-bookmark-label {
            display: none !important;
          }
          .carousel-bookmark-btn {
            padding: 6px 8px !important;
          }
          .carousel-synopsis {
            display: none !important;
          }
          .carousel-genres {
            display: none !important;
          }
        }
        @media (max-width: 480px) {
          .carousel-cover-poster {
            display: none !important;
          }
          .carousel-content-wrap {
            padding: 10px 12px !important;
          }
        }
      `}</style>
    </div>
  );
}
