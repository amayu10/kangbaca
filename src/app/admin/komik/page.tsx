'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import ComicFormModal from '@/components/admin/ComicFormModal';
import ComicChaptersManager from '@/components/admin/ComicChaptersManager';
import { Comic } from '@/types/comic';
import { formatNumber, formatShortDate } from '@/lib/utils/format';
import {
  Plus,
  Search,
  Layers,
  Edit3,
  Trash2,
  ExternalLink,
  BookOpen,
  Star,
  Eye,
  Filter,
  LayoutGrid,
  List,
  Sparkles,
  X,
  CheckCircle2,
  Clock,
  ChevronRight,
} from 'lucide-react';

export default function AdminComicsPage() {
  const { comics, chapters, deleteComic } = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [showComicModal, setShowComicModal] = useState(false);
  const [editingComic, setEditingComic] = useState<Comic | null>(null);
  const [detailComicId, setDetailComicId] = useState<string | null>(null);

  // Statistics calculation
  const stats = useMemo(() => {
    const totalComics = comics.length;
    const totalChapters = chapters.length;
    const totalViews = comics.reduce((acc, c) => acc + (c.views_count || 0), 0);
    const avgRating = totalComics > 0
      ? (comics.reduce((acc, c) => acc + (c.rating || 0), 0) / totalComics).toFixed(2)
      : '0.00';
    return { totalComics, totalChapters, totalViews, avgRating };
  }, [comics, chapters]);

  // Filtered comics
  const filteredComics = useMemo(() => {
    return comics.filter((c) => {
      const matchSearch =
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.author.toLowerCase().includes(search.toLowerCase()) ||
        c.artist.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || c.type === typeFilter;
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [comics, search, typeFilter, statusFilter]);

  // Comic Chapter Manager View
  const detailedComic = comics.find((c) => c.id === detailComicId);
  if (detailComicId && detailedComic) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <ComicChaptersManager
          comic={detailedComic}
          onBack={() => setDetailComicId(null)}
          onEditComic={(c) => setEditingComic(c)}
          onOpenZipUploader={(comicId) => {
            window.location.href = `/admin/upload-zip?comic=${encodeURIComponent(comicId)}`;
          }}
        />
        {showComicModal || editingComic ? (
          <ComicFormModal
            comic={editingComic}
            onClose={() => {
              setShowComicModal(false);
              setEditingComic(null);
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 1400, margin: '0 auto' }}>
      
      {/* ── Top Header & Stats ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#a1a1aa', marginBottom: 4 }}>
              <span>Admin</span>
              <ChevronRight size={12} />
              <span style={{ color: '#e4e4e7', fontWeight: 600 }}>Katalog Komik</span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fafafa', margin: 0, letterSpacing: '-0.02em' }}>
              Manajemen Komik
            </h1>
            <p style={{ fontSize: 13, color: '#71717a', margin: '4px 0 0' }}>
              Kelola daftar judul, metadata, genre, dan publikasi chapter komik
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowComicModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 18px',
              background: '#fafafa',
              color: '#09090b',
              border: 'none',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(255,255,255,0.12)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-1px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Tambah Komik Baru</span>
          </button>
        </div>

        {/* ── Quick KPI Stat Cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div style={{ padding: '14px 16px', background: '#121215', border: '1px solid #27272a', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: '#1e1e24', border: '1px solid #33333d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#a1a1aa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Judul</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#fafafa', marginTop: 1 }}>{stats.totalComics} Komik</div>
            </div>
          </div>

          <div style={{ padding: '14px 16px', background: '#121215', border: '1px solid #27272a', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: '#1e1e24', border: '1px solid #33333d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
              <Layers size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#a1a1aa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Chapter</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#fafafa', marginTop: 1 }}>{stats.totalChapters} Chapter</div>
            </div>
          </div>

          <div style={{ padding: '14px 16px', background: '#121215', border: '1px solid #27272a', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: '#1e1e24', border: '1px solid #33333d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
              <Eye size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#a1a1aa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Tayangan</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#fafafa', marginTop: 1 }}>{formatNumber(stats.totalViews)}</div>
            </div>
          </div>

          <div style={{ padding: '14px 16px', background: '#121215', border: '1px solid #27272a', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: '#1e1e24', border: '1px solid #33333d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
              <Star size={18} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#a1a1aa', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Rata-rata Rating</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#fafafa', marginTop: 1 }}>⭐ {stats.avgRating}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Toolbar: Search, Filters & View Toggle ── */}
      <div style={{ background: '#121215', border: '1px solid #27272a', borderRadius: 12, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          
          {/* Search Bar */}
          <div style={{ position: 'relative', width: 320, maxWidth: '100%' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#71717a', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Cari judul komik, pengarang, ilustrator..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 32px 8px 34px',
                background: '#09090b',
                border: '1px solid #27272a',
                borderRadius: 8,
                color: '#fafafa',
                fontSize: 12,
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = '#52525b')}
              onBlur={(e) => (e.currentTarget.style.borderColor = '#27272a')}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', padding: 2, display: 'flex' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Type Filter Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#09090b', border: '1px solid #27272a', padding: 3, borderRadius: 8, overflowX: 'auto' }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: '#71717a', padding: '0 6px', textTransform: 'uppercase' }}>Tipe:</span>
            {[
              { id: 'all', label: 'Semua' },
              { id: 'manhwa', label: 'Manhwa' },
              { id: 'manga', label: 'Manga' },
              { id: 'manhua', label: 'Manhua' },
            ].map((t) => {
              const active = typeFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: active ? 700 : 500,
                    background: active ? '#27272a' : 'transparent',
                    color: active ? '#fafafa' : '#a1a1aa',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Status Filter & View Mode */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#09090b', border: '1px solid #27272a', padding: 3, borderRadius: 8 }}>
              {[
                { id: 'all', label: 'Semua Status' },
                { id: 'ongoing', label: 'Ongoing' },
                { id: 'completed', label: 'Tamat' },
              ].map((s) => {
                const active = statusFilter === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatusFilter(s.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: active ? 700 : 500,
                      background: active ? '#27272a' : 'transparent',
                      color: active ? '#fafafa' : '#a1a1aa',
                      border: 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s',
                    }}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle (Table / Grid) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: '#09090b', border: '1px solid #27272a', padding: 3, borderRadius: 8 }}>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Tampilan Tabel"
                style={{
                  padding: '5px 8px',
                  borderRadius: 6,
                  background: viewMode === 'table' ? '#27272a' : 'transparent',
                  color: viewMode === 'table' ? '#fafafa' : '#71717a',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <List size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                title="Tampilan Grid Galeri"
                style={{
                  padding: '5px 8px',
                  borderRadius: 6,
                  background: viewMode === 'grid' ? '#27272a' : 'transparent',
                  color: viewMode === 'grid' ? '#fafafa' : '#71717a',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LayoutGrid size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter summary bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#71717a', paddingTop: 4, borderTop: '1px solid #1f1f23' }}>
          <span>
            Menampilkan <strong style={{ color: '#fafafa' }}>{filteredComics.length}</strong> dari {comics.length} judul komik
          </span>
          {(search || typeFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setStatusFilter('all');
              }}
              style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <X size={12} />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* ── View: Table View ── */}
      {viewMode === 'table' && (
        <div style={{ background: '#121215', border: '1px solid #27272a', borderRadius: 12, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#09090b', borderBottom: '1px solid #27272a', color: '#a1a1aa', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <th style={{ padding: '12px 18px', minWidth: 320, whiteSpace: 'nowrap' }}>Komik &amp; Informasi</th>
                  <th style={{ padding: '12px 14px', minWidth: 100, whiteSpace: 'nowrap' }}>Tipe</th>
                  <th style={{ padding: '12px 14px', minWidth: 110, whiteSpace: 'nowrap' }}>Status</th>
                  <th style={{ padding: '12px 16px', minWidth: 140, whiteSpace: 'nowrap' }}>Rating &amp; Views</th>
                  <th style={{ padding: '12px 16px', minWidth: 130, whiteSpace: 'nowrap' }}>Chapter</th>
                  <th style={{ padding: '12px 14px', minWidth: 110, whiteSpace: 'nowrap' }}>Update</th>
                  <th style={{ padding: '12px 18px', minWidth: 190, whiteSpace: 'nowrap', textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredComics.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '48px 16px', textAlign: 'center', color: '#71717a' }}>
                      <BookOpen size={32} style={{ margin: '0 auto 10px', color: '#3f3f46' }} />
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#e4e4e7', marginBottom: 4 }}>Tidak Ada Komik</div>
                      <p style={{ fontSize: 12, color: '#71717a', margin: 0 }}>
                        {comics.length === 0
                          ? 'Belum ada komik yang ditambahkan. Silakan klik tombol "Tambah Komik Baru" di atas.'
                          : 'Tidak ada komik yang cocok dengan kriteria pencarian atau filter yang dipilih.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredComics.map((c) => {
                    const comicChaptersCount = chapters.filter((ch) => ch.comic_id === c.id).length;
                    const typeColor =
                      c.type === 'manhwa'
                        ? { bg: 'rgba(99,102,241,0.1)', text: '#818cf8', border: 'rgba(99,102,241,0.25)' }
                        : c.type === 'manga'
                        ? { bg: 'rgba(244,63,94,0.1)', text: '#fb7185', border: 'rgba(244,63,94,0.25)' }
                        : { bg: 'rgba(245,158,11,0.1)', text: '#fbbf24', border: 'rgba(245,158,11,0.25)' };

                    return (
                      <tr
                        key={c.id}
                        style={{ borderBottom: '1px solid #1e1e24', color: '#e4e4e7', transition: 'background 0.15s' }}
                        className="hover:bg-[#18181d]"
                      >
                        {/* Title & Info */}
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                            <div style={{ width: 48, height: 66, borderRadius: 6, overflow: 'hidden', border: '1px solid #27272a', flexShrink: 0, background: '#09090b', boxShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                              <img
                                src={c.cover_url}
                                alt={c.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = '/logo.png';
                                }}
                              />
                            </div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <button
                                type="button"
                                onClick={() => setDetailComicId(c.id)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  textAlign: 'left',
                                  fontWeight: 700,
                                  color: '#fafafa',
                                  fontSize: 13,
                                  marginBottom: 3,
                                  cursor: 'pointer',
                                  display: 'block',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: 280,
                                  transition: 'color 0.15s',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = '#fbbf24')}
                                onMouseLeave={(e) => (e.currentTarget.style.color = '#fafafa')}
                                title="Klik untuk mengelola chapter komik ini"
                              >
                                {c.title}
                              </button>
                              <div style={{ fontSize: 11, color: '#71717a', marginBottom: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {c.author || 'Anonim'} {c.artist ? `· ${c.artist}` : ''}
                              </div>
                              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                {c.genres?.slice(0, 3).map((g) => (
                                  <span
                                    key={g.id}
                                    style={{
                                      fontSize: 9,
                                      fontWeight: 600,
                                      background: '#1a1a20',
                                      border: '1px solid #2c2c36',
                                      padding: '1px 6px',
                                      borderRadius: 4,
                                      color: '#a1a1aa',
                                    }}
                                  >
                                    {g.name}
                                  </span>
                                ))}
                                {(c.genres?.length || 0) > 3 && (
                                  <span style={{ fontSize: 9, color: '#71717a', padding: '1px 3px' }}>
                                    +{(c.genres?.length || 0) - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Type */}
                        <td style={{ padding: '14px 14px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              borderRadius: 6,
                              fontSize: 10,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              background: typeColor.bg,
                              color: typeColor.text,
                              border: `1px solid ${typeColor.border}`,
                            }}
                          >
                            {c.type}
                          </span>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 14px' }}>
                          {c.status === 'ongoing' ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 6, background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)', fontSize: 11, fontWeight: 600 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
                              Ongoing
                            </span>
                          ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 6, background: '#1c1c22', color: '#a1a1aa', border: '1px solid #2e2e38', fontSize: 11, fontWeight: 600 }}>
                              <CheckCircle2 size={11} color="#a1a1aa" />
                              Tamat
                            </span>
                          )}
                        </td>

                        {/* Rating & Views */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span>⭐</span>
                              <span>{c.rating ? c.rating.toFixed(2) : '0.00'}</span>
                            </div>
                            <div style={{ fontSize: 11, color: '#71717a', whiteSpace: 'nowrap' }}>
                              {formatNumber(c.views_count || 0)} views
                            </div>
                          </div>
                        </td>

                        {/* Chapters Count */}
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#fafafa', whiteSpace: 'nowrap' }}>
                              {comicChaptersCount} Chapter
                            </div>
                            {c.latest_chapter != null ? (
                              <div style={{ fontSize: 10, color: '#a1a1aa', background: '#1c1c24', padding: '1px 6px', borderRadius: 4, width: 'fit-content' }}>
                                Terbaru: Ch.{c.latest_chapter}
                              </div>
                            ) : (
                              <div style={{ fontSize: 10, color: '#52525b' }}>Belum ada rilis</div>
                            )}
                          </div>
                        </td>

                        {/* Updated Date */}
                        <td style={{ padding: '14px 14px', fontSize: 11, color: '#71717a', whiteSpace: 'nowrap' }}>
                          {formatShortDate(c.updated_at)}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {/* Primary button: Kelola Chapter (Sleek dark button, never awkward white box) */}
                            <button
                              type="button"
                              onClick={() => setDetailComicId(c.id)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '6px 12px',
                                background: '#27272a',
                                color: '#fafafa',
                                border: '1px solid #3f3f46',
                                borderRadius: 6,
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all 0.15s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#3f3f46';
                                e.currentTarget.style.borderColor = '#52525b';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = '#27272a';
                                e.currentTarget.style.borderColor = '#3f3f46';
                              }}
                              title="Buka pengelola chapter komik ini"
                            >
                              <Layers size={13} color="#fbbf24" />
                              <span>Kelola Chapter</span>
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => setEditingComic(c)}
                              style={{
                                padding: 7,
                                background: '#18181b',
                                border: '1px solid #27272a',
                                borderRadius: 6,
                                color: '#e4e4e7',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = '#27272a')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = '#18181b')}
                              title="Edit metadata komik"
                            >
                              <Edit3 size={13} />
                            </button>

                            {/* Public Link */}
                            <Link
                              href={`/comics/${c.slug}`}
                              target="_blank"
                              style={{
                                padding: 7,
                                background: '#18181b',
                                border: '1px solid #27272a',
                                borderRadius: 6,
                                color: '#a1a1aa',
                                display: 'flex',
                                alignItems: 'center',
                                textDecoration: 'none',
                                transition: 'all 0.15s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#27272a';
                                e.currentTarget.style.color = '#fff';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = '#18181b';
                                e.currentTarget.style.color = '#a1a1aa';
                              }}
                              title="Buka halaman publik komik"
                            >
                              <ExternalLink size={13} />
                            </Link>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Hapus komik "${c.title}" beserta seluruh chapternya secara permanen?`)) {
                                  if (detailComicId === c.id) setDetailComicId(null);
                                  deleteComic(c.id);
                                }
                              }}
                              style={{
                                padding: 7,
                                background: 'rgba(239,68,68,0.08)',
                                border: '1px solid rgba(239,68,68,0.2)',
                                borderRadius: 6,
                                color: '#f87171',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(239,68,68,0.18)';
                                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
                                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
                              }}
                              title="Hapus komik"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── View: Grid Card View (Alternative visual mode) ── */}
      {viewMode === 'grid' && (
        <div>
          {filteredComics.length === 0 ? (
            <div style={{ padding: '60px 16px', textAlign: 'center', background: '#121215', border: '1px solid #27272a', borderRadius: 12 }}>
              <BookOpen size={36} style={{ margin: '0 auto 12px', color: '#3f3f46' }} />
              <div style={{ fontSize: 15, fontWeight: 700, color: '#fafafa', marginBottom: 6 }}>Tidak Ada Komik</div>
              <p style={{ fontSize: 12, color: '#71717a', margin: 0 }}>Coba sesuaikan kata kunci pencarian atau filter.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {filteredComics.map((c) => {
                const comicChaptersCount = chapters.filter((ch) => ch.comic_id === c.id).length;
                return (
                  <div
                    key={c.id}
                    style={{
                      background: '#121215',
                      border: '1px solid #27272a',
                      borderRadius: 12,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3f3f46';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#27272a';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{ display: 'flex', gap: 12, padding: 12, flex: 1 }}>
                      <div style={{ width: 70, height: 96, borderRadius: 8, overflow: 'hidden', border: '1px solid #27272a', flexShrink: 0, background: '#09090b' }}>
                        <img
                          src={c.cover_url}
                          alt={c.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/logo.png';
                          }}
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                            <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', padding: '1px 5px', borderRadius: 4, background: '#27272a', color: '#38bdf8' }}>
                              {c.type}
                            </span>
                            <span style={{ fontSize: 10, color: c.status === 'ongoing' ? '#34d399' : '#a1a1aa', fontWeight: 600 }}>
                              ● {c.status === 'ongoing' ? 'Ongoing' : 'Tamat'}
                            </span>
                          </div>
                          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#fafafa', margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.title}
                          </h3>
                          <div style={{ fontSize: 11, color: '#71717a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }}>
                            {c.author || 'Anonim'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: '#a1a1aa', borderTop: '1px solid #1e1e24', paddingTop: 6 }}>
                          <span style={{ color: '#fbbf24', fontWeight: 700 }}>⭐ {c.rating ? c.rating.toFixed(2) : '0.00'}</span>
                          <span>{comicChaptersCount} Chapter</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Card Actions */}
                    <div style={{ padding: '8px 12px', background: '#09090b', borderTop: '1px solid #27272a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => setDetailComicId(c.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '5px 10px',
                          background: '#27272a',
                          color: '#fafafa',
                          border: 'none',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          flex: 1,
                          justifyContent: 'center',
                        }}
                      >
                        <Layers size={13} color="#fbbf24" />
                        <span>Kelola Chapter</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingComic(c)}
                        style={{ padding: '5px 8px', background: '#18181b', border: '1px solid #27272a', borderRadius: 6, color: '#e4e4e7', cursor: 'pointer' }}
                        title="Edit Info"
                      >
                        <Edit3 size={13} />
                      </button>
                      <Link
                        href={`/comics/${c.slug}`}
                        target="_blank"
                        style={{ padding: '5px 8px', background: '#18181b', border: '1px solid #27272a', borderRadius: 6, color: '#a1a1aa', display: 'flex', alignItems: 'center' }}
                        title="Buka Halaman"
                      >
                        <ExternalLink size={13} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Hapus komik "${c.title}"?`)) deleteComic(c.id);
                        }}
                        style={{ padding: '5px 8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, color: '#f87171', cursor: 'pointer' }}
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Modals ── */}
      {showComicModal && <ComicFormModal comic={null} onClose={() => setShowComicModal(false)} />}
      {editingComic && <ComicFormModal comic={editingComic} onClose={() => setEditingComic(null)} />}
    </div>
  );
}
