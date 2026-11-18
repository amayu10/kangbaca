'use client';

import React, { useState, useRef } from 'react';
import JSZip from 'jszip';
import { Comic } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { uploadChapterImage } from '@/lib/api/upload';
import {
  UploadCloud,
  FileArchive,
  CheckCircle,
  AlertCircle,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  Loader2
} from 'lucide-react';

interface BulkZipUploaderProps {
  comics: Comic[];
  initialComicId?: string;
  onSuccess?: () => void;
}

interface ExtractedPage {
  filename: string;
  previewUrl: string;
  blob: Blob;
}

export default function BulkZipUploader({ comics, initialComicId, onSuccess }: BulkZipUploaderProps) {
  const { addChapter } = useStore();

  const [selectedComicId, setSelectedComicId] = useState(initialComicId || comics[0]?.id || '');

  React.useEffect(() => {
    if (initialComicId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi pilihan komik dari parent
      setSelectedComicId(initialComicId);
    }
  }, [initialComicId]);
  const [chapterNumber, setChapterNumber] = useState<number | ''>('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState<string>('');
  const [extractedPages, setExtractedPages] = useState<ExtractedPage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pagesRef = useRef<ExtractedPage[]>([]);

  React.useEffect(() => {
    pagesRef.current = extractedPages;
  }, [extractedPages]);

  React.useEffect(() => () => {
    pagesRef.current.forEach((page) => URL.revokeObjectURL(page.previewUrl));
  }, []);

  const naturalSort = (a: string, b: string) => {
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  };

  const convertToWebP = (blob: Blob): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(blob);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context error'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (webp) => {
            if (webp) resolve(webp);
            else reject(new Error('Gagal mengonversi gambar ke WebP.'));
          },
          'image/webp',
          0.85
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Gagal memuat gambar dari zip'));
      };

      img.src = objectUrl;
    });
  };

  const handleZipFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.zip')) {
      setErrorMessage('Harap unggah file dengan format .zip');
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);
    setIsDone(false);
    extractedPages.forEach((page) => URL.revokeObjectURL(page.previewUrl));
    setExtractedPages([]);
    setProcessStatus('Membuka dan mengekstrak berkas arsip zip...');

    try {
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(file);

      const imageEntries: { name: string; file: JSZip.JSZipObject }[] = [];

      zipContent.forEach((relativePath, zipEntry) => {
        if (
          !zipEntry.dir &&
          !relativePath.includes('__MACOSX') &&
          !relativePath.startsWith('.') &&
          /\.(png|jpe?g|webp)$/i.test(relativePath)
        ) {
          imageEntries.push({ name: relativePath, file: zipEntry });
        }
      });

      if (imageEntries.length === 0) {
        throw new Error('Tidak ditemukan file gambar (.png, .jpg, .webp) di dalam file zip.');
      }

      imageEntries.sort((a, b) => naturalSort(a.name, b.name));

      setProcessStatus(
        `Menemukan ${imageEntries.length} halaman. Mengonversi ke format WebP otomatis...`
      );

      const convertedList: ExtractedPage[] = [];

      for (let i = 0; i < imageEntries.length; i++) {
        const item = imageEntries[i];
        setProcessStatus(
          `Mengonversi halaman ${i + 1} dari ${imageEntries.length} (${item.name})...`
        );
        const blob = await item.file.async('blob');
        const webpBlob = await convertToWebP(blob);
        convertedList.push({
          filename: item.name,
          blob: webpBlob,
          previewUrl: URL.createObjectURL(webpBlob),
        });
      }

      setExtractedPages(convertedList);
      setProcessStatus(`Berhasil mengekstrak & mengonversi ${convertedList.length} halaman WebP!`);
    } catch (err) {
      console.error(err);
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan saat mengekstrak zip');
    } finally {
      setIsProcessing(false);
    }
  };

  const movePage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= extractedPages.length) return;

    const newPages = [...extractedPages];
    const temp = newPages[index];
    newPages[index] = newPages[targetIndex];
    newPages[targetIndex] = temp;
    setExtractedPages(newPages);
  };

  const removePage = (index: number) => {
    setExtractedPages((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handlePublish = async () => {
    if (!selectedComicId) {
      setErrorMessage('Pilih judul komik terlebih dahulu.');
      return;
    }
    if (chapterNumber === '' || Number(chapterNumber) <= 0) {
      setErrorMessage('Nomor chapter harus diisi dengan angka positif.');
      return;
    }
    if (extractedPages.length === 0) {
      setErrorMessage('Harap unggah dan ekstrak halaman dari file .zip terlebih dahulu.');
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);
    setIsDone(false);

    try {
      const pages: string[] = [];
      for (let i = 0; i < extractedPages.length; i++) {
        setProcessStatus(`Mengunggah halaman ${i + 1} dari ${extractedPages.length}...`);
        pages.push(
          await uploadChapterImage(extractedPages[i].blob, selectedComicId, Number(chapterNumber), i + 1)
        );
      }

      addChapter({
        comic_id: selectedComicId,
        chapter_number: Number(chapterNumber),
        title: chapterTitle.trim() || undefined,
        pages,
      });

      extractedPages.forEach((page) => URL.revokeObjectURL(page.previewUrl));
      setExtractedPages([]);
      setIsDone(true);
      setProcessStatus('Chapter berhasil dipublikasikan!');
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal mengunggah halaman chapter ke server.'
      );
      setProcessStatus('');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetAll = () => {
    extractedPages.forEach((page) => URL.revokeObjectURL(page.previewUrl));
    setExtractedPages([]);
    setChapterNumber('');
    setChapterTitle('');
    setProcessStatus('');
    setErrorMessage(null);
    setIsDone(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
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

  return (
    <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid #1a1a1a', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 32, height: 32, background: '#141414', border: '1px solid #333', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileArchive size={16} color="#fff" />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Bulk ZIP Chapter Uploader</h2>
          </div>
          <p style={{ fontSize: 12, color: '#666', margin: 0 }}>
            Ekstraksi otomatis file ZIP, natural ordering nama file, dan konversi format WebP instan di browser
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, background: '#141414', border: '1px solid #282828', padding: '6px 12px', borderRadius: 8, color: '#aaa' }}>
          <CheckCircle size={13} color="#4ade80" />
          <span>Konversi WebP Otomatis (Proses Lokal)</span>
        </div>
      </div>

      {/* Target Comic & Chapter inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <div>
          <label style={labelStyle}>Target Komik</label>
          <select
            value={selectedComicId}
            onChange={(e) => setSelectedComicId(e.target.value)}
            style={inputStyle}
          >
            {comics.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.type.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Nomor Chapter</label>
          <input
            type="number"
            min="1"
            step="0.1"
            placeholder="misal: 1, 2, atau 10.5"
            value={chapterNumber}
            onChange={(e) => setChapterNumber(e.target.value === '' ? '' : Number(e.target.value))}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Judul Chapter (Opsional)</label>
          <input
            type="text"
            placeholder="misal: Awal Mula Petualangan"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Upload Zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: '2px dashed #333',
          borderRadius: 12,
          padding: '40px 20px',
          textAlign: 'center',
          cursor: 'pointer',
          background: '#0a0a0a',
          transition: 'all 0.15s',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor = '#666';
          (e.currentTarget as HTMLElement).style.background = '#111';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor = '#333';
          (e.currentTarget as HTMLElement).style.background = '#0a0a0a';
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".zip"
          onChange={handleZipFileChange}
          style={{ display: 'none' }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#141414', border: '1px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UploadCloud size={24} color="#fff" />
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>
            Klik atau Tarik file arsip ZIP ke sini
          </div>
          <div style={{ fontSize: 12, color: '#666', maxWidth: 420 }}>
            ZIP dapat berisi berkas gambar (01.jpg, 02.png, 03.webp). Sistem otomatis menyusun urutan dan mengompres ke WebP.
          </div>
        </div>
      </div>

      {/* Error display */}
      {errorMessage && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: '#200b0b', border: '1px solid #4a1515', borderRadius: 8, color: '#ff6b6b', fontSize: 12 }}>
          <AlertCircle size={15} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Progress / Status indicator */}
      {(isProcessing || processStatus) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#141414', border: '1px solid #282828', borderRadius: 8, color: '#ddd', fontSize: 12 }}>
          {isProcessing && <Loader2 size={16} className="animate-spin" color="#fff" />}
          {isDone && <CheckCircle size={16} color="#4ade80" />}
          <span>{processStatus}</span>
        </div>
      )}

      {/* Page Preview & Re-ordering Grid */}
      {extractedPages.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, color: '#fff' }}>
              <Layers size={16} />
              Pratinjau Halaman ({extractedPages.length} Halaman WebP)
            </div>
            <div style={{ fontSize: 11, color: '#666' }}>
              Gunakan tombol panah untuk mengubah urutan halaman jika diperlukan
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, maxHeight: 380, overflowY: 'auto', padding: 4 }}>
            {extractedPages.map((page, index) => (
              <div
                key={index}
                style={{
                  position: 'relative',
                  borderRadius: 8,
                  overflow: 'hidden',
                  background: '#111',
                  border: '1px solid #282828',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ position: 'relative', aspectRatio: '3/4.2', background: '#000' }}>
                  <img
                    src={page.previewUrl}
                    alt={`Hal ${index + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                  <div style={{ position: 'absolute', top: 4, left: 4, background: '#000', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 6px', borderRadius: 4, border: '1px solid #333' }}>
                    #{index + 1}
                  </div>
                </div>

                <div style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#141414', borderTop: '1px solid #222' }}>
                  <span style={{ fontSize: 10, color: '#777', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 60 }}>
                    {page.filename}
                  </span>
                  <div style={{ display: 'flex', gap: 3 }}>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => movePage(index, 'up')}
                      style={{ background: 'none', border: 'none', color: index === 0 ? '#333' : '#aaa', cursor: index === 0 ? 'default' : 'pointer', padding: 2 }}
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      disabled={index === extractedPages.length - 1}
                      onClick={() => movePage(index, 'down')}
                      style={{ background: 'none', border: 'none', color: index === extractedPages.length - 1 ? '#333' : '#aaa', cursor: index === extractedPages.length - 1 ? 'default' : 'pointer', padding: 2 }}
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePage(index)}
                      style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer', padding: 2 }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Action CTAs */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 12, borderTop: '1px solid #1a1a1a', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={resetAll}
              disabled={isProcessing}
              style={{
                padding: '9px 18px',
                background: '#141414',
                border: '1px solid #333',
                borderRadius: 8,
                color: isProcessing ? '#555' : '#aaa',
                fontSize: 13,
                fontWeight: 600,
                cursor: isProcessing ? 'not-allowed' : 'pointer',
              }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isDone || isProcessing}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 24px',
                background: isDone || isProcessing ? '#282828' : '#ffffff',
                color: isDone || isProcessing ? '#777777' : '#000000',
                border: 'none',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                cursor: isDone || isProcessing ? 'default' : 'pointer',
                boxShadow: isDone || isProcessing ? 'none' : '0 2px 10px rgba(255,255,255,0.15)',
              }}
            >
              <CheckCircle size={15} />
              {isDone ? 'Sudah Dipublikasikan' : isProcessing ? 'Mengunggah…' : 'Publikasikan Chapter'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
