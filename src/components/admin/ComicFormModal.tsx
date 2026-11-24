'use client';

import React, { useState, useRef } from 'react';
import { X, Upload, AlertCircle } from 'lucide-react';
import { useStore } from '@/lib/data/StoreContext';
import { Comic, ComicType, ComicStatus } from '@/types/comic';
import { INITIAL_GENRES } from '@/lib/data/initialData';

interface Props {
  comic: Comic | null;
  onClose: () => void;
}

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

/** Modal tambah / edit komik. Render hanya saat dibuka (state awal dari props). */
export default function ComicFormModal({ comic, onClose }: Props) {
  const { addComic, updateComic } = useStore();
  const editing = comic !== null;

  const [formTitle, setFormTitle] = useState(comic?.title || '');
  const [formSlug, setFormSlug] = useState(comic?.slug || '');
  const [formSynopsis, setFormSynopsis] = useState(comic?.synopsis || '');
  const [formCover, setFormCover] = useState(comic?.cover_url || '');
  const [formAuthor, setFormAuthor] = useState(comic?.author || '');
  const [formArtist, setFormArtist] = useState(comic?.artist || '');
  const [formType, setFormType] = useState<ComicType>(comic?.type || 'manhwa');
  const [formStatus, setFormStatus] = useState<ComicStatus>(comic?.status || 'ongoing');
  const [formGenres, setFormGenres] = useState<string[]>(comic?.genres?.map((g) => g.slug) || ['action']);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);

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
    setFormGenres((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const handleTitleChange = (val: string) => {
    setFormTitle(val);
    if (!editing) {
      setFormSlug(val.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-'));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formSlug.trim() || !formCover.trim()) return;

    const selectedGenreObjects = INITIAL_GENRES.filter((g) => formGenres.includes(g.slug));

    if (editing) {
      updateComic(comic.id, {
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

    onClose();
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ background: '#111', border: '1px solid #282828', borderRadius: 14, width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #222' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>
            {editing ? 'Edit Data Komik' : 'Tambah Komik Baru'}
          </h2>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Judul Komik *</label>
            <input type="text" placeholder="misal: Solo Leveling" value={formTitle} onChange={(e) => handleTitleChange(e.target.value)} style={inputStyle} required />
          </div>

          <div>
            <label style={labelStyle}>URL Slug *</label>
            <input type="text" placeholder="misal: solo-leveling" value={formSlug} onChange={(e) => setFormSlug(e.target.value)} style={inputStyle} required />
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
              <input ref={coverInputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handleCoverUpload} style={{ display: 'none' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {formCover && (
                <img
                  src={formCover}
                  alt="Pratinjau cover"
                  style={{ width: 44, height: 60, objectFit: 'cover', borderRadius: 6, border: '1px solid #2a2a2a', background: '#161616', flexShrink: 0 }}
                />
              )}
              <input type="text" placeholder="Tempel URL atau unggah file gambar" value={formCover} onChange={(e) => setFormCover(e.target.value)} style={{ ...inputStyle, flex: 1, width: 'auto' }} required />
            </div>
            <div style={{ fontSize: 10, color: '#666666', marginTop: 5 }}>JPG, PNG, atau WebP (maks 20 MB). Bisa juga tempel URL gambar eksternal.</div>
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
              <input type="text" value={formAuthor} onChange={(e) => setFormAuthor(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Ilustrator / Artist</label>
              <input type="text" value={formArtist} onChange={(e) => setFormArtist(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Tipe Komik</label>
              <select value={formType} onChange={(e) => setFormType(e.target.value as ComicType)} style={inputStyle}>
                <option value="manhwa">Manhwa (Korea)</option>
                <option value="manga">Manga (Jepang)</option>
                <option value="manhua">Manhua (China)</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as ComicStatus)} style={inputStyle}>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Tamat (Completed)</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Sinopsis</label>
            <textarea rows={3} value={formSynopsis} onChange={(e) => setFormSynopsis(e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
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
            <button type="button" onClick={onClose} style={{ padding: '8px 16px', background: '#1c1c1c', border: '1px solid #333', borderRadius: 8, color: '#aaa', fontSize: 12, cursor: 'pointer' }}>
              Batal
            </button>
            <button type="submit" style={{ padding: '8px 20px', background: '#ffffff', color: '#000000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              {editing ? 'Simpan Perubahan' : 'Terbitkan Komik'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
