'use client';

import React, { useState, useRef } from 'react';
import { Comment } from '@/types/comic';
import { useStore } from '@/lib/data/StoreContext';
import { MessageSquare, Send, Eye, EyeOff, Trash2, Reply, AlertTriangle, ImagePlus, Smile, X } from 'lucide-react';
import { formatShortDate } from '@/lib/utils/format';
import UserAvatar from '@/components/UserAvatar';
import LoginModal from '@/components/auth/LoginModal';
import MediaPicker from '@/components/comments/MediaPicker';

interface CommentSectionProps { chapterId: string; comicId: string; }

const STICKER_ONLY = /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\uFE0F|\u200D){1,8}$/u;

export default function CommentSection({ chapterId, comicId }: CommentSectionProps) {
  const { comments, addComment, deleteComment, currentUser } = useStore();
  const [text, setText] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyImage, setReplyImage] = useState<string | null>(null);
  const [replyShowStickers, setReplyShowStickers] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [zoomed, setZoomed] = useState<Record<string, boolean>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  const relevant = comments.filter(c => c.chapter_id === chapterId || (c.comic_id === comicId && !c.chapter_id));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setShowLogin(true);
      return;
    }
    if (!text.trim() && !imagePreview) return;
    addComment(chapterId, comicId, text.trim(), isSpoiler, null, imagePreview || '');
    setText(''); setIsSpoiler(false); setImagePreview(null); setShowStickers(false);
  };

  const submitReply = (parentId: string) => {
    if (!replyText.trim() && !replyImage) return;
    addComment(chapterId, comicId, replyText.trim(), false, parentId, replyImage || '');
    setReplyText(''); setReplyImage(null); setReplyShowStickers(false); setReplyTo(null);
  };

  // Kompres gambar lokal menjadi data URL agar muat di localStorage
  const fileToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const max = 640;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err instanceof Error ? err : new Error('Gagal memproses gambar.'));
      }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal memuat gambar.')); };
    img.src = url;
  });

  const handleFile = async (file: File | undefined, setter: (v: string | null) => void) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      setter(await fileToDataUrl(file));
    } catch {}
  };

  const insertSticker = (emoji: string, setter: React.Dispatch<React.SetStateAction<string>>) => {
    setter(t => (t ? `${t} ${emoji}` : emoji));
  };

  const renderContent = (comment: Comment) => {
    const isStickerOnly = !comment.image_url && STICKER_ONLY.test(comment.content.replace(/\[\/?spoiler\]/g, '').trim());
    const hasSpoiler = comment.is_spoiler || comment.content.includes('[spoiler]');
    if (hasSpoiler && !revealed[comment.id]) {
      return (
        <div onClick={() => setRevealed(p => ({ ...p, [comment.id]: true }))}
          style={{ padding: '10px 12px', background: '#1a0a0a', border: '1px solid #3a1a1a', borderRadius: 8, cursor: 'pointer' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#ef4444', marginBottom: 6 }}>
            <EyeOff size={12} />⚠ Komentar ini mengandung Spoiler — Klik untuk membuka
          </div>
          <div style={{ filter: 'blur(5px)', fontSize: isStickerOnly ? 20 : 12, color: '#777', userSelect: 'none' }}>
            {comment.content.replace(/\[\/?spoiler\]/g, '')}
          </div>
        </div>
      );
    }
    return (
      <div>
        {hasSpoiler && (
          <button onClick={() => setRevealed(p => ({ ...p, [comment.id]: false }))}
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 8, color: '#f97316', marginBottom: 6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <Eye size={10} />Spoiler terbuka — klik untuk tutup lagi
          </button>
        )}
        {!hasSpoiler && comment.content && (
          <p className={isStickerOnly ? 'sticker-big' : undefined} style={{ fontSize: isStickerOnly ? 30 : 10, color: '#ccc', lineHeight: 1.6, margin: 0, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
            {comment.content.replace(/\[\/?spoiler\]/g, '')}
          </p>
        )}
        {hasSpoiler && revealed[comment.id] && comment.content && (
          <p className={isStickerOnly ? 'sticker-big' : undefined} style={{ fontSize: isStickerOnly ? 30 : 10, color: '#ccc', lineHeight: 1.6, margin: 0, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
            {comment.content.replace(/\[\/?spoiler\]/g, '')}
          </p>
        )}
        {comment.image_url && (
          <img
            src={comment.image_url}
            alt="Lampiran komentar"
            onClick={() => setZoomed(p => ({ ...p, [comment.id]: !p[comment.id] }))}
            style={{
              display: 'block', marginTop: comment.content ? 8 : 0, borderRadius: 8, border: '1px solid #2a2a2a',
              maxWidth: '100%', width: zoomed[comment.id] ? '100%' : 'auto',
              maxHeight: zoomed[comment.id] ? 'none' : 220, objectFit: 'cover', cursor: 'zoom-in',
            }}
          />
        )}
      </div>
    );
  };

  const textareaStyle: React.CSSProperties = {
    width: '100%', padding: '8px 12px', background: '#111', border: '1px solid #2a2a2a',
    borderRadius: 8, color: '#fff', fontSize: 10, outline: 'none', resize: 'none' as const, boxSizing: 'border-box' as const,
  };

  const toolBtn = (active: boolean): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px',
    background: active ? '#1a1a1a' : '#111', border: `1px solid ${active ? '#444' : '#2a2a2a'}`,
    borderRadius: 6, color: active ? '#fff' : '#777', fontSize: 10, fontWeight: 600, cursor: 'pointer',
  });

  const sendBtn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#fff', color: '#000',
    border: 'none', borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: 'pointer',
  };

  const ImagePreviewThumb = ({ src, onRemove }: { src: string; onRemove: () => void }) => (
    <div style={{ marginTop: 8, position: 'relative', display: 'inline-block' }}>
      <img src={src} alt="Pratinjau lampiran" style={{ maxHeight: 120, borderRadius: 8, border: '1px solid #2a2a2a', display: 'block' }} />
      <button type="button" onClick={onRemove}
        style={{ position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 6, background: 'rgba(0,0,0,0.75)', border: '1px solid #333', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <X size={11} />
      </button>
    </div>
  );

  return (
    <div style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 10, padding: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 12, borderBottom: '1px solid #1a1a1a', marginBottom: 14 }}>
        <MessageSquare size={14} color="#888" />
        <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Komentar &amp; Diskusi ({relevant.length})</span>
        <span style={{ marginLeft: 'auto', fontSize: 8, color: '#555' }}>Gunakan spoiler tag untuk menghormati pembaca</span>
      </div>

      {/* New comment form — Kirim memaksa login jika belum masuk */}
      <form onSubmit={submit} style={{ marginBottom: 16 }}>
        <textarea
          rows={3} placeholder={currentUser ? `Tulis komentar sebagai @${currentUser.username}...` : 'Tulis komentar...'}
          value={text} onChange={e => setText(e.target.value)} style={textareaStyle}
        />

        {imagePreview && <ImagePreviewThumb src={imagePreview} onRemove={() => setImagePreview(null)} />}

        {showStickers && (
          <div style={{ marginTop: 8 }}>
            <MediaPicker
              onEmoji={emoji => insertSticker(emoji, setText)}
              onGif={url => { setImagePreview(url); setShowStickers(false); }}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setIsSpoiler(v => !v)} style={toolBtn(isSpoiler)}>
              <AlertTriangle size={11} />Tag Spoiler {isSpoiler ? '(Aktif)' : ''}
            </button>
            <button type="button" onClick={() => fileInputRef.current?.click()} style={toolBtn(!!imagePreview)}>
              <ImagePlus size={11} />Gambar
            </button>
            <button type="button" onClick={() => setShowStickers(v => !v)} style={toolBtn(showStickers)}>
              <Smile size={11} />Emoji
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => { handleFile(e.target.files?.[0], setImagePreview); e.target.value = ''; }} />
          </div>
          <button type="submit" style={sendBtn}>
            <Send size={11} />Kirim
          </button>
        </div>
      </form>

      {showLogin && (
        <LoginModal isOpen onClose={() => setShowLogin(false)} adminRedirect={false} />
      )}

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

                <button onClick={() => currentUser ? setReplyTo(replyTo === comment.id ? null : comment.id) : setShowLogin(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, background: 'none', border: 'none', color: '#666', fontSize: 10, fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                  <Reply size={11} />Balas
                </button>

                {replyTo === comment.id && (
                  <div style={{ marginTop: 8, paddingLeft: 12, borderLeft: '2px solid #2a2a2a' }}>
                    <textarea rows={2} placeholder={`Balas @${comment.user?.username}...`}
                      value={replyText} onChange={e => setReplyText(e.target.value)} style={textareaStyle} />

                    {replyImage && <ImagePreviewThumb src={replyImage} onRemove={() => setReplyImage(null)} />}

                    {replyShowStickers && (
                      <div style={{ marginTop: 8 }}>
                        <MediaPicker
                          onEmoji={emoji => insertSticker(emoji, setReplyText)}
                          onGif={url => { setReplyImage(url); setReplyShowStickers(false); }}
                        />
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => replyFileInputRef.current?.click()} style={toolBtn(!!replyImage)}>
                          <ImagePlus size={11} />Gambar
                        </button>
                        <button type="button" onClick={() => setReplyShowStickers(v => !v)} style={toolBtn(replyShowStickers)}>
                          <Smile size={11} />Emoji
                        </button>
                        <input ref={replyFileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                          onChange={e => { handleFile(e.target.files?.[0], setReplyImage); e.target.value = ''; }} />
                      </div>
                      <button type="button" onClick={() => submitReply(comment.id)} style={sendBtn}>
                        <Send size={11} />Balas
                      </button>
                    </div>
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
