'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import BulkZipUploader from '@/components/admin/BulkZipUploader';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function UploadZipPage() {
  const router = useRouter();
  const { comics, currentUser } = useStore();

  // Guard: redirect non-admins immediately
  useEffect(() => {
    if (currentUser !== undefined && currentUser?.role !== 'admin') {
      router.replace('/');
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 40, height: 40, border: '3px solid #222', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ fontSize: 14, color: '#666' }}>Memeriksa akses…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link
          href="/admin"
          style={{
            padding: 8,
            borderRadius: 8,
            background: '#141414',
            border: '1px solid #282828',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
          title="Kembali ke Dashboard Admin"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} color="#fff" />
            <span>Unggah Massal Chapter (.ZIP)</span>
          </h1>
          <p style={{ fontSize: 12, color: '#666', margin: '2px 0 0' }}>
            Ekstraksi otomatis, konversi ke WebP, dan penerbitan instan
          </p>
        </div>
      </div>

      <BulkZipUploader comics={comics} />
    </div>
  );
}
