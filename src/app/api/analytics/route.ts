import { NextRequest, NextResponse } from 'next/server';
import { adminGuard } from '@/lib/auth/session';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function wibDateStr(ts: number): string {
  return new Date(ts + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** GET /api/analytics — agregasi kunjungan situs via Supabase (admin). */
export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ success: true, available: false, data: null });
  }

  try {
    // 1. Total hitungan kunjungan (head count tanpa download semua row)
    const { count: totalVisitsCount, error: countErr } = await supabaseAdmin
      .from('site_visits')
      .select('*', { count: 'exact', head: true });

    if (countErr) {
      console.warn('[GET /api/analytics] Gagal menghitung total visit:', countErr.message);
      return NextResponse.json({ success: true, available: false, data: null });
    }

    // 2. Ambil kunjungan 14 hari terakhir untuk agregasi chart & top paths
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const { data: recentVisits, error: recentErr } = await supabaseAdmin
      .from('site_visits')
      .select('visitor_id, path, created_at')
      .gte('created_at', fourteenDaysAgo);

    if (recentErr) {
      console.warn('[GET /api/analytics] Gagal mengambil recent visits:', recentErr.message);
      return NextResponse.json({ success: true, available: false, data: null });
    }

    const todayDateStr = wibDateStr(Date.now());
    let todayCount = 0;
    const dailyMap = new Map<string, number>();
    const pathCountMap = new Map<string, number>();
    const uniqueVisitorsSet = new Set<string>();

    for (const v of (recentVisits || [])) {
      if (v.visitor_id) uniqueVisitorsSet.add(v.visitor_id);

      const visitDate = wibDateStr(new Date(v.created_at).getTime());
      if (visitDate === todayDateStr) {
        todayCount++;
      }

      dailyMap.set(visitDate, (dailyMap.get(visitDate) ?? 0) + 1);

      if (v.path) {
        pathCountMap.set(v.path, (pathCountMap.get(v.path) ?? 0) + 1);
      }
    }

    // 14 hari terakhir time series
    const dailySeries = Array.from({ length: 14 }, (_, i) => {
      const date = wibDateStr(Date.now() - (13 - i) * 24 * 60 * 60 * 1000);
      return { date, visits: dailyMap.get(date) ?? 0 };
    });

    // Top 8 halaman yang paling sering dikunjungi
    const topPaths = Array.from(pathCountMap.entries())
      .map(([path, visits]) => ({ path, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 8);

    return NextResponse.json({
      success: true,
      available: true,
      data: {
        totals: {
          visits: totalVisitsCount ?? (recentVisits?.length || 0),
          uniqueVisitors: uniqueVisitorsSet.size,
          today: todayCount,
        },
        daily: dailySeries,
        topPaths,
      },
    });
  } catch (err) {
    console.warn('[GET /api/analytics] Supabase error:', err);
    return NextResponse.json({ success: true, available: false, data: null });
  }
}
