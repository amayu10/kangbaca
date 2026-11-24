'use client';

import React, { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { GifPicker, Theme } from 'gif-picker-react';
import { Klipy, ContentFilter } from 'gif-picker-react/providers/klipy';
import { Smile, Film, KeyRound } from 'lucide-react';

const GIF_KEY = process.env.NEXT_PUBLIC_GIF_API_KEY?.trim() || '';
// Tab GIF disembunyikan sampai situs aktif (syarat atribusi Klipy). Nyalakan dengan NEXT_PUBLIC_GIF_ENABLED=1 di .env.
const GIF_ENABLED = process.env.NEXT_PUBLIC_GIF_ENABLED?.trim() === '1';

interface Props {
  onEmoji: (emoji: string) => void;
  onGif: (url: string) => void;
}

/** Panel ala keyboard Gboard: tab Emoji (penuh: cari/kategori/recent) dan GIF (Klipy). */
export default function MediaPicker({ onEmoji, onGif }: Props) {
  const [tab, setTab] = useState<'emoji' | 'gif'>('emoji');

  const gifCustomerId = typeof window !== 'undefined' ? localStorage.getItem('kangbaca_visitor_id') || undefined : undefined;

  const tabBtn = (active: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    padding: '6px 12px',
    flex: 1,
    justifyContent: 'center',
    background: active ? '#1f1f1f' : 'transparent',
    border: `1px solid ${active ? '#3a3a3a' : 'transparent'}`,
    borderRadius: 6,
    color: active ? '#fff' : '#777',
    fontSize: 11,
    fontWeight: 700,
    cursor: 'pointer',
  });

  return (
    <div style={{ background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: 10, overflow: 'hidden', maxWidth: 360 }}>
      <div style={{ display: 'flex', gap: 4, padding: 6 }}>
        <button type="button" onClick={() => setTab('emoji')} style={tabBtn(tab === 'emoji')}>
          <Smile size={12} />Emoji
        </button>
      {GIF_ENABLED && (
        <button type="button" onClick={() => setTab('gif')} style={tabBtn(tab === 'gif')}>
          <Film size={12} />GIF
        </button>
      )}
      </div>

      {tab === 'emoji' && (
        <EmojiPicker
          onEmojiClick={(d) => onEmoji(d.emoji)}
          colorScheme="dark"
          width="100%"
          height={280}
          lazyLoadEmojis
          previewConfig={{ showPreview: false }}
          labels={{ searchPlaceholder: 'Cari emoji…' }}
        />
      )}

      {tab === 'gif' && (
        GIF_KEY ? (
          <GifPicker
            provider={Klipy(GIF_KEY, { contentFilter: ContentFilter.HIGH, locale: 'id', customerId: gifCustomerId })}
            theme={Theme.DARK}
            width="100%"
            height={300}
            onGifClick={(gif) => onGif(gif.imageUrl)}
          />
        ) : (
          <div style={{ height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24, textAlign: 'center' }}>
            <KeyRound size={22} color="#C9A227" />
            <div style={{ fontSize: 12, fontWeight: 700, color: '#ddd' }}>GIF butuh API key gratis Klipy</div>
            <div style={{ fontSize: 11, color: '#888', lineHeight: 1.6 }}>
              Daftar di <strong style={{ color: '#C9A227' }}>partner.klipy.com</strong> (gratis, tanpa kartu kredit) → menu API Keys → salin App Key, lalu isi di file <code style={{ color: '#ddd', background: '#1a1a1a', padding: '1px 5px', borderRadius: 4 }}>.env</code>:
              <div style={{ marginTop: 6, fontFamily: 'monospace', fontSize: 10, color: '#C9A227' }}>NEXT_PUBLIC_GIF_API_KEY=kunci-kamu</div>
            </div>
            <div style={{ fontSize: 10, color: '#666' }}>Restart dev server setelah mengisi key.</div>
          </div>
        )
      )}
    </div>
  );
}
