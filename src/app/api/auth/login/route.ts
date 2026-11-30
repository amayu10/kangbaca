import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie, SessionUser } from '@/lib/auth/session';
import { isRateLimited, getClientIp } from '@/lib/utils/rateLimiter';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface LoginUser {
  id: string;
  username: string;
  email: string;
  avatar_url?: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  created_at?: string;
}

function loginResponse(user: LoginUser, persisted: boolean) {
  const sessionUser: SessionUser = {
    id: user.id,
    username: user.username,
    role: user.role,
  };
  const response = NextResponse.json({ success: true, user, persisted });
  setSessionCookie(response, sessionUser);
  return response;
}

/**
 * POST /api/auth/login
 * Autentikasi user & admin via Supabase API (PostgreSQL).
 * Dilengkapi offline fallback jika database belum dikonfigurasi.
 */
export async function POST(request: NextRequest) {
  // Rate limiting: 10 percobaan per IP per 15 menit
  const ip = getClientIp(request);
  if (isRateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { success: false, error: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.' },
      { status: 429 }
    );
  }

  const { identifier, password } = (await request.json()) as {
    identifier?: string;
    password?: string;
  };

  if (!identifier?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Silakan masukkan username atau email.' },
      { status: 400 }
    );
  }

  const clean = identifier.trim().toLowerCase();

  // Coba autentikasi via Supabase jika sudah dikonfigurasi
  if (isSupabaseAdminConfigured()) {
    try {
      const { data: rows, error: dbErr } = await supabaseAdmin
        .from('users')
        .select('id, username, email, avatar_url, role, status, password, created_at')
        .or(`username.ilike.${clean},email.ilike.${clean}`)
        .limit(1);

      if (dbErr) {
        console.error('[/api/auth/login] Supabase query error:', JSON.stringify(dbErr));
        return NextResponse.json(
          { success: false, error: `Database error: ${dbErr.message}`, code: dbErr.code },
          { status: 503 }
        );
      } else if (rows && rows.length > 0) {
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
      } else {
        return NextResponse.json(
          {
            success: false,
            error: 'Akun tidak ditemukan. Silakan daftar terlebih dahulu.',
            code: 'USER_NOT_FOUND',
          },
          { status: 404 }
        );
      }
    } catch (err) {
      console.warn('[/api/auth/login] Supabase connection error:', err);
    }
  }

  // ─── OFFLINE FALLBACK MODE ────────────────────────────────────────────────
  if (clean === 'admin' || clean === 'admin@kangbaca.com') {
    const offlinePass = process.env.ADMIN_OFFLINE_PASSWORD;
    if (!offlinePass) {
      return NextResponse.json(
        { success: false, error: 'Database belum aktif dan password offline belum dikonfigurasi.' },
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
