import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface VisitBody {
  path?: string;
  visitorId?: string;
}

/** POST /api/analytics/visit — catat satu kunjungan halaman publik ke Supabase. */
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

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ success: true, recorded: false });
  }

  try {
    await supabaseAdmin.from('site_visits').insert({
      visitor_id: visitorId,
      path: path,
    });
    return NextResponse.json({ success: true, recorded: true });
  } catch (err) {
    console.warn('[POST /api/analytics/visit] Gagal menyimpan visit:', err);
    return NextResponse.json({ success: true, recorded: false });
  }
}
