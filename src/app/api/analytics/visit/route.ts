import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/mysql';

interface VisitBody {
  path?: string;
  visitorId?: string;
}

/** POST /api/analytics/visit — catat satu kunjungan halaman publik. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as VisitBody | null;
  const path = body?.path;
  const visitorId = body?.visitorId;

  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('/admin') || path.length > 255) {
    return NextResponse.json({ success: true, recorded: false });
  }
  if (typeof visitorId !== 'string' || visitorId.length === 0 || visitorId.length > 64) {
    return NextResponse.json({ success: true, recorded: false });
  }

  try {
    await query('INSERT INTO site_visits (visitor_id, path) VALUES (?, ?)', [visitorId, path]);
    return NextResponse.json({ success: true, recorded: true });
  } catch (err) {
    console.warn('[POST /api/analytics/visit] MySQL offline:', err);
    return NextResponse.json({ success: true, recorded: false });
  }
}
