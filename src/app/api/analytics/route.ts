import { NextRequest, NextResponse } from 'next/server';
import { adminGuard } from '@/lib/auth/session';
import { query } from '@/lib/db/mysql';

interface CountRow { c: number }
interface DayRow { d: string; c: number }
interface PathRow { path: string; c: number }

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function wibDateStr(ts: number): string {
  return new Date(ts + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** GET /api/analytics — agregasi kunjungan situs (admin). */
export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  try {
    const total = await query<CountRow[]>('SELECT COUNT(*) AS c FROM site_visits');
    const unique = await query<CountRow[]>('SELECT COUNT(DISTINCT visitor_id) AS c FROM site_visits');
    const today = await query<CountRow[]>(
      `SELECT COUNT(*) AS c FROM site_visits
       WHERE DATE(CONVERT_TZ(created_at, '+00:00', '+07:00')) = DATE(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+07:00'))`
    );
    const daily = await query<DayRow[]>(
      `SELECT CAST(DATE(CONVERT_TZ(created_at, '+00:00', '+07:00')) AS CHAR) AS d, COUNT(*) AS c
       FROM site_visits
       WHERE created_at >= UTC_TIMESTAMP() - INTERVAL 13 DAY
       GROUP BY d ORDER BY d`
    );
    const topPaths = await query<PathRow[]>(
      'SELECT path, COUNT(*) AS c FROM site_visits GROUP BY path ORDER BY c DESC LIMIT 8'
    );

    const dailyMap = new Map(daily.map((r) => [r.d, Number(r.c)]));
    const dailySeries = Array.from({ length: 14 }, (_, i) => {
      const date = wibDateStr(Date.now() - (13 - i) * 24 * 60 * 60 * 1000);
      return { date, visits: dailyMap.get(date) ?? 0 };
    });

    return NextResponse.json({
      success: true,
      available: true,
      data: {
        totals: {
          visits: Number(total[0]?.c ?? 0),
          uniqueVisitors: Number(unique[0]?.c ?? 0),
          today: Number(today[0]?.c ?? 0),
        },
        daily: dailySeries,
        topPaths: topPaths.map((r) => ({ path: r.path, visits: Number(r.c) })),
      },
    });
  } catch (err) {
    console.warn('[GET /api/analytics] MySQL offline:', err);
    return NextResponse.json({ success: true, available: false, data: null });
  }
}
