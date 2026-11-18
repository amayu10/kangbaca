'use client';

import React from 'react';
import Link from 'next/link';

interface KangBacaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  height?: number;
  linkTo?: string;
  className?: string;
}

export default function KangBacaLogo({ size = 'md', height: customHeight, linkTo = '/', className }: KangBacaLogoProps) {
  // Sleek, proportional default heights
  const height = customHeight ?? (size === 'sm' ? 26 : size === 'lg' ? 42 : 32);

  const content = (
    <span
      className={className}
      suppressHydrationWarning
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        userSelect: 'none',
      }}
    >
      <img
        src="/logo.png"
        alt="KangBaca Logo"
        className="kangbaca-logo-img"
        height={height}
        suppressHydrationWarning
        style={{
          height: `${height}px`,
        }}
      />
    </span>
  );

  if (linkTo) {
    return (
      <Link href={linkTo} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
        {content}
      </Link>
    );
  }

  return content;
}
