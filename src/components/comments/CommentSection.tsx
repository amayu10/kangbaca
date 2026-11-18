'use client';

import React, { useState } from 'react';
import { Comment } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { MessageSquare, Send, Eye, EyeOff, Trash2, Reply, AlertTriangle } from 'lucide-react';
import { formatShortDate } from '@/lib/utils/format';
import UserAvatar from '@/components/UserAvatar';

interface CommentSectionProps { chapterId: string; comicId: string; }

export default function CommentSection({ chapterId, comicId }: CommentSectionProps) {
  const { comments, addComment, deleteComment, currentUser } = useStore();
  const [text, setText] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const relevant = comments.filter(c => c.chapter_id === chapterId || (c.comic_id === comicId && !c.chapter_id));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(chapterId, comicId, text.trim(), isSpoiler, null);
    setText(''); setIsSpoiler(false);
  };

  const submitReply = (parentId: string) => {
    if (!replyText.trim()) return;
    addComment(chapterId, comicId, replyText.trim(), false, parentId);
    setReplyText(''); setReplyTo(null);
  };

  const renderContent = (comment: Comment) => {
    const hasSpoiler = comment.is_spoiler || comment.content.includes('[spoiler]');
    if (hasSpoiler && !revealed[comment.id]) {
      return (
        <div onClick={() => setRevealed(p => ({ ...p, [comment.id]: true }))}
          style={{ padding: '10px 12px', background: '#1a0a0a', border: '1px solid #3a1a1a', borderRadius: 8, cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#ef4444', marginBottom: 6 }}>
            <EyeOff size={12} />⚠ Komentar ini mengandung Spoiler — Klik untuk membuka
          </div>
          <div style={{ filter: 'blur(5px)', fontSize: 12, color: '#777', userSelect: 'none' }}>
            {comment.content.replace(/\[\/?spoiler\]/g, '')}
          </div>
        </div>
      );
    }
    return (
      <div>
        {hasSpoiler && revealed[comment.id] && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 8, color: '#f97316', marginBottom: 6 }}>
            <Eye size={10} />Spoiler terbuka
          </div>
        )}
        <p style={{ fontSize: 10, color: '#ccc', lineHeight: 1.6, margin: 0, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
          {comment.content.replace(/\[\/?spoiler\]/g, '')}
        </p>
      </div>
    );
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '8px 12px', background: '#111', border: '1px solid #2a2a2a',
    borderRadius: 8, color: '#fff', fontSize: 10, outline: 'none', resize: 'none' as const, boxSizing: 'border-box' as const,
  };

  return (
    <div style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 10, padding: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 12, borderBottom: '1px solid #1a1a1a', marginBottom: 14 }}>
        <MessageSquare size={14} color="#888" />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Komentar &amp; Diskusi ({relevant.length})</span>
        <span style={{ marginLeft: 'auto', fontSize: 8, color: '#555' }}>Gunakan spoiler tag untuk menghormati pembaca</span>
      </div>

      {/* New comment form */}
      <form onSubmit={submit} style={{ marginBottom: 16 }}>
        <textarea
          rows={3} placeholder={currentUser ? `Tulis komentar sebagai @${currentUser.username}...` : 'Tulis komentar...'}
          value={text} onChange={e => setText(e.target.value)} style={inputStyle}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, flexWrap: 'wrap', gap: 8 }}>
          <button type="button" onClick={() => setIsSpoiler(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px', background: isSpoiler ? '#ff4d4f20' : '#111', border: `1px solid ${isSpoiler ? '#ff4d4f' : '#2a2a2a'}`, borderRadius: 6, color: isSpoiler ? '#ff4d4f' : '#777', fontSize: 10, fontWeight: 600, cursor: 'pointer' }}>
            <AlertTriangle size={11} />Tag Spoiler {isSpoiler ? '(Aktif)' : ''}
          </button>
          <button type="submit" disabled={!text.trim()}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: text.trim() ? '#fff' : '#1a1a1a', color: text.trim() ? '#000' : '#555', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: text.trim() ? 'pointer' : 'not-allowed' }}>
            <Send size={11} />Kirim
          </button>
        </div>
      </form>

      {/* Comment list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {relevant.length === 0 ? (
          <div style={{ padding: '24px 0', textAlign: 'center', fontSize: 10, color: '#555' }}>
            Belum ada komentar. Jadilah yang pertama!
          </div>
        ) : relevant.map(comment => (
          <div key={comment.id} style={{ paddingTop: 14, borderTop: '1px solid #111' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <UserAvatar src={comment.user?.avatar_url} alt={comment.user?.username} size={28} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#ddd' }}>{comment.user?.username || 'Pembaca'}</span>
                    {comment.user?.role === 'admin' && (
                      <span className="badge" style={{ fontSize: 8, fontWeight: 800, textTransform: 'uppercase', background: '#fff', color: '#000', padding: '1px 5px', borderRadius: 3 }}>Admin</span>
                    )}
                    <span className="micro-text" style={{ fontSize: 8, color: '#555' }}>{formatShortDate(comment.created_at)}</span>
                  </div>
                  {(currentUser?.role === 'admin' || currentUser?.id === comment.user_id) && (
                    <button onClick={() => deleteComment(comment.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4 }}>
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>

                {renderContent(comment)}

                <button onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, background: 'none', border: 'none', color: '#666', fontSize: 10, fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                  <Reply size={11} />Balas
                </button>

                {replyTo === comment.id && (
                  <div style={{ marginTop: 8, paddingLeft: 12, borderLeft: '2px solid #2a2a2a', display: 'flex', gap: 6 }}>
                    <input type="text" placeholder={`Balas @${comment.user?.username}...`}
                      value={replyText} onChange={e => setReplyText(e.target.value)}
                      style={{ flex: 1, height: 30, padding: '0 8px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#fff', fontSize: 10, outline: 'none' }} />
                    <button onClick={() => submitReply(comment.id)} disabled={!replyText.trim()}
                      style={{ padding: '0 12px', background: replyText.trim() ? '#fff' : '#1a1a1a', color: replyText.trim() ? '#000' : '#555', border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: replyText.trim() ? 'pointer' : 'not-allowed' }}>
                      Balas
                    </button>
                  </div>
                )}

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div style={{ marginTop: 12, paddingLeft: 16, borderLeft: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {comment.replies.map(reply => (
                      <div key={reply.id} style={{ display: 'flex', gap: 8 }}>
                        <UserAvatar src={reply.user?.avatar_url} alt={reply.user?.username} size={24} />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#bbb' }}>{reply.user?.username}</span>
                            {reply.user?.role === 'admin' && <span style={{ fontSize: 9, fontWeight: 800, background: '#fff', color: '#000', padding: '1px 5px', borderRadius: 3 }}>Admin</span>}
                          </div>
                          {renderContent(reply)}
                        </div>
                        {currentUser?.role === 'admin' && (
                          <button onClick={() => deleteComment(reply.id)} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: 4, flexShrink: 0 }}>
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
