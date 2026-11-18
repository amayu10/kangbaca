'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Comic, Chapter } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Layers,
  Search,
  Image as ImageIcon,
  UploadCloud,
  X,
  ArrowUp,
  ArrowDown,
  Eye,
  FileArchive,
  AlertCircle,
  FileText
} from 'lucide-react';
import { formatNumber, formatDate } from '@/lib/utils/format';
import { uploadChapterImage } from '@/lib/api/upload';

interface ComicChaptersManagerProps {
  comic: Comic;
  onBack?: () => void;
  onEditComic?: (comic: Comic) => void;
  onOpenZipUploader?: (comicId: string) => void;
}

export default function ComicChaptersManager({
  comic,
  onBack,
  onEditComic,
  onOpenZipUploader,
}: ComicChaptersManagerProps) {
  const { chapters, addChapter, updateChapter, deleteChapter } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

  // Form states inside modal
  const [formChapterNumber, setFormChapterNumber] = useState('');
  const [formChapterTitle, setFormChapterTitle] = useState('');
  const [formPages, setFormPages] = useState<string[]>([]);
  const [bulkUrlInput, setBulkUrlInput] = useState('');
  const [inputMode, setInputMode] = useState<'bulk-url' | 'upload'>('bulk-url');
  const [formError, setFormError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isUploadingPages, setIsUploadingPages] = useState(false);

  // Delete confirmation state
  const [chapterToDelete, setChapterToDelete] = useState<Chapter | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get all chapters for this comic
  const comicChapters = chapters.filter((c) => c.comic_id === comic.id);

  // Filtered & sorted chapters
  const filteredChapters = comicChapters
    .filter((ch) => {
      const matchNumber = ch.chapter_number.toString().includes(searchQuery);
      const matchTitle = (ch.title || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchNumber || matchTitle;
    })
    .sort((a, b) =>
      sortOrder === 'desc'
        ? b.chapter_number - a.chapter_number
        : a.chapter_number - b.chapter_number
    );

  const openAddModal = () => {
    setEditingChapter(null);
    const maxNumber = comicChapters.length > 0
      ? Math.max(...comicChapters.map((ch) => ch.chapter_number))
      : 0;
    setFormChapterNumber((maxNumber + 1).toString());
    setFormChapterTitle('');
    setFormPages([]);
    setBulkUrlInput('');
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setFormChapterNumber(chapter.chapter_number.toString());
    setFormChapterTitle(chapter.title || '');
    setFormPages([...chapter.pages]);
    setBulkUrlInput('');
    setFormError(null);
    setShowModal(true);
  };

  const handleApplyBulkUrls = () => {
    const urls = bulkUrlInput
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    if (urls.length > 0) {
      setFormPages((prev) => [...prev, ...urls]);
      setBulkUrlInput('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Natural sort filenames
    const sortedFiles = Array.from(files).sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );

    setIsUploadingPages(true);
    setFormError(null);
    const uploaded: string[] = [];
    const chapterNumber = Number(formChapterNumber) || 0;

    for (let i = 0; i < sortedFiles.length; i++) {
      const file = sortedFiles[i];
      try {
        uploaded.push(
          await uploadChapterImage(file, comic.id, chapterNumber, formPages.length + i + 1)
        );
      } catch {
        // Fallback so chapters can still be managed while the server is unreachable.
        uploaded.push(await readFileAsDataUrl(file));
      }
    }

    setFormPages((prev) => [...prev, ...uploaded]);
    setIsUploadingPages(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target?.result as string);
      reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
      reader.readAsDataURL(file);
    });

  const movePage = (index: number, direction: 'up' | 'down') => {
    setFormPages((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const removePage = (index: number) => {
    setFormPages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveChapter = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const num = parseFloat(formChapterNumber);
    if (isNaN(num) || num <= 0) {
      setFormError('Nomor chapter harus berupa angka positif yang valid (misal: 1, 2, 2.5).');
      return;
    }

    if (formPages.length === 0) {
      setFormError('Chapter harus memiliki minimal 1 halaman gambar.');
      return;
    }

    const isDuplicate = comicChapters.some(
      (ch) => ch.chapter_number === num && ch.id !== editingChapter?.id
    );
    if (isDuplicate) {
      setFormError(`Chapter ${num} sudah ada pada komik ini. Silakan gunakan nomor lain.`);
      return;
    }

    if (editingChapter) {
      updateChapter(editingChapter.id, {
        chapter_number: num,
        title: formChapterTitle.trim() || undefined,
        pages: formPages,
      });
    } else {
      addChapter({
        comic_id: comic.id,
        chapter_number: num,
        title: formChapterTitle.trim() || undefined,
        pages: formPages,
      });
    }

    setShowModal(false);
  };

  const confirmDelete = () => {
    if (chapterToDelete) {
      deleteChapter(chapterToDelete.id);
      setChapterToDelete(null);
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Header / Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                background: '#141414',
                border: '1px solid #282828',
                borderRadius: 8,
                color: '#ddd',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={14} />
              <span>Daftar Komik</span>
            </button>
          )}
          <span style={{ color: '#444', fontSize: 13 }}>/</span>
          <span style={{ color: '#888', fontSize: 13 }}>Kelola Chapter</span>
          <span style={{ color: '#444', fontSize: 13 }}>/</span>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 700 }}>{comic.title}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Link
            href={`/comics/${comic.slug}`}
            target="_blank"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              background: '#141414',
              border: '1px solid #282828',
              borderRadius: 8,
              color: '#aaa',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <ExternalLink size={13} />
            <span>Lihat Halaman Publik</span>
          </Link>

          {onOpenZipUploader && (
            <button
              type="button"
              onClick={() => onOpenZipUploader(comic.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                background: '#141414',
                border: '1px solid #282828',
                borderRadius: 8,
                color: '#ddd',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <FileArchive size={13} />
              <span>Unggah ZIP (Bulk)</span>
            </button>
          )}

          {onEditComic && (
            <button
              type="button"
              onClick={() => onEditComic(comic)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                background: '#141414',
                border: '1px solid #282828',
                borderRadius: 8,
                color: '#aaa',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Edit size={13} />
              <span>Edit Info</span>
            </button>
          )}

          <button
            type="button"
            onClick={openAddModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 18px',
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
            <span>Tambah Chapter</span>
          </button>
        </div>
      </div>

      {/* Comic Detail Overview Card */}
      <div
        style={{
          background: '#0d0d0d',
          border: '1px solid #1a1a1a',
          borderRadius: 12,
          padding: 16,
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <img
          src={comic.cover_url}
          alt={comic.title}
          style={{
            width: 56,
            height: 76,
            objectFit: 'cover',
            borderRadius: 6,
            border: '1px solid #282828',
            flexShrink: 0,
          }}
        />

        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>
              {comic.title}
            </h2>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                textTransform: 'uppercase',
                background: '#181818',
                border: '1px solid #333',
                padding: '2px 7px',
                borderRadius: 4,
                color: '#ccc',
              }}
            >
              {comic.type}
            </span>
            <span
              style={{
                fontSize: 11,
                color: comic.status === 'ongoing' ? '#4ade80' : '#888',
                fontWeight: 600,
              }}
            >
              ● {comic.status === 'ongoing' ? 'Ongoing' : 'Tamat'}
            </span>
          </div>

          <div style={{ fontSize: 12, color: '#777', marginBottom: 8 }}>
            Pengarang: <strong style={{ color: '#bbb' }}>{comic.author || '-'}</strong> {comic.artist && `· Artis: ${comic.artist}`}
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12, color: '#888' }}>
            <span>Total Chapter: <strong style={{ color: '#fff' }}>{comicChapters.length}</strong></span>
            <span>Chapter Terbaru: <strong style={{ color: '#fff' }}>Ch. {comic.latest_chapter || 0}</strong></span>
            <span>Rating: <strong style={{ color: '#fbbf24' }}>⭐ {comic.rating.toFixed(2)}</strong></span>
            <span>Views: <strong style={{ color: '#ccc' }}>{formatNumber(comic.views_count)}</strong></span>
          </div>
        </div>
      </div>

      {/* Chapters Search & Sort Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ position: 'relative', width: 300, maxWidth: '100%' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#555', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Cari nomor atau judul chapter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ ...inputStyle, paddingLeft: 34, fontSize: 12 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#666' }}>Urutkan:</span>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'desc' | 'asc')}
            style={{ ...inputStyle, width: 'auto', padding: '6px 12px', fontSize: 12 }}
          >
            <option value="desc">Chapter Terbaru (Terbesar)</option>
            <option value="asc">Chapter Terlama (Terkecil)</option>
          </select>
        </div>
      </div>

      {/* Chapters List Table */}
      <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
        <div
          style={{
            padding: '12px 18px',
            borderBottom: '1px solid #1a1a1a',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13,
            fontWeight: 700,
            color: '#ccc',
          }}
        >
          <span>Daftar Chapter Terbit ({comicChapters.length})</span>
          {searchQuery && (
            <span style={{ fontSize: 11, color: '#888', fontWeight: 400 }}>
              Menampilkan {filteredChapters.length} dari {comicChapters.length}
            </span>
          )}
        </div>

        {comicChapters.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#161616', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
              <Layers size={22} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>Belum Ada Chapter</div>
            <p style={{ fontSize: 13, color: '#666', maxWidth: 400, margin: 0 }}>
              Komik ini belum memiliki chapter terbitan. Silakan tambahkan chapter baru atau unggah arsip ZIP.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button
                type="button"
                onClick={openAddModal}
                style={{
                  padding: '8px 16px',
                  background: '#fff',
                  color: '#000',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Plus size={14} />
                <span>Tambah Chapter</span>
              </button>
              {onOpenZipUploader && (
                <button
                  type="button"
                  onClick={() => onOpenZipUploader(comic.id)}
                  style={{
                    padding: '8px 16px',
                    background: '#141414',
                    color: '#fff',
                    border: '1px solid #333',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <FileArchive size={14} />
                  <span>Unggah Arsip ZIP</span>
                </button>
              )}
            </div>
          </div>
        ) : filteredChapters.length === 0 ? (
          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#666', fontSize: 13 }}>
            Tidak ada chapter yang cocok dengan pencarian &quot;{searchQuery}&quot;.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredChapters.map((ch) => (
              <div
                key={ch.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderBottom: '1px solid #161616',
                  flexWrap: 'wrap',
                  gap: 12,
                  transition: 'background 0.15s',
                }}
                className="hover:bg-[#121212]"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 240, flex: 1 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 8,
                      background: '#161616',
                      border: '1px solid #282828',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      color: '#fff',
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    #{ch.chapter_number}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>
                        Chapter {ch.chapter_number}
                      </span>
                      {ch.title && (
                        <span style={{ fontSize: 13, color: '#aaa' }}>— {ch.title}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                      <span style={{ fontSize: 11, color: '#777' }}>
                        {ch.pages.length} Halaman Gambar
                      </span>
                      <span style={{ fontSize: 11, color: '#444' }}>•</span>
                      <span style={{ fontSize: 11, color: '#666' }}>
                        Rilis: {formatDate(ch.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Page Thumbnails Preview Strip */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'hidden' }}>
                  {ch.pages.slice(0, 4).map((p, idx) => (
                    <img
                      key={idx}
                      src={p}
                      alt={`Halaman ${idx + 1}`}
                      onClick={() => setPreviewImage(p)}
                      title={`Klik untuk memperbesar hal ${idx + 1}`}
                      style={{
                        width: 28,
                        height: 38,
                        objectFit: 'cover',
                        borderRadius: 4,
                        border: '1px solid #333',
                        cursor: 'pointer',
                        opacity: 0.85,
                      }}
                    />
                  ))}
                  {ch.pages.length > 4 && (
                    <div
                      style={{
                        width: 28,
                        height: 38,
                        borderRadius: 4,
                        background: '#1a1a1a',
                        border: '1px solid #333',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                        color: '#888',
                        fontWeight: 700,
                      }}
                    >
                      +{ch.pages.length - 4}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Link
                    href={`/comics/${comic.slug}/chapter-${ch.chapter_number}`}
                    target="_blank"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '6px 12px',
                      background: '#141414',
                      border: '1px solid #282828',
                      borderRadius: 6,
                      color: '#ccc',
                      fontSize: 12,
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                    title="Buka Halaman Reader"
                  >
                    <Eye size={13} />
                    <span>Baca</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => openEditModal(ch)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '6px 12px',
                      background: '#141414',
                      border: '1px solid #282828',
                      borderRadius: 6,
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                    title="Edit Nomor, Judul & Halaman"
                  >
                    <Edit size={13} />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChapterToDelete(ch)}
                    style={{
                      padding: 6,
                      background: '#1a1010',
                      border: '1px solid #3a1a1a',
                      borderRadius: 6,
                      color: '#f87171',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title="Hapus Chapter"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Chapter Modal */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 720,
              maxHeight: '90vh',
              background: '#0d0d0d',
              border: '1px solid #262626',
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.95)',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #1a1a1a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: 0 }}>
                  {editingChapter ? `Edit Chapter ${editingChapter.chapter_number}` : 'Tambah Chapter Baru'}
                </h3>
                <p style={{ fontSize: 12, color: '#777', margin: '2px 0 0' }}>
                  Komik: {comic.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  background: '#161616',
                  border: '1px solid #282828',
                  borderRadius: 6,
                  color: '#888',
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveChapter} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {formError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#200f0f', border: '1px solid #5c1d1d', borderRadius: 8, color: '#f87171', fontSize: 12 }}>
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Chapter Number & Title */}
                <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#ccc', marginBottom: 6 }}>
                      Nomor Chapter *
                    </label>
                    <input
                      type="number"
                      step="any"
                      placeholder="1"
                      value={formChapterNumber}
                      onChange={(e) => setFormChapterNumber(e.target.value)}
                      style={inputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#ccc', marginBottom: 6 }}>
                      Judul Chapter (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Awal Permulaan"
                      value={formChapterTitle}
                      onChange={(e) => setFormChapterTitle(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Page Source Switcher */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#ccc' }}>
                      Kelola Halaman Gambar ({formPages.length} Halaman Terdaftar)
                    </label>
                    {formPages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFormPages([])}
                        style={{ background: 'none', border: 'none', color: '#f87171', fontSize: 11, cursor: 'pointer' }}
                      >
                        Hapus Semua Halaman
                      </button>
                    )}
                  </div>

                  {/* Input Mode Selector */}
                  <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                    <button
                      type="button"
                      onClick={() => setInputMode('bulk-url')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        background: inputMode === 'bulk-url' ? '#222' : '#111',
                        border: `1px solid ${inputMode === 'bulk-url' ? '#444' : '#222'}`,
                        color: inputMode === 'bulk-url' ? '#fff' : '#777',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <FileText size={13} />
                      <span>Input URL Baris-demi-Baris</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('upload')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        background: inputMode === 'upload' ? '#222' : '#111',
                        border: `1px solid ${inputMode === 'upload' ? '#444' : '#222'}`,
                        color: inputMode === 'upload' ? '#fff' : '#777',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <UploadCloud size={13} />
                      <span>Unggah Gambar Lokal</span>
                    </button>
                  </div>

                  {/* Mode 1: Bulk URL */}
                  {inputMode === 'bulk-url' && (
                    <div style={{ background: '#121212', border: '1px solid #222', borderRadius: 8, padding: 12 }}>
                      <p style={{ fontSize: 11, color: '#777', margin: '0 0 8px' }}>
                        Tempel URL gambar di bawah (satu URL per baris). Sistem otomatis memasukkannya berurutan:
                      </p>
                      <textarea
                        rows={4}
                        placeholder="https://contoh.com/page-1.jpg&#10;https://contoh.com/page-2.jpg&#10;https://contoh.com/page-3.jpg"
                        value={bulkUrlInput}
                        onChange={(e) => setBulkUrlInput(e.target.value)}
                        style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 11, resize: 'vertical' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                        <button
                          type="button"
                          onClick={handleApplyBulkUrls}
                          disabled={!bulkUrlInput.trim()}
                          style={{
                            padding: '6px 14px',
                            background: bulkUrlInput.trim() ? '#fff' : '#1c1c1c',
                            color: bulkUrlInput.trim() ? '#000' : '#555',
                            border: 'none',
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: bulkUrlInput.trim() ? 'pointer' : 'not-allowed',
                          }}
                        >
                          Tambahkan URL ke Daftar
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mode 2: File Upload */}
                  {inputMode === 'upload' && (
                    <div
                      style={{
                        background: '#121212',
                        border: '2px dashed #2a2a2a',
                        borderRadius: 8,
                        padding: 24,
                        textAlign: 'center',
                        cursor: 'pointer',
                      }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                      />
                      <UploadCloud size={24} color="#666" style={{ marginBottom: 6 }} />
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#ddd' }}>
                        {isUploadingPages
                          ? 'Mengunggah gambar ke server…'
                          : 'Klik untuk memilih berkas gambar (.jpg, .png, .webp)'}
                      </div>
                      <p style={{ fontSize: 11, color: '#666', margin: '4px 0 0' }}>
                        Dapat memilih puluhan gambar sekaligus. Urutan otomatis mengikuti nama berkas secara alami.
                      </p>
                    </div>
                  )}
                </div>

                {/* Page Thumbnails List */}
                {formPages.length > 0 && (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#aaa', marginBottom: 8 }}>
                      Pratinjau Urutan Halaman ({formPages.length} Halaman):
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                        gap: 10,
                        maxHeight: 280,
                        overflowY: 'auto',
                        padding: 10,
                        background: '#121212',
                        border: '1px solid #222',
                        borderRadius: 8,
                      }}
                    >
                      {formPages.map((pageUrl, idx) => (
                        <div
                          key={idx}
                          style={{
                            position: 'relative',
                            background: '#181818',
                            border: '1px solid #2c2c2c',
                            borderRadius: 6,
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          <div style={{ position: 'relative', height: 110, background: '#090909' }}>
                            <img
                              src={pageUrl}
                              alt={`Hal ${idx + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                              onClick={() => setPreviewImage(pageUrl)}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                top: 4,
                                left: 4,
                                background: 'rgba(0,0,0,0.85)',
                                color: '#fff',
                                fontSize: 9,
                                fontWeight: 800,
                                padding: '2px 5px',
                                borderRadius: 4,
                              }}
                            >
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removePage(idx)}
                              style={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                width: 20,
                                height: 20,
                                borderRadius: 4,
                                background: 'rgba(239, 68, 68, 0.9)',
                                border: 'none',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                              title="Hapus halaman ini"
                            >
                              <X size={12} />
                            </button>
                          </div>

                          {/* Re-order arrows */}
                          <div style={{ display: 'flex', borderTop: '1px solid #282828' }}>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => movePage(idx, 'up')}
                              style={{
                                flex: 1,
                                height: 24,
                                background: 'transparent',
                                border: 'none',
                                borderRight: '1px solid #282828',
                                color: idx === 0 ? '#444' : '#aaa',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: idx === 0 ? 'not-allowed' : 'pointer',
                              }}
                              title="Geser ke kiri/atas"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === formPages.length - 1}
                              onClick={() => movePage(idx, 'down')}
                              style={{
                                flex: 1,
                                height: 24,
                                background: 'transparent',
                                border: 'none',
                                color: idx === formPages.length - 1 ? '#444' : '#aaa',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: idx === formPages.length - 1 ? 'not-allowed' : 'pointer',
                              }}
                              title="Geser ke kanan/bawah"
                            >
                              <ArrowDown size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div
                style={{
                  padding: '14px 20px',
                  borderTop: '1px solid #1a1a1a',
                  background: '#090909',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '8px 16px',
                    background: '#141414',
                    border: '1px solid #2a2a2a',
                    borderRadius: 8,
                    color: '#888',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isUploadingPages}
                  style={{
                    padding: '8px 20px',
                    background: isUploadingPages ? '#444' : '#fff',
                    color: isUploadingPages ? '#999' : '#000',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: isUploadingPages ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isUploadingPages
                    ? 'Mengunggah…'
                    : editingChapter
                      ? 'Simpan Perubahan'
                      : 'Terbitkan Chapter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {chapterToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 420,
              background: '#0e0e0e',
              border: '1px solid #2a2a2a',
              borderRadius: 12,
              padding: 22,
            }}
          >
            <h4 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>
              Hapus Chapter {chapterToDelete.chapter_number}?
            </h4>
            <p style={{ fontSize: 13, color: '#888', margin: '0 0 20px', lineHeight: 1.5 }}>
              Apakah Anda yakin ingin menghapus chapter ini secara permanen dari komik &quot;{comic.title}&quot;? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setChapterToDelete(null)}
                style={{
                  padding: '8px 16px',
                  background: '#141414',
                  border: '1px solid #2a2a2a',
                  borderRadius: 8,
                  color: '#aaa',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                style={{
                  padding: '8px 18px',
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Hapus Chapter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Lightbox */}
      {previewImage && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            background: 'rgba(0,0,0,0.92)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            cursor: 'zoom-out',
          }}
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Pratinjau Halaman"
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 8, boxShadow: '0 12px 40px rgba(0,0,0,0.8)' }}
          />
        </div>
      )}
    </div>
  );
}
