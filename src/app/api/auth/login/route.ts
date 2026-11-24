import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { isRateLimited, getClientIp } from '@/lib/utils/rateLimiter';

interface LoginUser {
  id: string;
  username: string;
  role: 'user' | 'admin';
  [key: string]: unknown;
}

interface DbUserRow {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  password?: string;
  created_at: string;
}

function loginResponse(user: LoginUser, persisted: boolean) {
  const response = NextResponse.json({ success: true, user, persisted });
  setSessionCookie(response, { id: user.id, username: user.username, role: user.role });
  return response;
}

/**
 * POST /api/auth/login
 * Body: { identifier: string, password?: string }
 *
 * Falls back to offline mode when MySQL is unavailable,
 * keeping the app 100% functional without Laragon/MySQL.
 */
export async function POST(request: NextRequest) {
  // Rate limit: maks 10 percobaan login per IP per 15 menit
  const ip = getClientIp(request);
  if (isRateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { success: false, error: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' },
      { status: 429 }
    );
  }

  const body = await request.json();
  const { identifier, password } = body as { identifier: string; password?: string };

  if (!identifier?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Silakan masukkan username atau email.' },
      { status: 400 }
    );
  }

  const clean = identifier.trim().toLowerCase();

  // Try MySQL first (optional — Laragon integration)
  try {
    const { query } = await import('@/lib/db/mysql');

    const rows = await query<DbUserRow[]>(
      `SELECT id, username, email, avatar_url, role, status, password, created_at
       FROM users
       WHERE LOWER(username) = ? OR LOWER(email) = ?
       LIMIT 1`,
      [clean, clean]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Akun tidak ditemukan. Silakan daftar terlebih dahulu.',
          code: 'USER_NOT_FOUND',
        },
        { status: 404 }
      );
    }

    const found = rows[0];

    if (found.status === 'suspended') {
      return NextResponse.json(
        { success: false, error: 'Akun ini telah ditangguhkan.' },
        { status: 403 }
      );
    }

    if (found.role === 'admin') {
      if (!password) {
        return NextResponse.json(
          { success: false, error: 'Akun ini adalah administrator. Harap masukkan password.' },
          { status: 401 }
        );
      }
      if (!verifyPassword(password, found.password)) {
        return NextResponse.json(
          { success: false, error: 'Password administrator salah.' },
          { status: 401 }
        );
      }
    } else if (found.password && !verifyPassword(password, found.password)) {
      return NextResponse.json(
        { success: false, error: 'Password salah.' },
        { status: 401 }
      );
    }

    const { password: _pw, ...safeUser } = found;
    void _pw;
    return loginResponse(safeUser as LoginUser, true);

  } catch (_dbErr) {
    // MySQL unavailable → offline fallback mode
    console.warn('[/api/auth/login] MySQL offline, using local fallback');
  }

  // ─── OFFLINE FALLBACK ─────────────────────────────────────────────────────
  // Admin login: gunakan ADMIN_OFFLINE_PASSWORD dari env, bukan hardcoded password.
  if (clean === 'admin' || clean === 'admin@kangbaca.com') {
    const offlinePass = process.env.ADMIN_OFFLINE_PASSWORD;
    if (!offlinePass) {
      return NextResponse.json(
        { success: false, error: 'Database tidak aktif. Login admin offline belum dikonfigurasi.' },
        { status: 503 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { success: false, error: 'Akun ini adalah administrator. Harap masukkan password.' },
        { status: 401 }
      );
    }
    if (!verifyPassword(password, offlinePass)) {
      return NextResponse.json(
        { success: false, error: 'Password administrator salah.' },
        { status: 401 }
      );
    }
    return loginResponse(
      {
        id: 'admin-root',
        username: 'admin',
        email: 'admin@kangbaca.com',
        avatar_url: '',
        role: 'admin',
        status: 'active',
        created_at: '2026-01-01T00:00:00.000Z',
      },
      false
    );
  }

  // Regular users must register first; the client falls back to locally
  // registered accounts when MySQL is unavailable.
  return NextResponse.json(
    {
      success: false,
      error: 'Akun tidak ditemukan. Silakan daftar terlebih dahulu.',
      code: 'USER_NOT_FOUND',
      offline: true,
    },
    { status: 404 }
  );
}
