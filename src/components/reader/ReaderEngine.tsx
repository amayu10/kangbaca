'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Comic, Chapter } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import CommentSection from '@/components/comments/CommentSection';
import { ChevronLeft, ChevronRight, Maximize, Minimize, Bookmark, ArrowUp, ArrowLeft, List, Settings, BookOpen } from 'lucide-react';
import { ReaderDirection, ReaderFit, ReaderMode } from '@/types/comic';

interface ReaderEngineProps { comic: Comic; chapter: Chapter; allChapters: Chapter[]; }

type SettingKey = 'mode' | 'fit' | 'direction';

const READER_SETTING_GROUPS: { label: string; key: SettingKey; opts: { v: string; l: string }[] }[] = [
  { label: 'Mode Tampilan', key: 'mode', opts: [{ v: 'webtoon', l: 'Webtoon (Vertikal)' }, { v: 'single', l: 'Single Page' }, { v: 'double', l: 'Double Page' }] },
  { label: 'Fit Gambar', key: 'fit', opts: [{ v: 'width', l: 'Fit Width' }, { v: 'height', l: 'Fit Height' }, { v: 'original', l: 'Ukuran Asli' }] },
  { label: 'Arah Baca', key: 'direction', opts: [{ v: 'ltr', l: 'Kiri ke Kanan' }, { v: 'rtl', l: 'Manga RTL' }] },
];

export default function ReaderEngine({ comic, chapter, allChapters }: ReaderEngineProps) {
  const router = useRouter();
  const { isBookmarked, toggleBookmark, updateReadingProgress, getProgress, readerSettings, updateReaderSettings, isInitialized } = useStore();

  const [curPage, setCurPage] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const bookmarked = isBookmarked(comic.id);
  const pages = useMemo(() => chapter.pages ?? [], [chapter.pages]);
  const sorted = [...allChapters].sort((a, b) => a.chapter_number - b.chapter_number);
  const curIdx = sorted.findIndex(c => c.id === chapter.id);
  const prev = curIdx > 0 ? sorted[curIdx - 1] : null;
  const next = curIdx < sorted.length - 1 ? sorted[curIdx + 1] : null;
  const throttle = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef({ y: 0, pct: 0 });
  const saveProgressRef = useRef(updateReadingProgress);
  useEffect(() => {
    saveProgressRef.current = updateReadingProgress;
  }, [updateReadingProgress]);
  const webtoonImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const step = readerSettings.mode === 'double' ? 2 : 1;

  const handleNext = () => {
    if (curPage + step < pages.length) {
      setCurPage(p => p + step);
      window.scrollTo({ top: 0 });
    } else if (next) {
      router.push(`/comics/${comic.slug}/chapter-${next.chapter_number}`);
    }
  };

  const handlePrev = () => {
    if (curPage > 0) {
      setCurPage(p => Math.max(0, p - step));
      window.scrollTo({ top: 0 });
    } else if (prev) {
      router.push(`/comics/${comic.slug}/chapter-${prev.chapter_number}`);
    }
  };

  // Pre-fetch next 3 images for paged modes (webtoon uses the observer below)
  useEffect(() => {
    if (readerSettings.mode === 'webtoon') return;
    for (let i = curPage + 1; i <= Math.min(curPage + 3, pages.length - 1); i++) {
      const img = new Image();
      img.src = pages[i];
    }
  }, [curPage, pages, readerSettings.mode]);

  // Webtoon: preload the next 3 pages whenever a page enters the viewport
  useEffect(() => {
    if (readerSettings.mode !== 'webtoon' || pages.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number((entry.target as HTMLElement).dataset.pageIndex);
          if (!Number.isFinite(index)) return;
          for (let i = index + 1; i <= Math.min(index + 3, pages.length - 1); i++) {
            const preload = new Image();
            preload.src = pages[i];
          }
        });
      },
      { rootMargin: '600px 0px' }
    );

    webtoonImgRefs.current.forEach((img) => {
      if (img) observer.observe(img);
    });
    return () => observer.disconnect();
  }, [readerSettings.mode, pages]);

  // Auto-resume scroll, and register a new chapter in history on open
  useEffect(() => {
    if (!isInitialized) return;
    const saved = getProgress(comic.id);
    if (saved?.chapter_id === chapter.id) {
      if (saved.last_scroll_position > 50) {
        setTimeout(() => window.scrollTo({ top: saved.last_scroll_position, behavior: 'smooth' }), 500);
      }
    } else {
      saveProgressRef.current(comic.id, chapter.id, 0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when the chapter changes or store hydrates
  }, [comic.id, chapter.id, isInitialized]);

  // Scroll tracking
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (y / docH) * 100 : 0;
      progressRef.current = { y, pct };
      setScrollPct(pct);
      if (!throttle.current) {
        throttle.current = setTimeout(() => {
          saveProgressRef.current(
            comic.id,
            chapter.id,
            progressRef.current.y,
            progressRef.current.pct
          );
          throttle.current = null;
        }, 4000);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (throttle.current) clearTimeout(throttle.current);
    };
  }, [comic.id, chapter.id]);

  // Flush the last known position when the tab is hidden or the reader unmounts
  useEffect(() => {
    const flush = () => {
      saveProgressRef.current(comic.id, chapter.id, progressRef.current.y, progressRef.current.pct);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      flush();
    };
  }, [comic.id, chapter.id]);

  // Keyboard nav
  const handleKeyDown = (e: KeyboardEvent) => {
    if (readerSettings.mode === 'webtoon') return;
    const isRtl = readerSettings.direction === 'rtl';
    if (e.key === 'ArrowRight') {
      if (isRtl) handlePrev();
      else handleNext();
    }
    if (e.key === 'ArrowLeft') {
      if (isRtl) handleNext();
      else handlePrev();
    }
  };
  useEffect(() => { window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown); }, [handleKeyDown]);

  const applySetting = (key: 'mode' | 'fit' | 'direction', value: string) => {
    if (key === 'mode') updateReaderSettings({ mode: value as ReaderMode });
    else if (key === 'fit') updateReaderSettings({ fit: value as ReaderFit });
    else updateReaderSettings({ direction: value as ReaderDirection });
  };

  const toggleFS = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); setIsFullscreen(true); }
    else { document.exitFullscreen?.(); setIsFullscreen(false); }
  };

  const imgStyle: React.CSSProperties = {
    width: readerSettings.fit === 'original' ? 'auto' : '100%',
    maxHeight: readerSettings.fit === 'height' ? '90vh' : undefined,
    display: 'block',
    margin: '0 auto',
    objectFit: 'contain',
    userSelect: 'none',
  };

  const controlBtn = (active = false): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 8, background: active ? '#fff' : 'transparent',
    border: 'none', borderRadius: 7, color: active ? '#000' : '#888',
    cursor: 'pointer', transition: 'all 0.15s',
  });

  return (
    <div style={{ minHeight: '100vh', background: '#000', paddingBottom: 100 }}>

      {/* Top bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(0,0,0,0.95)', borderBottom: '1px solid #1a1a1a',
        backdropFilter: 'blur(10px)',
        height: 48, display: 'flex', alignItems: 'center', padding: '0 14px', gap: 10,
        transform: showControls ? 'translateY(0)' : 'translateY(-100%)',
        transition: 'transform 0.3s',
      }}>
        <Link href={`/comics/${comic.slug}`} style={{ display: 'flex', alignItems: 'center', padding: 5, background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#fff' }}>
          <ArrowLeft size={14} />
        </Link>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{comic.title}</div>
          <div style={{ fontSize: 10, color: '#888' }}>Chapter {chapter.chapter_number}{chapter.title ? ` — ${chapter.title}` : ''}</div>
        </div>
        <button onClick={() => setShowChapterPicker(true)} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ccc', fontSize: 10, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
          <List size={12} />Ch. {chapter.chapter_number}
        </button>
        <button onClick={() => setShowSettings(true)} style={controlBtn()}><Settings size={15} /></button>
      </div>

      {/* Progress bar */}
      <div style={{ position: 'fixed', top: 52, left: 0, right: 0, height: 2, background: '#111', zIndex: 49 }}>
        <div style={{ height: '100%', background: '#fff', width: `${scrollPct}%`, transition: 'width 0.1s' }} />
      </div>

      {/* Page content */}
      <div
        style={{ paddingTop: 60 }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a, button, input, select, textarea')) return;
          setShowControls((v) => !v);
        }}
      >

        {/* WEBTOON mode */}
        {readerSettings.mode === 'webtoon' && (
          <div style={{ maxWidth: 768, margin: '0 auto' }}>
            {pages.map((url, i) => (
              <div key={i} style={{ width: '100%', background: '#000' }}>
                <img
                  ref={(el) => { webtoonImgRefs.current[i] = el; }}
                  data-page-index={i}
                  src={url}
                  alt={`Hal ${i + 1}`}
                  style={imgStyle}
                  loading={i < 3 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>
        )}

        {/* SINGLE page mode */}
        {readerSettings.mode === 'single' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '0 16px', position: 'relative' }}>
            {pages[curPage] && (
              <div style={{ position: 'relative' }}>
                <img src={pages[curPage]} alt={`Hal ${curPage + 1}`} style={{ maxHeight: '84vh', width: 'auto', display: 'block', margin: '0 auto', objectFit: 'contain', borderRadius: 4 }} />
                <div onClick={(e) => { e.stopPropagation(); if (readerSettings.direction === 'rtl') handleNext(); else handlePrev(); }} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '35%', cursor: 'w-resize' }} />
                <div onClick={(e) => { e.stopPropagation(); if (readerSettings.direction === 'rtl') handlePrev(); else handleNext(); }} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '35%', cursor: 'e-resize' }} />
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, fontSize: 13, color: '#666' }}>
              <button onClick={handlePrev} disabled={curPage === 0 && !prev} style={{ padding: '6px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 7, color: '#ccc', cursor: 'pointer', opacity: curPage === 0 && !prev ? 0.4 : 1 }}>← Prev</button>
              <span>{curPage + 1} / {pages.length}</span>
              <button onClick={handleNext} disabled={curPage >= pages.length - 1 && !next} style={{ padding: '6px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 7, color: '#ccc', cursor: 'pointer', opacity: curPage >= pages.length - 1 && !next ? 0.4 : 1 }}>Next →</button>
            </div>
          </div>
        )}

        {/* DOUBLE page mode */}
        {readerSettings.mode === 'double' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '0 16px' }}>
            <div style={{ display: 'flex', gap: 2, maxWidth: '100%' }}>
              {pages[curPage] && <img src={pages[curPage]} alt="" style={{ maxHeight: '84vh', maxWidth: '49%', objectFit: 'contain' }} />}
              {pages[curPage + 1] && <img src={pages[curPage + 1]} alt="" style={{ maxHeight: '84vh', maxWidth: '49%', objectFit: 'contain' }} />}
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 16, fontSize: 13, color: '#666' }}>
              <button onClick={handlePrev} style={{ padding: '6px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 7, color: '#ccc', cursor: 'pointer' }}>← Prev</button>
              <span>{curPage + 1}–{Math.min(curPage + 2, pages.length)} / {pages.length}</span>
              <button onClick={handleNext} style={{ padding: '6px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 7, color: '#ccc', cursor: 'pointer' }}>Next →</button>
            </div>
          </div>
        )}

        {/* Chapter end section */}
        <div style={{ maxWidth: 768, margin: '40px auto 0', padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10, padding: 20, textAlign: 'center' }}>
            <BookOpen size={24} color="#444" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', marginBottom: 4 }}>Selesai Membaca Chapter {chapter.chapter_number}</div>
            <p style={{ fontSize: 10, color: '#555', margin: '0 0 14px' }}>Lanjutkan ke chapter berikutnya atau kembali ke daftar</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {prev && <Link href={`/comics/${comic.slug}/chapter-${prev.chapter_number}`} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ccc', fontSize: 10, fontWeight: 600, textDecoration: 'none' }}><ChevronLeft size={13} />Ch. {prev.chapter_number}</Link>}
              {next ? (
                <Link href={`/comics/${comic.slug}/chapter-${next.chapter_number}`} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 16px', background: '#fff', color: '#000', borderRadius: 6, fontSize: 10, fontWeight: 700, textDecoration: 'none' }}>Ch. {next.chapter_number}<ChevronRight size={13} /></Link>
              ) : (
                <div style={{ padding: '7px 14px', background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 6, fontSize: 10, color: '#555' }}>Ini chapter terbaru</div>
              )}
            </div>
          </div>

          {/* Comments */}
          <CommentSection chapterId={chapter.id} comicId={comic.id} />
        </div>
      </div>

      {/* Floating bottom control bar */}
      <div style={{
        position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)',
        zIndex: 50, width: 'calc(100% - 24px)', maxWidth: 540,
        background: 'rgba(10,10,10,0.95)', border: '1px solid #2a2a2a',
        borderRadius: 12, padding: '6px 12px', backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', gap: 6,
        transition: 'transform 0.3s, opacity 0.3s',
        opacity: showControls ? 1 : 0, pointerEvents: showControls ? 'auto' : 'none',
      }}>
        {prev ? (
          <Link href={`/comics/${comic.slug}/chapter-${prev.chapter_number}`} style={{ display: 'flex', alignItems: 'center', padding: 6, background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ccc' }}>
            <ChevronLeft size={14} />
          </Link>
        ) : <div style={{ width: 28 }} />}

        <button onClick={() => setShowChapterPicker(true)}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: 32, background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ccc', fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
          Ch. {chapter.chapter_number} <span style={{ color: '#555', fontSize: 8 }}>({pages.length} hal)</span>
        </button>

        {next ? (
          <Link href={`/comics/${comic.slug}/chapter-${next.chapter_number}`} style={{ display: 'flex', alignItems: 'center', padding: 6, background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#ccc' }}>
            <ChevronRight size={14} />
          </Link>
        ) : <div style={{ width: 28 }} />}

        <div style={{ width: 1, height: 18, background: '#2a2a2a' }} />

        <button onClick={() => toggleBookmark(comic.id)} style={controlBtn(bookmarked)}>
          <Bookmark size={14} fill={bookmarked ? '#000' : 'none'} />
        </button>
        <button onClick={toggleFS} style={controlBtn(isFullscreen)}>
          {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
        </button>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={controlBtn()}>
          <ArrowUp size={14} />
        </button>
      </div>

      {/* Chapter Picker Modal */}
      {showChapterPicker && (
        <div onClick={() => setShowChapterPicker(false)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 10, width: '100%', maxWidth: 380, maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Pilih Chapter</span>
              <button onClick={() => setShowChapterPicker(false)} style={{ background: 'none', border: 'none', color: '#777', cursor: 'pointer', fontSize: 10 }}>Tutup</button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {sorted.map(ch => {
                const isCur = ch.id === chapter.id;
                return (
                  <Link key={ch.id} href={`/comics/${comic.slug}/chapter-${ch.chapter_number}`} onClick={() => setShowChapterPicker(false)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 14px', borderBottom: '1px solid #111', background: isCur ? '#fff' : 'transparent', color: isCur ? '#000' : '#ccc', textDecoration: 'none', fontSize: 10, fontWeight: isCur ? 700 : 500 }}>
                    <span>Chapter {ch.chapter_number}{ch.title ? ` — ${ch.title}` : ''}</span>
                    <span style={{ fontSize: 8, color: isCur ? '#333' : '#555' }}>{ch.pages.length} hal</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div onClick={() => setShowSettings(false)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 10, width: '100%', maxWidth: 360, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Pengaturan Pembaca</span>
              <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', color: '#777', cursor: 'pointer', fontSize: 10 }}>Selesai</button>
            </div>

            {READER_SETTING_GROUPS.map(({ label, key, opts }) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 8, fontWeight: 700, color: '#666', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {opts.map(o => {
                    const isActive = readerSettings[key] === o.v;
                    return (
                      <button key={o.v} onClick={() => applySetting(key, o.v)}
                        style={{ padding: '6px 10px', background: isActive ? '#fff' : '#1a1a1a', border: `1px solid ${isActive ? '#fff' : '#2a2a2a'}`, borderRadius: 6, color: isActive ? '#000' : '#888', fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
                        {o.l}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
