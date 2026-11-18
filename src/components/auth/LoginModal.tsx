'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import { X, User, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  adminRedirect?: boolean;
}

export default function LoginModal({ isOpen, onClose, onSuccess, adminRedirect = true }: LoginModalProps) {
  const router = useRouter();
  const { login, register } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen || typeof document === 'undefined') return null;

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'register') {
      const cleanUsername = username.trim();
      if (cleanUsername.length < 3) {
        setError('Username minimal 3 karakter.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Masukkan alamat email yang valid.');
        return;
      }
      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }

      setLoading(true);
      try {
        const res = await register(cleanUsername, email.trim(), password);
        if (!res.success) {
          setError(res.error || 'Pendaftaran gagal. Coba lagi.');
          setLoading(false);
          return;
        }
        setSuccessMsg(`Akun ${res.user?.username} berhasil dibuat. Selamat membaca!`);
        setTimeout(() => {
          onClose();
          if (onSuccess) onSuccess();
        }, 900);
      } catch {
        setError('Terjadi kesalahan saat membuat akun.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!identifier.trim()) {
      setError('Harap masukkan username atau email.');
      return;
    }

    setLoading(true);

    try {
      const res = await login(identifier.trim(), password);

      if (!res.success) {
        setError(res.error || 'Gagal masuk. Periksa kembali data Anda.');
        setLoading(false);
        return;
      }

      if (res.user?.role === 'admin' && adminRedirect) {
        setSuccessMsg(`Selamat datang Administrator ${res.user.username}! Mengalihkan ke Dashboard Admin...`);
        setTimeout(() => {
          onClose();
          router.push('/admin');
          if (onSuccess) onSuccess();
        }, 800);
      } else {
        setSuccessMsg(`Selamat datang, ${res.user?.username}! Berhasil masuk sebagai pembaca.`);
        setTimeout(() => {
          onClose();
          if (onSuccess) onSuccess();
        }, 600);
      }
    } catch {
      setError('Terjadi kesalahan saat memproses login.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: 38,
    paddingLeft: 36,
    paddingRight: 12,
    background: '#141414',
    border: '1px solid #2e2e2e',
    borderRadius: 8,
    color: '#fff',
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    color: '#aaa',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };
  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#666',
    pointerEvents: 'none',
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: '24px 16px',
        overflowY: 'auto',
        boxSizing: 'border-box',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          margin: 'auto',
          background: '#0e0e0e',
          border: '1px solid #262626',
          borderRadius: 16,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid #1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Akun
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            style={{
              background: '#181818',
              border: '1px solid #2a2a2a',
              borderRadius: 8,
              color: '#888',
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.borderColor = '#444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#888';
              e.currentTarget.style.borderColor = '#2a2a2a';
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '22px 24px 26px' }}>
          <div style={{ marginBottom: 18 }}>
            <h3 className="modal-title" style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
              {mode === 'login' ? 'Masuk ke KangBaca' : 'Daftar Akun Baru'}
            </h3>
            <p className="page-sub" style={{ fontSize: 12, color: '#777', margin: 0, lineHeight: 1.5 }}>
              {mode === 'login'
                ? 'Masuk untuk menyimpan riwayat baca dan pustaka favorit Anda.'
                : 'Buat akun pembaca untuk menyimpan pustaka dan riwayat baca Anda.'}
            </p>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 12px',
                background: '#200f0f',
                border: '1px solid #5c1d1d',
                borderRadius: 8,
                color: '#f87171',
                fontSize: 12,
                marginBottom: 14,
              }}
            >
              <AlertCircle size={14} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 12px',
                background: '#0d2214',
                border: '1px solid #1c522c',
                borderRadius: 8,
                color: '#4ade80',
                fontSize: 12,
                marginBottom: 14,
              }}
            >
              <CheckCircle2 size={14} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'login' ? (
              <>
                <div>
                  <label style={labelStyle}>Username / Email</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <User size={14} />
                    </span>
                    <input
                      type="text"
                      placeholder="Ketik username atau email"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      style={inputStyle}
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <Lock size={14} />
                    </span>
                    <input
                      type="password"
                      placeholder="Masukkan password akun"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label style={labelStyle}>Username</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <User size={14} />
                    </span>
                    <input
                      type="text"
                      placeholder="Username pilihan Anda"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      style={inputStyle}
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Email</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <Mail size={14} />
                    </span>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <Lock size={14} />
                    </span>
                    <input
                      type="password"
                      placeholder="Minimal 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Konfirmasi Password</label>
                  <div style={{ position: 'relative' }}>
                    <span style={iconStyle}>
                      <Lock size={14} />
                    </span>
                    <input
                      type="password"
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 2,
                height: 40,
                borderRadius: 8,
                background: '#ffffff',
                color: '#000000',
                border: 'none',
                fontSize: 13,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 16px rgba(255,255,255,0.1)',
                transition: 'opacity 0.15s',
                opacity: loading ? 0.7 : 1,
              }}
            >
              <span>
                {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Buat Akun'}
              </span>
              <ArrowRight size={14} />
            </button>
          </form>

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #1a1a1a', textAlign: 'center' }}>
            <span style={{ fontSize: 11, color: '#666', lineHeight: 1.5 }}>
              {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            </span>
            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              {mode === 'login' ? 'Daftar sekarang' : 'Masuk di sini'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
