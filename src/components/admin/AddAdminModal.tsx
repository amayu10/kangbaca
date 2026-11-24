'use client';

import React, { useState } from 'react';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/lib/data/StoreContext';

interface Props {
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

/** Modal tambah administrator baru. Render hanya saat dibuka. */
export default function AddAdminModal({ onClose }: Props) {
  const { addAdminUser } = useStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await addAdminUser({ username, email, password: password || 'admin' });
    if (!res.success) {
      setError(res.error || 'Gagal menambah admin.');
      return;
    }
    setSuccess(`Admin "${res.user?.username}" berhasil ditambahkan!`);
    setUsername('');
    setEmail('');
    setPassword('');
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ background: '#111', border: '1px solid #282828', borderRadius: 14, width: '100%', maxWidth: 440, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #222' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>Tambah Administrator Baru</h2>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#200f0f', border: '1px solid #5c1d1d', borderRadius: 8, color: '#f87171', fontSize: 12, marginBottom: 16 }}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#0d2214', border: '1px solid #1c522c', borderRadius: 8, color: '#4ade80', fontSize: 12, marginBottom: 16 }}>
            <CheckCircle2 size={14} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Username *</label>
            <input type="text" placeholder="Contoh: moderator1" value={username} onChange={(e) => setUsername(e.target.value)} style={inputStyle} required />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" placeholder="admin@kangbaca.com" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input type="password" placeholder="Default: admin" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8, paddingTop: 12, borderTop: '1px solid #222' }}>
            <button type="button" onClick={onClose} style={{ padding: '8px 16px', background: '#1c1c1c', border: '1px solid #333', borderRadius: 8, color: '#aaa', fontSize: 12, cursor: 'pointer' }}>
              Batal
            </button>
            <button type="submit" style={{ padding: '8px 20px', background: '#fff', color: '#000', border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              Simpan Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
