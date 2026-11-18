'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import BulkZipUploader from '@/components/admin/BulkZipUploader';
import ComicChaptersManager from '@/components/admin/ComicChaptersManager';
import { Comic, ComicType, ComicStatus } from '@/types/comic';
import { INITIAL_GENRES } from '@/lib/data/initialData';
import { formatNumber, formatShortDate } from '@/lib/utils/format';
import {
  ShieldCheck,
  Plus,
  BookOpen,
  FileArchive,
  Layers,
  Trash2,
  Edit,
  Eye,
  MessageSquare,
  Search,
  RotateCcw,
  X,
  Users,
  UserPlus,
  Lock,
  LogOut,
  AlertCircle,
  CheckCircle2,
  User,
  Shield,
  TrendingUp,
  Database,
  BarChart2,
  CheckCircle,
  ExternalLink,
  Upload
} from 'lucide-react';
import KangBacaLogo from '@/components/KangBacaLogo';
import UserAvatar from '@/components/UserAvatar';

type AdminTab = 'comics' | 'zip-uploader' | 'chapters' | 'comments' | 'users';

export default function AdminPage() {
  const router = useRouter();
  const {
    comics,
    chapters,
    comments,
    addComic,
    updateComic,
    deleteComic,
    addChapter,
    updateChapter,
    deleteChapter,
    deleteComment,
    users,
    currentUser,
    login,
    logout,
    addAdminUser,
    updateUserRole,
    deleteUser,
    resetToDefaultData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('comics');
  const [comicSearch, setComicSearch] = useState('');
  const [comicTypeFilter, setComicTypeFilter] = useState<string>('all');
  const [comicStatusFilter, setComicStatusFilter] = useState<string>('all');
  const [showAddComicModal, setShowAddComicModal] = useState(false);
  const [editingComic, setEditingComic] = useState<Comic | null>(null);

  // Admin login states (shown when unauthenticated or non-admin)
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);

  // Users Tab states
  const [userSearch, setUserSearch] = useState('');
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [addAdminError, setAddAdminError] = useState<string | null>(null);
  const [addAdminSuccess, setAddAdminSuccess] = useState<string | null>(null);

  // Drilldown to specific comic chapter management from Comics tab
  const [selectedComicForDetailId, setSelectedComicForDetailId] = useState<string | null>(null);

  // Form states for Add/Edit Comic
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formSynopsis, setFormSynopsis] = useState('');
  const [formCover, setFormCover] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formArtist, setFormArtist] = useState('');
  const [formType, setFormType] = useState<ComicType>('manhwa');
  const [formStatus, setFormStatus] = useState<ComicStatus>('ongoing');
  const [formGenres, setFormGenres] = useState<string[]>(['action']);

  // Cover upload
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);

  // Selected comic for Chapter Manager tab
  const [selectedComicIdForChapters, setSelectedComicIdForChapters] = useState(comics[0]?.id || '');

  // Filtered comics
  const filteredComics = comics.filter((c) => {
    const matchSearch =
      c.title.toLowerCase().includes(comicSearch.toLowerCase()) ||
      c.author.toLowerCase().includes(comicSearch.toLowerCase()) ||
      c.artist.toLowerCase().includes(comicSearch.toLowerCase());
    const matchType = comicTypeFilter === 'all' || c.type === comicTypeFilter;
    const matchStatus = comicStatusFilter === 'all' || c.status === comicStatusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const selectedComic = comics.find((c) => c.id === selectedComicIdForChapters) || comics[0];
  const detailedComic = comics.find((c) => c.id === selectedComicForDetailId);

  const resetForm = () => {
    setFormTitle('');
    setFormSlug('');
    setFormSynopsis('');
    setFormCover('');
    setFormAuthor('');
    setFormArtist('');
    setFormType('manhwa');
    setFormStatus('ongoing');
    setFormGenres(['action']);
    setEditingComic(null);
    setCoverUploadError(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowAddComicModal(true);
  };

  const openEditModal = (comic: Comic) => {
    setEditingComic(comic);
    setFormTitle(comic.title);
    setFormSlug(comic.slug);
    setFormSynopsis(comic.synopsis);
    setFormCover(comic.cover_url);
    setFormAuthor(comic.author);
    setFormArtist(comic.artist);
    setFormType(comic.type);
    setFormStatus(comic.status);
    setFormGenres(comic.genres?.map((g) => g.slug) || ['action']);
    setCoverUploadError(null);
    setShowAddComicModal(true);
  };

  const handleSaveComic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formSlug.trim() || !formCover.trim()) return;

    const selectedGenreObjects = INITIAL_GENRES.filter((g) =>
      formGenres.includes(g.slug)
    );

    if (editingComic) {
      updateComic(editingComic.id, {
        title: formTitle,
        slug: formSlug,
        synopsis: formSynopsis,
        cover_url: formCover,
        author: formAuthor,
        artist: formArtist,
        type: formType,
        status: formStatus,
        genres: selectedGenreObjects,
      });
    } else {
      addComic({
        title: formTitle,
        slug: formSlug,
        synopsis: formSynopsis,
        cover_url: formCover,
        author: formAuthor,
        artist: formArtist,
        type: formType,
        status: formStatus,
        rating: 4.85,
        latest_chapter: 1,
        genres: selectedGenreObjects,
      });
    }

    setShowAddComicModal(false);
    resetForm();
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setCoverUploadError(null);
    setCoverUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('comicId', formSlug.trim() || 'komik');
      body.append('kind', 'cover');
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = (await res.json()) as { success?: boolean; url?: string; error?: string };
      if (!res.ok || !data.success || !data.url) {
        setCoverUploadError(data.error || 'Gagal mengunggah cover.');
        return;
      }
      setFormCover(data.url);
    } catch {
      setCoverUploadError('Gagal mengunggah cover. Periksa koneksi lalu coba lagi.');
    } finally {
      setCoverUploading(false);
    }
  };

  const toggleFormGenre = (slug: string) => {
    setFormGenres((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (!editingComic) {
      setFormSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
      );
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    background: '#111',
    border: '1px solid #333',
    borderRadius: 8,
    color: '#fff',
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 12,
    fontWeight: 700,
    color: '#ccc',
    marginBottom: 6,
  };

  // Admin Login Handler
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError(null);
    setAdminLoginLoading(true);

    const res = await login(adminUsername.trim(), adminPassword);
    if (!res.success) {
      setAdminLoginError(res.error || 'Login gagal.');
      setAdminLoginLoading(false);
      return;
    }
    if (res.user?.role !== 'admin') {
      setAdminLoginError('Akun ini bukan administrator. Silakan login dengan akun admin.');
      logout();
      setAdminLoginLoading(false);
      return;
    }
    setAdminLoginLoading(false);
  };

  // Admin gate: show login if not admin
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 400, background: '#0e0e0e', border: '1px solid #262626', borderRadius: 16, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,0.9)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <KangBacaLogo height={50} linkTo="" />
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>Admin Dashboard</h1>
            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>
              Login dengan akun administrator untuk mengakses CMS
            </p>
          </div>

          {adminLoginError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#200f0f', border: '1px solid #5c1d1d', borderRadius: 8, color: '#f87171', fontSize: 12, marginBottom: 16 }}>
              <AlertCircle size={14} style={{ flexShrink: 0 }} />
              <span>{adminLoginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Username / Email</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#666', pointerEvents: 'none' }} />
                <input type="text" placeholder="admin" value={adminUsername} onChange={e => setAdminUsername(e.target.value)}
                  style={{ ...inputStyle, paddingLeft: 36 }} autoFocus />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#666', pointerEvents: 'none' }} />
                <input type="password" placeholder="admin123" value={adminPassword} onChange={e => setAdminPassword(e.target.value)}
                  style={{ ...inputStyle, paddingLeft: 36 }} />
              </div>
            </div>
            <button type="submit" disabled={adminLoginLoading}
              style={{ marginTop: 6, height: 42, borderRadius: 8, background: '#fff', color: '#000', border: 'none', fontSize: 13, fontWeight: 700, cursor: adminLoginLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: adminLoginLoading ? 0.7 : 1 }}>
              <ShieldCheck size={15} />
              {adminLoginLoading ? 'Memproses...' : 'Login sebagai Admin'}
            </button>
          </form>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #1a1a1a', textAlign: 'center' }}>
            <Link href="/" style={{ fontSize: 12, color: '#666', textDecoration: 'none' }}>
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate detailed statistics for informative overview
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const userCount = users.filter((u) => u.role === 'user').length;
  const totalViews = comics.reduce((acc, c) => acc + (c.views_count || 0), 0);
  const avgRating = comics.length > 0
    ? (comics.reduce((acc, c) => acc + (c.rating || 0), 0) / comics.length).toFixed(2)
    : '0.00';
  const totalPages = chapters.reduce((acc, ch) => acc + (ch.pages?.length || 0), 0);
  const manhwaCount = comics.filter((c) => c.type === 'manhwa').length;
  const mangaCount = comics.filter((c) => c.type === 'manga').length;
  const manhuaCount = comics.filter((c) => c.type === 'manhua').length;
  const ongoingCount = comics.filter((c) => c.status === 'ongoing').length;
  const completedCount = comics.filter((c) => c.status === 'completed').length;

  return (
    <div className="container-page" style={{ paddingTop: 20, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, borderBottom: '1px solid #1a1a1a', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 32, height: 32, background: '#141414', border: '1px solid #333', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={18} color="#fff" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0 }}>Panel Kontrol Administrator</h1>
          </div>
          <p style={{ fontSize: 12, color: '#777', margin: 0 }}>
            Masuk sebagai <strong style={{ color: '#fff' }}>{currentUser.username}</strong> ({currentUser.role}) · Basis data terhubung &amp; siap kelola konten
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={openAddModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              background: '#ffffff',
              color: '#000000',
              border: 'none',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Plus size={14} />
            <span>Tambah Komik</span>
          </button>

          <Link
            href="/admin/upload-zip"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              background: '#141414',
              border: '1px solid #282828',
              borderRadius: 8,
              color: '#ddd',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <FileArchive size={14} />
            <span>Unggah ZIP</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              if (confirm('Reset semua data ke konfigurasi awal?')) resetToDefaultData();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '8px 12px',
              background: '#141414',
              border: '1px solid #282828',
              borderRadius: 8,
              color: '#777',
              fontSize: 12,
              cursor: 'pointer',
            }}
            title="Reset Data Lokal"
          >
            <RotateCcw size={12} />
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/');
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              background: '#1a1010',
              border: '1px solid #3a1a1a',
              borderRadius: 8,
              color: '#f87171',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
            title="Keluar dan masuk dengan akun lain"
          >
            <LogOut size={12} />
            <span>Ganti Akun</span>
          </button>
        </div>
      </div>

      {/* INFORMATIVE METRICS KPI GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
        {/* Card 1: Comics Overview */}
        <div style={{ padding: '14px 18px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Koleksi Komik</span>
            <BookOpen size={14} color="#60a5fa" />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
            {comics.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Judul</span>
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span>{manhwaCount} Manhwa</span>·
            <span>{mangaCount} Manga</span>·
            <span>{ongoingCount} Ongoing</span>
          </div>
        </div>

        {/* Card 2: Chapter Stats */}
        <div style={{ padding: '14px 18px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Chapter</span>
            <Layers size={14} color="#34d399" />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
            {chapters.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Chapter</span>
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
            {totalPages} Halaman · Rata-rata {(chapters.length / (comics.length || 1)).toFixed(1)} ch/komik
          </div>
        </div>

        {/* Card 3: Traffic & Rating */}
        <div style={{ padding: '14px 18px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Pembaca &amp; Rating</span>
            <TrendingUp size={14} color="#fbbf24" />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
            {formatNumber(totalViews)} <span style={{ fontSize: 13, fontWeight: 500, color: '#fbbf24' }}>⭐ {avgRating}</span>
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
            Akumulasi tayangan seluruh komik terbit
          </div>
        </div>

        {/* Card 4: Community & Database Status */}
        <div style={{ padding: '14px 18px', background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pengguna &amp; Sistem</span>
            <Database size={14} color="#a78bfa" />
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: '#fff', lineHeight: 1.2 }}>
            {users.length} <span style={{ fontSize: 13, fontWeight: 500, color: '#777' }}>Akun</span>
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#4ade80' }}>● MySQL Aktif</span>
            <span>·</span>
            <span>{comments.length} Komentar</span>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', borderBottom: '1px solid #1a1a1a', paddingBottom: 6 }} className="no-scrollbar">
        {[
          { key: 'comics', label: `Daftar Komik (${comics.length})`, icon: <BookOpen size={14} /> },
          { key: 'chapters', label: `Kelola Chapter (${chapters.length})`, icon: <Layers size={14} /> },
          { key: 'zip-uploader', label: 'Bulk ZIP Uploader', icon: <FileArchive size={14} /> },
          { key: 'comments', label: `Moderasi Komentar (${comments.length})`, icon: <MessageSquare size={14} /> },
          { key: 'users', label: `Pengguna & Akses (${users.length})`, icon: <Users size={14} /> },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key as AdminTab);
                if (tab.key === 'comics') setSelectedComicForDetailId(null);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                background: isActive ? '#ffffff' : '#111111',
                color: isActive ? '#000000' : '#888888',
                border: `1px solid ${isActive ? '#ffffff' : '#262626'}`,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s',
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: COMICS LIST & CRUD */}
      {activeTab === 'comics' && (
        selectedComicForDetailId && detailedComic ? (
          <ComicChaptersManager
            comic={detailedComic}
            onBack={() => setSelectedComicForDetailId(null)}
            onEditComic={(c) => openEditModal(c)}
            onOpenZipUploader={(comicId) => {
              setSelectedComicIdForChapters(comicId);
              setActiveTab('zip-uploader');
              setSelectedComicForDetailId(null);
            }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Filter & Search Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: 1, minWidth: 280 }}>
                <div style={{ position: 'relative', width: 280, maxWidth: '100%' }}>
                  <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#555', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    placeholder="Cari judul, pengarang, ilustrator..."
                    value={comicSearch}
                    onChange={(e) => setComicSearch(e.target.value)}
                    style={{ ...inputStyle, paddingLeft: 34, fontSize: 12 }}
                  />
                </div>

                {/* Type Filter */}
                <select
                  value={comicTypeFilter}
                  onChange={(e) => setComicTypeFilter(e.target.value)}
                  style={{ ...inputStyle, width: 'auto', padding: '6px 12px', fontSize: 12 }}
                >
                  <option value="all">Semua Tipe</option>
                  <option value="manhwa">Manhwa (Korea)</option>
                  <option value="manga">Manga (Jepang)</option>
                  <option value="manhua">Manhua (China)</option>
                </select>

                {/* Status Filter */}
                <select
                  value={comicStatusFilter}
                  onChange={(e) => setComicStatusFilter(e.target.value)}
                  style={{ ...inputStyle, width: 'auto', padding: '6px 12px', fontSize: 12 }}
                >
                  <option value="all">Semua Status</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Tamat</option>
                </select>
              </div>

              <div style={{ fontSize: 12, color: '#666' }}>
                Menampilkan <strong style={{ color: '#fff' }}>{filteredComics.length}</strong> dari {comics.length} judul komik
              </div>
            </div>

            {/* Comics Data Table */}
            <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#111', borderBottom: '1px solid #222', color: '#777', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      <th style={{ padding: '12px 16px' }}>Judul &amp; Informasi Komik</th>
                      <th style={{ padding: '12px 14px' }}>Tipe / Status</th>
                      <th style={{ padding: '12px 14px' }}>Rating &amp; Views</th>
                      <th style={{ padding: '12px 14px' }}>Chapter Terbit</th>
                      <th style={{ padding: '12px 14px' }}>Update</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComics.map((c) => {
                      const comicChaptersCount = chapters.filter((ch) => ch.comic_id === c.id).length;
                      return (
                        <tr
                          key={c.id}
                          style={{ borderBottom: '1px solid #161616', color: '#ddd', transition: 'background 0.15s' }}
                          className="hover:bg-[#121212]"
                        >
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <img
                                src={c.cover_url}
                                alt={c.title}
                                style={{
                                  width: 44,
                                  height: 58,
                                  objectFit: 'cover',
                                  borderRadius: 6,
                                  border: '1px solid #282828',
                                  flexShrink: 0,
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: 13, marginBottom: 2 }}>
                                  {c.title}
                                </div>
                                <div style={{ fontSize: 11, color: '#777', marginBottom: 4 }}>
                                  {c.author || '-'} {c.artist && `· ${c.artist}`}
                                </div>
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                  {c.genres?.slice(0, 3).map((g) => (
                                    <span key={g.id} style={{ fontSize: 9, background: '#161616', border: '1px solid #282828', padding: '1px 6px', borderRadius: 4, color: '#aaa' }}>
                                      {g.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: '12px 14px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <span style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: '#60a5fa' }}>
                                {c.type}
                              </span>
                              <span style={{ fontSize: 11, color: c.status === 'ongoing' ? '#4ade80' : '#888' }}>
                                ● {c.status === 'ongoing' ? 'Ongoing' : 'Tamat'}
                              </span>
                            </div>
                          </td>

                          <td style={{ padding: '12px 14px' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', marginBottom: 2 }}>
                              ⭐ {c.rating.toFixed(2)}
                            </div>
                            <div style={{ fontSize: 11, color: '#777' }}>
                              {formatNumber(c.views_count)} tayangan
                            </div>
                          </td>

                          <td style={{ padding: '12px 14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>
                                {comicChaptersCount} Ch.
                              </span>
                              {c.latest_chapter && (
                                <span style={{ fontSize: 10, color: '#888', background: '#181818', padding: '2px 6px', borderRadius: 4 }}>
                                  Terbaru: Ch.{c.latest_chapter}
                                </span>
                              )}
                            </div>
                          </td>

                          <td style={{ padding: '12px 14px', fontSize: 11, color: '#666', whiteSpace: 'nowrap' }}>
                            {formatShortDate(c.updated_at)}
                          </td>

                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => setSelectedComicForDetailId(c.id)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '6px 12px',
                                  background: '#ffffff',
                                  color: '#000000',
                                  border: 'none',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                                title="Buka Pengelola Chapter Komik Ini"
                              >
                                <Layers size={13} />
                                <span>Kelola Chapter</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(c)}
                                style={{ padding: 6, background: '#141414', border: '1px solid #282828', borderRadius: 6, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                title="Edit Info Komik"
                              >
                                <Edit size={13} />
                              </button>

                              <Link
                                href={`/comics/${c.slug}`}
                                target="_blank"
                                style={{ padding: 6, background: '#141414', border: '1px solid #282828', borderRadius: 6, color: '#aaa', display: 'flex', alignItems: 'center' }}
                                title="Buka Halaman Publik"
                              >
                                <ExternalLink size={13} />
                              </Link>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Hapus komik "${c.title}" beserta seluruh chapternya?`)) {
                                    if (selectedComicForDetailId === c.id) setSelectedComicForDetailId(null);
                                    deleteComic(c.id);
                                  }
                                }}
                                style={{ padding: 6, background: '#1a1010', border: '1px solid #3a1a1a', borderRadius: 6, color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                title="Hapus Komik"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* TAB 2: CHAPTERS MANAGEMENT (Interactive Comic Grid + Dedicated Manager) */}
      {activeTab === 'chapters' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Comic Switcher Ribbon */}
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
                    onClick={() => setSelectedComicIdForChapters(c.id)}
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
                    <img
                      src={c.cover_url}
                      alt={c.title}
                      style={{ width: 34, height: 46, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </div>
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

          {/* Active Comic Chapter Manager */}
          {selectedComic ? (
            <ComicChaptersManager
              comic={selectedComic}
              onEditComic={(c) => openEditModal(c)}
              onOpenZipUploader={(comicId) => {
                setSelectedComicIdForChapters(comicId);
                setActiveTab('zip-uploader');
              }}
            />
          ) : (
            <div style={{ padding: 36, textAlign: 'center', color: '#666', background: '#0d0d0d', borderRadius: 12 }}>
              Pilih salah satu komik di atas untuk mengelola chapternya.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BULK ZIP UPLOADER */}
      {activeTab === 'zip-uploader' && (
        <BulkZipUploader
          comics={comics}
          initialComicId={selectedComicIdForChapters}
          onSuccess={() => {
            alert('Chapter berhasil dipublikasikan!');
            setActiveTab('chapters');
          }}
        />
      )}

      {/* TAB 4: COMMENTS MODERATION */}
      {activeTab === 'comments' && (
        <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #1a1a1a', fontSize: 13, fontWeight: 700, color: '#fff', display: 'flex', justifyContent: 'space-between' }}>
            <span>Moderasi Diskusi Komentar ({comments.length} Komentar)</span>
            <span style={{ fontSize: 11, color: '#666', fontWeight: 400 }}>Hapus komentar yang melanggar norma komunitas</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {comments.length === 0 ? (
              <div style={{ padding: '36px 20px', textAlign: 'center', color: '#666', fontSize: 13 }}>
                Belum ada komentar pembaca yang dikirim.
              </div>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    padding: '14px 18px',
                    borderBottom: '1px solid #161616',
                    gap: 16,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 0 }}>
                    <UserAvatar
                      src={comment.user?.avatar_url}
                      alt={comment.user?.username}
                      size={32}
                      radius={8}
                      borderColor="#282828"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{comment.user?.username}</span>
                        <span style={{ fontSize: 11, color: '#666' }}>
                          {formatShortDate(comment.created_at)}
                        </span>
                        {comment.is_spoiler && (
                          <span style={{ fontSize: 9, fontWeight: 800, background: '#ff4d4f20', color: '#ff4d4f', border: '1px solid #ff4d4f', padding: '1px 5px', borderRadius: 3 }}>
                            SPOILER
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: 13, color: '#aaa', margin: 0, wordBreak: 'break-word', lineHeight: 1.5 }}>
                        {comment.content}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Hapus komentar ini?')) deleteComment(comment.id);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '5px 12px',
                      background: '#1a0d0d',
                      border: '1px solid #3a1a1a',
                      borderRadius: 6,
                      color: '#f87171',
                      fontSize: 11,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Trash2 size={12} />
                    Hapus
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: USERS MANAGEMENT */}
      {activeTab === 'users' && (() => {
        const filteredUsers = users.filter((u) =>
          u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
          (u.email && u.email.toLowerCase().includes(userSearch.toLowerCase()))
        );

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Search + Add Admin */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ position: 'relative', width: 320, maxWidth: '100%' }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#555', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Cari username atau email pengguna..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  style={{ ...inputStyle, paddingLeft: 34, fontSize: 12 }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddAdminModal(true);
                  setAddAdminError(null);
                  setAddAdminSuccess(null);
                  setNewAdminUsername('');
                  setNewAdminEmail('');
                  setNewAdminPassword('');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  background: '#fff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <UserPlus size={14} />
                <span>Tambah Admin Baru</span>
              </button>
            </div>

            {/* Users Table */}
            <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#111', borderBottom: '1px solid #1a1a1a' }}>
                      <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>User</th>
                      <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Email</th>
                      <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Peran (Role)</th>
                      <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Terdaftar</th>
                      <th style={{ padding: '10px 16px', color: '#666', fontWeight: 700, fontSize: 11, textTransform: 'uppercase' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr
                        key={u.id}
                        style={{ borderBottom: '1px solid #151515', transition: 'background 0.1s' }}
                        className="hover:bg-[#121212]"
                      >
                        <td style={{ padding: '10px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <UserAvatar src={u.avatar_url} alt={u.username} size={28} borderColor="#282828" />
                            <div>
                              <div style={{ fontWeight: 700, color: '#fff', fontSize: 13 }}>{u.username}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '10px 16px', color: '#888', fontSize: 12 }}>{u.email || '—'}</td>
                        <td style={{ padding: '10px 16px' }}>
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: 4,
                              fontSize: 10,
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              background: u.role === 'admin' ? '#fbbf24' : '#222',
                              color: u.role === 'admin' ? '#000' : '#888',
                            }}
                          >
                            {u.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 16px', color: '#666', fontSize: 12, whiteSpace: 'nowrap' }}>
                          {u.created_at ? formatShortDate(u.created_at) : '—'}
                        </td>
                        <td style={{ padding: '10px 16px' }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {u.id !== currentUser.id && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newRole = u.role === 'admin' ? 'user' : 'admin';
                                    if (confirm(`Ubah role ${u.username} menjadi ${newRole}?`)) {
                                      updateUserRole(u.id, newRole);
                                    }
                                  }}
                                  style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: '#141414', border: '1px solid #282828', borderRadius: 6, color: '#aaa', fontSize: 11, cursor: 'pointer' }}
                                >
                                  <Shield size={11} />
                                  <span>{u.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Hapus user ${u.username}?`)) deleteUser(u.id);
                                  }}
                                  style={{ padding: '4px 8px', background: '#1a1010', border: '1px solid #3a1a1a', borderRadius: 6, color: '#f87171', fontSize: 11, cursor: 'pointer' }}
                                  title="Hapus user"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </>
                            )}
                            {u.id === currentUser.id && (
                              <span style={{ fontSize: 11, color: '#555', fontStyle: 'italic' }}>Akun Anda</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Admin Modal */}
      {showAddAdminModal && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddAdminModal(false); }}
        >
          <div style={{ background: '#111', border: '1px solid #282828', borderRadius: 14, width: '100%', maxWidth: 440, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #222' }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Tambah Administrator Baru</h2>
              <button type="button" onClick={() => setShowAddAdminModal(false)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            {addAdminError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#200f0f', border: '1px solid #5c1d1d', borderRadius: 8, color: '#f87171', fontSize: 12, marginBottom: 16 }}>
                <AlertCircle size={14} /><span>{addAdminError}</span>
              </div>
            )}
            {addAdminSuccess && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#0d2214', border: '1px solid #1c522c', borderRadius: 8, color: '#4ade80', fontSize: 12, marginBottom: 16 }}>
                <CheckCircle2 size={14} /><span>{addAdminSuccess}</span>
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAddAdminError(null);
                setAddAdminSuccess(null);
                const res = await addAdminUser({ username: newAdminUsername, email: newAdminEmail, password: newAdminPassword || 'admin' });
                if (!res.success) {
                  setAddAdminError(res.error || 'Gagal menambah admin.');
                  return;
                }
                setAddAdminSuccess(`Admin "${res.user?.username}" berhasil ditambahkan!`);
                setNewAdminUsername('');
                setNewAdminEmail('');
                setNewAdminPassword('');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div>
                <label style={labelStyle}>Username *</label>
                <input type="text" placeholder="Contoh: moderator1" value={newAdminUsername} onChange={(e) => setNewAdminUsername(e.target.value)} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input type="email" placeholder="admin@kangbaca.com" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <input type="password" placeholder="Default: admin" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8, paddingTop: 12, borderTop: '1px solid #222' }}>
                <button type="button" onClick={() => setShowAddAdminModal(false)} style={{ padding: '8px 16px', background: '#1c1c1c', border: '1px solid #333', borderRadius: 8, color: '#aaa', fontSize: 12, cursor: 'pointer' }}>
                  Batal
                </button>
                <button type="submit" style={{ padding: '8px 20px', background: '#fff', color: '#000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  Simpan Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Comic Modal */}
      {showAddComicModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: '#111', border: '1px solid #282828', borderRadius: 14, width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #222' }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>
                {editingComic ? 'Edit Data Komik' : 'Tambah Komik Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddComicModal(false)}
                style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveComic} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>Judul Komik *</label>
                <input
                  type="text"
                  placeholder="misal: Solo Leveling"
                  value={formTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>URL Slug *</label>
                <input
                  type="text"
                  placeholder="misal: solo-leveling"
                  value={formSlug}
                  onChange={(e) => setFormSlug(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Cover Komik *</label>
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={coverUploading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '4px 10px',
                      background: '#1a1a1a',
                      border: '1px solid #333333',
                      borderRadius: 6,
                      color: coverUploading ? '#777777' : '#dddddd',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: coverUploading ? 'wait' : 'pointer',
                    }}
                  >
                    <Upload size={12} />
                    <span>{coverUploading ? 'Mengunggah...' : 'Unggah File'}</span>
                  </button>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleCoverUpload}
                    style={{ display: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {formCover && (
                    <img
                      src={formCover}
                      alt="Pratinjau cover"
                      style={{
                        width: 44,
                        height: 60,
                        objectFit: 'cover',
                        borderRadius: 6,
                        border: '1px solid #2a2a2a',
                        background: '#161616',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Tempel URL atau unggah file gambar"
                    value={formCover}
                    onChange={(e) => setFormCover(e.target.value)}
                    style={{ ...inputStyle, flex: 1, width: 'auto' }}
                    required
                  />
                </div>
                <div style={{ fontSize: 10, color: '#666666', marginTop: 5 }}>
                  JPG, PNG, atau WebP (maks 20 MB). Bisa juga tempel URL gambar eksternal.
                </div>
                {coverUploadError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, color: '#f87171', fontSize: 11 }}>
                    <AlertCircle size={12} style={{ flexShrink: 0 }} />
                    <span>{coverUploadError}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Penulis / Author</label>
                  <input
                    type="text"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Ilustrator / Artist</label>
                  <input
                    type="text"
                    value={formArtist}
                    onChange={(e) => setFormArtist(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Tipe Komik</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ComicType)}
                    style={inputStyle}
                  >
                    <option value="manhwa">Manhwa (Korea)</option>
                    <option value="manga">Manga (Jepang)</option>
                    <option value="manhua">Manhua (China)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ComicStatus)}
                    style={inputStyle}
                  >
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Tamat (Completed)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Sinopsis</label>
                <textarea
                  rows={3}
                  value={formSynopsis}
                  onChange={(e) => setFormSynopsis(e.target.value)}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Genre</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {INITIAL_GENRES.map((g) => {
                    const selected = formGenres.includes(g.slug);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleFormGenre(g.slug)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          background: selected ? '#ffffff' : '#141414',
                          color: selected ? '#000000' : '#777777',
                          border: `1px solid ${selected ? '#ffffff' : '#282828'}`,
                          cursor: 'pointer',
                        }}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12, paddingTop: 14, borderTop: '1px solid #222' }}>
                <button
                  type="button"
                  onClick={() => setShowAddComicModal(false)}
                  style={{ padding: '8px 16px', background: '#1c1c1c', border: '1px solid #333', borderRadius: 8, color: '#aaa', fontSize: 12, cursor: 'pointer' }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', background: '#ffffff', color: '#000000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  {editingComic ? 'Simpan Perubahan' : 'Terbitkan Komik'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
