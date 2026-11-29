'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import ComicFormModal from '@/components/admin/ComicFormModal';
import UserAvatar from '@/components/UserAvatar';
import { formatNumber, formatShortDate } from '@/lib/utils/format';
import {
  Plus,
  BookOpen,
  FileArchive,
  Layers,
  Trash2,
  TrendingUp,
  Database,
  Eye,
  Users,
  ExternalLink,
} from 'lucide-react';

interface AnalyticsData {
  totals: { visits: number; uniqueVisitors: number; today: number };
}

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 800,
  color: '#fff',
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

export default function AdminOverviewPage() {
  const { comics, chapters, comments, users, deleteComment } = useStore();
  const [showComicModal, setShowComicModal] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((data: { available?: boolean; data?: AnalyticsData | null }) => {
        if (!cancelled && data.available && data.data) setAnalytics(data.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const totalViews = comics.reduce((acc, c) => acc + (c.views_count || 0), 0);
  const avgRating = comics.length > 0 ? (comics.reduce((acc, c) => acc + (c.rating || 0), 0) / comics.length).toFixed(2) : '0.00';
  const totalPages = chapters.reduce((acc, ch) => acc + (ch.pages?.length || 0), 0);
  const manhwaCount = comics.filter((c) => c.type === 'manhwa').length;
  const mangaCount = comics.filter((c) => c.type === 'manga').length;
  const ongoingCount = comics.filter((c) => c.status === 'ongoing').length;

  const recentComics = [...comics]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);
  const popularComics = [...comics].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5);
  const recentComments = [...comments]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const kpiCard = (label: string, icon: React.ReactNode, value: React.ReactNode, sub: React.ReactNode) => (
    <div style={{ padding: '14px 18px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
        {icon}
      </div>
      <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>{value}</div>
      <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>{sub}</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0 }}>Ringkasan</h1>
          <p style={{ fontSize: 12, color: '#777', margin: '4px 0 0' }}>Pantau performa konten, pembaca, dan komunitas dari satu tempat</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => setShowComicModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#ffffff', color: '#000000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
          >
            <Plus size={14} />
            <span>Tambah Komik</span>
          </button>
          <Link
            href="/admin/upload-zip"
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: '#141414', border: '1px solid #282828', borderRadius: 8, color: '#ddd', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}
          >
            <FileArchive size={14} />
            <span>Unggah ZIP</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        {kpiCard(
          'Koleksi Komik',
          <BookOpen size={14} color="#60a5fa" />,
          <>
            {comics.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Judul</span>
          </>,
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span>{manhwaCount} Manhwa</span>·<span>{mangaCount} Manga</span>·<span>{ongoingCount} Ongoing</span>
          </span>
        )}
        {kpiCard(
          'Total Chapter',
          <Layers size={14} color="#34d399" />,
          <>
            {chapters.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Chapter</span>
          </>,
          <span>
            {totalPages} Halaman · Rata-rata {(chapters.length / (comics.length || 1)).toFixed(1)} ch/komik
          </span>
        )}
        {kpiCard(
          'Pembaca & Rating',
          <TrendingUp size={14} color="#fbbf24" />,
          <>
            {formatNumber(totalViews)} <span style={{ fontSize: 13, fontWeight: 500, color: '#fbbf24' }}>⭐ {avgRating}</span>
          </>,
          <span>Akumulasi tayangan seluruh komik terbit</span>
        )}
        {kpiCard(
          'Kunjungan Situs',
          <Eye size={14} color="#4ade80" />,
          analytics ? (
            <>
              {formatNumber(analytics.totals.today)} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Hari ini</span>
            </>
          ) : (
            <span style={{ fontSize: 15, color: '#666', fontWeight: 600 }}>—</span>
          ),
          <span>
            {analytics ? `${formatNumber(analytics.totals.visits)} total · ${formatNumber(analytics.totals.uniqueVisitors)} pengunjung unik` : 'Menunggu data kunjungan…'}
          </span>
        )}
        {kpiCard(
          'Komunitas & Sistem',
          <Database size={14} color="#a78bfa" />,
          <>
            {users.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Akun</span>
          </>,
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#4ade80' }}>● Supabase Aktif</span>
            <span>·</span>
            <span>{comments.length} Komentar</span>
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
        {/* Komik terbaru diperbarui */}
        <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={sectionTitleStyle}>
              <BookOpen size={14} color="#60a5fa" />
              Komik Terbaru Diperbarui
            </h2>
            <Link href="/admin/komik" style={{ fontSize: 11, color: '#888', textDecoration: 'none' }}>
              Kelola →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {recentComics.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: '#666', fontSize: 12 }}>Belum ada komik.</div>}
            {recentComics.map((c) => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderBottom: '1px solid #141414' }}>
                <img src={c.cover_url} alt={c.title} style={{ width: 30, height: 40, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                  <div style={{ fontSize: 10, color: '#777', marginTop: 2 }}>
                    {chapters.filter((ch) => ch.comic_id === c.id).length} chapter · {formatShortDate(c.updated_at)}
                  </div>
                </div>
                <Link href={`/comics/${c.slug}`} target="_blank" style={{ color: '#666', display: 'flex' }} title="Buka halaman publik">
                  <ExternalLink size={13} />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Komik terpopuler */}
        <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={sectionTitleStyle}>
              <TrendingUp size={14} color="#fbbf24" />
              Komik Terpopuler
            </h2>
            <Link href="/admin/statistik" style={{ fontSize: 11, color: '#888', textDecoration: 'none' }}>
              Statistik →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {popularComics.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: '#666', fontSize: 12 }}>Belum ada komik.</div>}
            {popularComics.map((c, i) => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderBottom: '1px solid #141414' }}>
                <span style={{ fontSize: 13, fontWeight: 900, color: i === 0 ? '#C9A227' : '#555', width: 18 }}>{i + 1}</span>
                <img src={c.cover_url} alt={c.title} style={{ width: 30, height: 40, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                  <div style={{ fontSize: 10, color: '#777', marginTop: 2 }}>⭐ {c.rating.toFixed(2)}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Eye size={11} />
                  {formatNumber(c.views_count)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Komentar terbaru */}
        <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={sectionTitleStyle}>
              <Users size={14} color="#a78bfa" />
              Komentar Terbaru
            </h2>
            <Link href="/admin/komentar" style={{ fontSize: 11, color: '#888', textDecoration: 'none' }}>
              Moderasi →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {recentComments.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: '#666', fontSize: 12 }}>Belum ada komentar pembaca.</div>}
            {recentComments.map((comment) => (
              <div key={comment.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 18px', borderBottom: '1px solid #141414' }}>
                <UserAvatar src={comment.user?.avatar_url} alt={comment.user?.username} size={26} radius={8} borderColor="#282828" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>{comment.user?.username}</span>
                    <span style={{ fontSize: 10, color: '#666' }}>{formatShortDate(comment.created_at)}</span>
                    {comment.is_spoiler && (
                      <span style={{ fontSize: 8, fontWeight: 800, background: '#ff4d4f20', color: '#ff4d4f', border: '1px solid #ff4d4f', padding: '1px 5px', borderRadius: 3 }}>
                        SPOILER
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: '#aaa', margin: '3px 0 0', wordBreak: 'break-word', lineHeight: 1.4 }}>{comment.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Hapus komentar ini?')) deleteComment(comment.id);
                  }}
                  style={{ padding: 5, background: '#1a0d0d', border: '1px solid #3a1a1a', borderRadius: 6, color: '#f87171', cursor: 'pointer', display: 'flex', flexShrink: 0 }}
                  title="Hapus komentar"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showComicModal && <ComicFormModal comic={null} onClose={() => setShowComicModal(false)} />}
    </div>
  );
}
