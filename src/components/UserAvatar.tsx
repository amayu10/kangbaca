'use client';

import React from 'react';
import { User } from 'lucide-react';

interface UserAvatarProps {
  src?: string | null;
  alt?: string;
  size?: number;
  radius?: number;
  borderColor?: string;
}

export default function UserAvatar({
  src,
  alt = '',
  size = 28,
  radius = 6,
  borderColor = '#2a2a2a',
}: UserAvatarProps) {
  // Legacy robot avatars are replaced by the neutral account icon
  if (src && !src.includes('dicebear.com')) {
    return (
      <img
        src={src}
        alt={alt}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          objectFit: 'cover',
          border: `1px solid ${borderColor}`,
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div
      aria-label={alt || 'Akun'}
      role="img"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: '#1c1c1c',
        border: `1px solid ${borderColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <User size={Math.round(size * 0.55)} color="#dddddd" />
    </div>
  );
}
