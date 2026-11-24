'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function getVisitorId(): string {
  let id = localStorage.getItem('kangbaca_visitor_id');
  if (!id) {
    id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('kangbaca_visitor_id', id);
  }
  return id;
}

/** Beacon kunjungan: kirim path + id pengunjung pada setiap perpindahan halaman publik. */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    try {
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname, visitorId: getVisitorId() }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* pelacakan tidak boleh mengganggu halaman */
    }
  }, [pathname]);

  return null;
}
