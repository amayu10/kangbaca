'use client';

import React from 'react';
import { useStore } from '@/lib/data/StoreContext';
import BulkZipUploader from '@/components/admin/BulkZipUploader';
import { ShieldCheck } from 'lucide-react';

export default function UploadZipPage() {
  const { comics } = useStore();
  const initialComicId = React.useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    return new URLSearchParams(window.location.search).get('comic') || undefined;
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1080 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={20} color="#C9A227" />
          <span>Unggah Massal Chapter (.ZIP)</span>
        </h1>
        <p style={{ fontSize: 12, color: '#666', margin: '4px 0 0' }}>Ekstraksi otomatis, konversi ke WebP, dan penerbitan instan</p>
      </div>

      <BulkZipUploader comics={comics} initialComicId={initialComicId} />
    </div>
  );
}
