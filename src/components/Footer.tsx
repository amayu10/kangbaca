'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import KangBacaLogo from '@/components/KangBacaLogo';

export default function Footer() {
  const pathname = usePathname();
  const { currentUser } = useStore();

  if (pathname.startsWith('/admin') && currentUser?.role === 'admin') {
    return null;
  }

  return (
    <footer
      style={{
        background: '#0a0a0a',
        borderTop: '1px solid #1a1a1a',
        marginTop: 'auto',
        padding: '32px 16px 28px',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          textAlign: 'center',
        }}
      >
        {/* Centered Logo */}
        <KangBacaLogo size="md" height={36} linkTo="/" />

        {/* Centered Copyright */}
        <span
          style={{
            fontSize: 11,
            color: '#666666',
            letterSpacing: '0.02em',
          }}
        >
          © {new Date().getFullYear()} KangBaca. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
