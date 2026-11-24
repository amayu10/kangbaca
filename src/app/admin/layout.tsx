'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import { ShieldCheck, User, Lock, AlertCircle } from 'lucide-react';
import KangBacaLogo from '@/components/KangBacaLogo';
import { AdminSidebar, AdminMobileNav } from '@/components/admin/AdminSidebar';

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

/** Gate: semua halaman /admin/* hanya untuk administrator. */
function AdminGate({ children }: { children: React.ReactNode }) {
  const { currentUser, login, logout, setCurrentUser } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Verifikasi session server-side saat mount untuk mencegah bypass via localStorage
  const [sessionVerified, setSessionVerified] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data: { success: boolean; user?: { id: string; username: string; role: 'user' | 'admin' } | null }) => {
        if (data.user?.role === 'admin') {
          // Session server valid — sinkronkan ke store jika perlu
          if (!currentUser || currentUser.role !== 'admin') {
            setCurrentUser({
              id: data.user.id,
              username: data.user.username,
              email: '',
              avatar_url: '',
              role: 'admin',
              status: 'active',
              created_at: '',
            });
          }
          setSessionVerified(true);
        } else {
          setSessionVerified(false);
        }
      })
      .catch(() => setSessionVerified(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tunggu verifikasi session server
  if (sessionVerified === null) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 40, height: 40, border: '3px solid #222', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ fontSize: 14, color: '#666' }}>Memeriksa akses…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!sessionVerified || !currentUser || currentUser.role !== 'admin') {
    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);
      const res = await login(username.trim(), password);
      if (!res.success) {
        setError(res.error || 'Login gagal.');
        setLoading(false);
        return;
      }
      if (res.user?.role !== 'admin') {
        setError('Akun ini bukan administrator. Silakan login dengan akun admin.');
        logout();
        setLoading(false);
        return;
      }
      setSessionVerified(true);
      setLoading(false);
    };

    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 400, background: '#0e0e0e', border: '1px solid #262626', borderRadius: 16, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,0.9)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <KangBacaLogo height={50} linkTo="" />
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: '0 0 6px' }}>Admin Dashboard</h1>
            <p style={{ fontSize: 12, color: '#666', margin: 0 }}>Login dengan akun administrator untuk mengakses CMS</p>
          </div>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#200f0f', border: '1px solid #5c1d1d', borderRadius: 8, color: '#f87171', fontSize: 12, marginBottom: 16 }}>
              <AlertCircle size={14} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Username / Email</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#666', pointerEvents: 'none' }} />
                <input type="text" placeholder="admin" value={username} onChange={(e) => setUsername(e.target.value)} style={{ ...inputStyle, paddingLeft: 36 }} autoFocus />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#666', pointerEvents: 'none' }} />
                <input type="password" placeholder="admin123" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, paddingLeft: 36 }} />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 6, height: 42, borderRadius: 8, background: '#fff', color: '#000', border: 'none', fontSize: 13, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.7 : 1 }}
            >
              <ShieldCheck size={15} />
              {loading ? 'Memproses...' : 'Login sebagai Admin'}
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

  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGate>
      <AdminSidebar />
      <AdminMobileNav />
      <main className="admin-main">{children}</main>
    </AdminGate>
  );
}
