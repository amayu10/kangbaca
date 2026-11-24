'use client';

import React from 'react';
import { useStore } from '@/lib/data/StoreContext';
import UserAvatar from '@/components/UserAvatar';
import { formatShortDate } from '@/lib/utils/format';
import { Trash2, MessageSquare } from 'lucide-react';

export default function AdminCommentsPage() {
  const { comments, deleteComment } = useStore();
  const sorted = [...comments].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={18} color="#C9A227" />
          Moderasi Komentar
        </h1>
        <p style={{ fontSize: 12, color: '#777', margin: '4px 0 0' }}>{comments.length} komentar · hapus yang melanggar norma komunitas</p>
      </div>

      <div style={{ background: '#0d0d0d', border: '1px solid #1a1a1a', borderRadius: 12, overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {sorted.length === 0 ? (
            <div style={{ padding: '36px 20px', textAlign: 'center', color: '#666', fontSize: 13 }}>Belum ada komentar pembaca yang dikirim.</div>
          ) : (
            sorted.map((comment) => (
              <div
                key={comment.id}
                style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #161616', gap: 16 }}
              >
                <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 0 }}>
                  <UserAvatar src={comment.user?.avatar_url} alt={comment.user?.username} size={32} radius={8} borderColor="#282828" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{comment.user?.username}</span>
                      <span style={{ fontSize: 11, color: '#666' }}>{formatShortDate(comment.created_at)}</span>
                      {comment.is_spoiler && (
                        <span style={{ fontSize: 9, fontWeight: 800, background: '#ff4d4f20', color: '#ff4d4f', border: '1px solid #ff4d4f', padding: '1px 5px', borderRadius: 3 }}>
                          SPOILER
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: '#aaa', margin: 0, wordBreak: 'break-word', lineHeight: 1.5 }}>{comment.content}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Hapus komentar ini?')) deleteComment(comment.id);
                  }}
                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', background: '#1a0d0d', border: '1px solid #3a1a1a', borderRadius: 6, color: '#f87171', fontSize: 11, cursor: 'pointer', flexShrink: 0 }}
                >
                  <Trash2 size={12} />
                  Hapus
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
