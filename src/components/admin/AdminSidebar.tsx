'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  FileArchive,
  MessageSquare,
  Users,
  BarChart2,
  Menu,
  LogOut,
  Globe,
  X,
} from 'lucide-react';
import { useStore } from '@/lib/data/StoreContext';
import KangBacaLogo from '@/components/KangBacaLogo';

const NAV_ITEMS = [
  { href: '/admin', label: 'Ringkasan', icon: LayoutDashboard, exact: true, countKey: null },
  { href: '/admin/komik', label: 'Komik', icon: BookOpen, exact: false, countKey: 'comics' as const },
  { href: '/admin/chapters', label: 'Chapter', icon: Layers, exact: false, countKey: 'chapters' as const },
  { href: '/admin/upload-zip', label: 'Unggah ZIP', icon: FileArchive, exact: false, countKey: null },
  { href: '/admin/komentar', label: 'Komentar', icon: MessageSquare, exact: false, countKey: 'comments' as const },
  { href: '/admin/pengguna', label: 'Pengguna', icon: Users, exact: false, countKey: 'users' as const },
  { href: '/admin/statistik', label: 'Statistik', icon: BarChart2, exact: false, countKey: null },
];

function isActive(href: string, exact: boolean | undefined, pathname: string): boolean {
  return exact ? pathname === href : pathname.startsWith(href);
}

/** Daftar menu admin — dipakai sidebar desktop & drawer mobile. */
function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { comics, chapters, comments, users, currentUser, logout } = useStore();
  const router = useRouter();

  const counts: Record<string, number> = {
    comics: comics.length,
    chapters: chapters.length,
    comments: comments.length,
    users: users.length,
  };

  const handleLogout = () => {
    logout();
    onNavigate?.();
    router.push('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid #27272a' }}>
        <KangBacaLogo height={28} />
        <div style={{ fontSize: 10, fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 8 }}>
          Panel Administrator
        </div>
      </div>

      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href, item.exact, pathname);
          const badge = item.countKey ? counts[item.countKey] : null;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: active ? 700 : 500,
                color: active ? '#fafafa' : '#a1a1aa',
                background: active ? '#222228' : 'transparent',
                border: `1px solid ${active ? '#3f3f46' : 'transparent'}`,
                textDecoration: 'none',
                transition: 'all 0.15s',
              }}
            >
              <Icon size={16} style={{ flexShrink: 0, color: active ? '#fbbf24' : '#71717a' }} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {badge !== null && (
                <span style={{ fontSize: 10, fontWeight: 700, background: active ? '#33333d' : '#1e1e24', color: active ? '#fafafa' : '#71717a', padding: '1px 7px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)' }}>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '12px 10px 14px', borderTop: '1px solid #27272a', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Link
          href="/"
          onClick={onNavigate}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 12,
            color: '#a1a1aa',
            textDecoration: 'none',
            transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#fafafa')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#a1a1aa')}
        >
          <Globe size={15} style={{ color: '#71717a' }} />
          <span>Kembali ke Situs</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            color: '#f87171',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <LogOut size={15} />
          <span>Keluar Sesi</span>
        </button>
        {currentUser && (
          <div style={{ fontSize: 10, color: '#71717a', padding: '6px 12px 0' }}>
            Masuk sebagai <strong style={{ color: '#fafafa' }}>{currentUser.username}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

/** Sidebar tetap (desktop). */
export function AdminSidebar() {
  return (
    <aside
      className="admin-sidebar"
      style={{
        top: 0,
        bottom: 0,
        left: 0,
        width: 220,
        position: 'fixed',
        background: '#0d0d10',
        borderRight: '1px solid #27272a',
        zIndex: 50,
      }}
    >
      <NavList />
    </aside>
  );
}

/** Topbar ringkas (mobile) + drawer overlay. */
export function AdminMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="admin-mobilebar">
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 4, display: 'flex' }}
          title="Buka menu"
        >
          <Menu size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <KangBacaLogo height={24} />
          <span style={{ fontSize: 10, fontWeight: 800, color: '#777', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Admin</span>
        </div>
        <div style={{ width: 28 }} />
      </div>

      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.7)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: 260,
              background: '#070707',
              borderRight: '1px solid #1a1a1a',
              animation: 'adminDrawerIn 0.18s ease-out',
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ position: 'absolute', top: 14, right: 10, background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 4, zIndex: 2 }}
              title="Tutup menu"
            >
              <X size={18} />
            </button>
            <NavList onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <style>{`@keyframes adminDrawerIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }`}</style>
    </>
  );
}
