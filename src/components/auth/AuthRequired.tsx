'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Lock, Compass } from 'lucide-react';
import LoginModal from '@/components/auth/LoginModal';

interface AuthRequiredProps {
  title: string;
  description: string;
}

export default function AuthRequired({ title, description }: AuthRequiredProps) {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className="container-page" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <div
        style={{
          padding: '64px 24px',
          textAlign: 'center',
          background: '#0a0a0a',
          border: '1px solid #1a1a1a',
          borderRadius: 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: '#141414',
            border: '1px solid #2a2a2a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Lock size={22} color="#C9A227" />
        </div>
        <h1 className="empty-title" style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>
          {title}
        </h1>
        <p className="empty-sub" style={{ fontSize: 13, color: '#777', maxWidth: 400, margin: 0, lineHeight: 1.6 }}>
          {description}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => setShowLogin(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 22px',
              background: '#fff',
              color: '#000',
              border: 'none',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Masuk / Daftar
          </button>
          <Link
            href="/comics"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 18px',
              background: '#141414',
              border: '1px solid #333',
              color: '#ccc',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Compass size={14} />
            Jelajahi Katalog
          </Link>
        </div>
      </div>

      {showLogin && (
        <LoginModal
          isOpen
          onClose={() => setShowLogin(false)}
          adminRedirect={false}
        />
      )}
    </div>
  );
}
