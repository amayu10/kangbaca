'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/lib/data/StoreContext';
import {
  Search,
  Bookmark,
  BookOpen,
  User,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Home,
  Compass,
  History,
  X,
  Star,
} from 'lucide-react';
import KangBacaLogo from '@/components/KangBacaLogo';
import LoginModal from '@/components/auth/LoginModal';
import UserAvatar from '@/components/UserAvatar';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { comics, bookmarks, currentUser, logout } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const filteredComics = searchQuery.trim()
    ? comics
        .filter(
          (c) =>
            c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.author.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  // Close desktop search and profile menu on outside click or Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(e.target as Node)
      ) {
        setShowSearchResults(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSearchResults(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Auto focus mobile input when opened
  useEffect(() => {
    if (showMobileSearch) {
      setTimeout(() => mobileInputRef.current?.focus(), 100);
    }
  }, [showMobileSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSearchResults(false);
      setShowMobileSearch(false);
      router.push(`/comics?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const desktopLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/comics', label: 'Katalog' },
    { href: '/library', label: 'Pustaka', count: bookmarks.length },
    { href: '/history', label: 'Riwayat' },
  ];

  const bottomNavItems = [
    { href: '/', icon: Home, active: pathname === '/' },
    { href: '/comics', icon: Compass, active: pathname.startsWith('/comics') },
    {
      href: '/library',
      icon: Bookmark,
      active: pathname === '/library',
      badge: bookmarks.length > 0 ? bookmarks.length : undefined,
    },
    { href: '/history', icon: History, active: pathname === '/history' },
  ];

  // Admin panel is self-contained: only the account switch action is available there
  if (pathname.startsWith('/admin') && currentUser?.role === 'admin') {
    return null;
  }

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 95,
          background: 'rgba(10, 10, 10, 0.96)',
          borderBottom: '1px solid #1f1f1f',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            width: '100%',
            padding: '0 16px',
            height: 52,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          {/* Brand Logo (Sleek & Proportional) */}
          <KangBacaLogo height={32} linkTo="/" className="navbar-brand-logo" />

          {/* Desktop Navigation Links */}
          <nav
            style={{
              display: 'none',
              alignItems: 'center',
              gap: 4,
            }}
            className="desktop-only-flex"
          >
            {desktopLinks.map((l) => {
              const active =
                l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 11px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    color: active ? '#ffffff' : '#888888',
                    background: active ? '#18181b' : 'transparent',
                    border: active ? '1px solid #2b2b2b' : '1px solid transparent',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                  }}
                >
                  <span>{l.label}</span>
                  {l.count ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 18,
                        height: 18,
                        padding: '0 5px',
                        borderRadius: 999,
                        fontSize: 10,
                        fontWeight: 700,
                        lineHeight: 1,
                        fontVariantNumeric: 'tabular-nums',
                        background: active
                          ? 'rgba(251, 191, 36, 0.18)'
                          : 'rgba(251, 191, 36, 0.12)',
                        color: '#fbbf24',
                        border: '1px solid rgba(251, 191, 36, 0.32)',
                      }}
                    >
                      {l.count > 99 ? '99+' : l.count}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Search Input */}
          <div
            ref={desktopSearchRef}
            style={{
              position: 'relative',
              flex: 1,
              maxWidth: 300,
              display: 'none',
            }}
            className="desktop-only-block"
          >
            <form onSubmit={handleSearchSubmit}>
              <span
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666666',
                  pointerEvents: 'none',
                }}
              >
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Cari komik..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchResults(true);
                }}
                onFocus={() => setShowSearchResults(true)}
                style={{
                  width: '100%',
                  height: 34,
                  paddingLeft: 32,
                  paddingRight: 10,
                  background: '#121212',
                  border: '1px solid #2a2a2a',
                  borderRadius: 6,
                  color: '#ffffff',
                  fontSize: 12,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </form>

            {/* Desktop Search Dropdown */}
            {showSearchResults && searchQuery.trim() && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 6,
                  background: '#111111',
                  border: '1px solid #2a2a2a',
                  borderRadius: 10,
                  overflow: 'hidden',
                  zIndex: 999,
                  boxShadow: '0 12px 36px rgba(0,0,0,0.8)',
                }}
              >
                {filteredComics.length > 0 ? (
                  <>
                    {filteredComics.map((c) => (
                      <Link
                        key={c.id}
                        href={`/comics/${c.slug}`}
                        onClick={() => setShowSearchResults(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 12px',
                          borderBottom: '1px solid #1a1a1a',
                          textDecoration: 'none',
                          color: '#ffffff',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = '#1a1a1a')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = 'transparent')
                        }
                      >
                        <img
                          src={c.cover_url}
                          alt={c.title}
                          style={{
                            width: 32,
                            height: 42,
                            objectFit: 'cover',
                            borderRadius: 4,
                            border: '1px solid #2a2a2a',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: '#ffffff',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {c.title}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: '#777777',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span style={{ color: '#fbbf24' }}>
                              ★ {c.rating}
                            </span>
                            <span>·</span>
                            <span style={{ textTransform: 'uppercase' }}>
                              {c.type}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                    <div
                      onClick={handleSearchSubmit}
                      style={{
                        padding: '9px 12px',
                        fontSize: 11,
                        color: '#999999',
                        cursor: 'pointer',
                        textAlign: 'center',
                        background: '#161616',
                      }}
                    >
                      Lihat semua hasil untuk &quot;{searchQuery}&quot; →
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      padding: '16px 12px',
                      fontSize: 11,
                      color: '#666666',
                      textAlign: 'center',
                    }}
                  >
                    Tidak ada komik yang cocok
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexShrink: 0,
            }}
          >
            {/* Mobile Search Icon Button */}
            <button
              type="button"
              onClick={() => {
                setShowMobileSearch((v) => !v);
                setShowSearchResults(true);
              }}
              aria-label="Cari Komik"
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: showMobileSearch ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                color: '#ffffff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s',
                padding: 0,
              }}
              className="mobile-only-flex"
            >
              {showMobileSearch ? <X size={18} color="#ffffff" /> : <Search size={18} color="#ffffff" />}
            </button>

            {/* Profile or Login (ICON ONLY, NO WHITE BACKGROUND!) */}
            {currentUser ? (
              <div ref={profileMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((v) => !v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: 3,
                    background: '#141414',
                    border: '1px solid #2a2a2a',
                    borderRadius: 8,
                    cursor: 'pointer',
                  }}
                  title={currentUser.username}
                >
                  <UserAvatar
                    src={currentUser.avatar_url}
                    alt={currentUser.username}
                    size={28}
                    radius={6}
                  />
                  <ChevronDown size={11} color="#666666" style={{ marginRight: 4 }} />
                </button>

                {/* Profile Dropdown */}
                {showProfileMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      width: 200,
                      background: '#111111',
                      border: '1px solid #2a2a2a',
                      borderRadius: 10,
                      overflow: 'hidden',
                      zIndex: 999,
                      boxShadow: '0 12px 36px rgba(0,0,0,0.9)',
                    }}
                  >
                    <div
                      style={{
                        padding: '10px 14px',
                        borderBottom: '1px solid #1f1f1f',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#ffffff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {currentUser.username}
                      </div>
                      <div
                        style={{
                          fontSize: 9,
                          color: '#777777',
                          textTransform: 'capitalize',
                        }}
                      >
                        {currentUser.role === 'admin'
                          ? 'Administrator'
                          : 'Pembaca'}
                      </div>
                    </div>

                    <Link
                      href="/library"
                      onClick={() => setShowProfileMenu(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '9px 14px',
                        fontSize: 11,
                        color: '#cccccc',
                        textDecoration: 'none',
                        borderBottom: '1px solid #1a1a1a',
                      }}
                    >
                      <Bookmark size={13} />
                      <span>Pustaka Saya</span>
                    </Link>

                    <Link
                      href="/history"
                      onClick={() => setShowProfileMenu(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '9px 14px',
                        fontSize: 11,
                        color: '#cccccc',
                        textDecoration: 'none',
                        borderBottom: '1px solid #1a1a1a',
                      }}
                    >
                      <BookOpen size={13} />
                      <span>Riwayat Baca</span>
                    </Link>

                    {currentUser.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowProfileMenu(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '9px 14px',
                          fontSize: 11,
                          color: '#fbbf24',
                          textDecoration: 'none',
                          borderBottom: '1px solid #1a1a1a',
                        }}
                      >
                        <ShieldCheck size={13} />
                        <span>Dashboard Admin</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '9px 14px',
                        fontSize: 11,
                        color: '#f87171',
                        background: 'transparent',
                        border: 'none',
                        width: '100%',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <LogOut size={13} />
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* ICON ONLY Login Button (Clean white icon, NO white background) */
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                aria-label="Masuk Akun"
                title="Masuk ke Akun"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: 'transparent',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 0.15s, opacity 0.15s',
                  padding: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <User size={20} color="#ffffff" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Search Dropdown Bar & Modal */}
        {showMobileSearch && (
          <div
            ref={mobileSearchRef}
            style={{
              padding: '10px 14px 12px',
              borderTop: '1px solid #1f1f1f',
              background: '#0a0a0a',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <form
              onSubmit={handleSearchSubmit}
              style={{ position: 'relative', width: '100%' }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666666',
                  pointerEvents: 'none',
                }}
              >
                <Search size={14} />
              </span>
              <input
                ref={mobileInputRef}
                type="text"
                placeholder="Ketik judul komik..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  height: 38,
                  paddingLeft: 36,
                  paddingRight: 32,
                  background: '#141414',
                  border: '1px solid #2a2a2a',
                  borderRadius: 8,
                  color: '#ffffff',
                  fontSize: 12,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#666666',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </form>

            {/* Instant Mobile Results Dropdown (Requested by user: muncul kebawah otomatis) */}
            {searchQuery.trim() && (
              <div
                style={{
                  maxHeight: 280,
                  overflowY: 'auto',
                  background: '#111111',
                  border: '1px solid #262626',
                  borderRadius: 8,
                  marginTop: 2,
                }}
              >
                {filteredComics.length > 0 ? (
                  <>
                    {filteredComics.map((c) => (
                      <Link
                        key={c.id}
                        href={`/comics/${c.slug}`}
                        onClick={() => {
                          setShowMobileSearch(false);
                          setSearchQuery('');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderBottom: '1px solid #1a1a1a',
                          textDecoration: 'none',
                          color: '#ffffff',
                        }}
                      >
                        <img
                          src={c.cover_url}
                          alt={c.title}
                          style={{
                            width: 32,
                            height: 42,
                            objectFit: 'cover',
                            borderRadius: 4,
                            border: '1px solid #2a2a2a',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#ffffff',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {c.title}
                          </div>
                          <div
                            style={{
                              fontSize: 9,
                              color: '#777777',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              marginTop: 2,
                            }}
                          >
                            <span style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Star size={9} fill="#fbbf24" /> {c.rating}
                            </span>
                            <span>·</span>
                            <span style={{ textTransform: 'uppercase' }}>
                              {c.type}
                            </span>
                            {c.latest_chapter && (
                              <>
                                <span>·</span>
                                <span>Ch.{c.latest_chapter}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                    <div
                      onClick={handleSearchSubmit}
                      style={{
                        padding: '8px',
                        fontSize: 10,
                        color: '#999999',
                        textAlign: 'center',
                        background: '#161616',
                        cursor: 'pointer',
                      }}
                    >
                      Buka semua hasil di katalog →
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      padding: '14px',
                      fontSize: 10,
                      color: '#666666',
                      textAlign: 'center',
                    }}
                  >
                    Tidak ada komik yang cocok dengan &quot;{searchQuery}&quot;
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Fixed Mobile Bottom Navigation Bar (ICONS ONLY, NO TEXT as requested!) */}
      <nav
        className="mobile-bottom-nav"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 48,
          background: 'rgba(10, 10, 10, 0.96)',
          borderTop: '1px solid #1f1f1f',
          backdropFilter: 'blur(16px)',
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 6px',
          boxSizing: 'border-box',
        }}
      >
        {bottomNavItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Link
              key={idx}
              href={item.href}
              aria-label={item.href}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: 8,
                color: item.active ? '#ffffff' : '#666666',
                background: item.active ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                transition: 'all 0.15s ease',
                textDecoration: 'none',
              }}
            >
              <Icon
                size={19}
                strokeWidth={item.active ? 2.4 : 1.8}
                fill={item.active && item.icon === Bookmark ? '#ffffff' : 'none'}
              />
              {item.badge ? (
                <span
                  style={{
                    position: 'absolute',
                    top: 3,
                    right: 3,
                    minWidth: 15,
                    height: 15,
                    borderRadius: 999,
                    background: '#fbbf24',
                    color: '#09090b',
                    border: '1.5px solid #0a0a0a',
                    fontSize: 9,
                    fontWeight: 800,
                    lineHeight: 1,
                    fontVariantNumeric: 'tabular-nums',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 3px',
                  }}
                >
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Responsive Visibility Helper CSS */}
      <style>{`
        @media (min-width: 768px) {
          .desktop-only-flex { display: flex !important; }
          .desktop-only-block { display: block !important; }
          .mobile-only-flex { display: none !important; }
          .mobile-bottom-nav { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-only-flex { display: none !important; }
          .desktop-only-block { display: none !important; }
          .mobile-only-flex { display: flex !important; }
          .mobile-bottom-nav { display: flex !important; }
        }
      `}</style>

      {/* Universal Centered Login Modal */}
      {showLoginModal && (
        <LoginModal
          isOpen
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </>
  );
}
