import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { isRateLimited, getClientIp } from '@/lib/utils/rateLimiter';

interface DbUser {
  id: string;
  username: string;
  email: string;
  avatar_url?: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  created_at?: string;
}

/** POST /api/auth/register — registrasi pembaca dan langsung membuat sesi. */
export async function POST(request: NextRequest) {
  // Rate limit: maks 5 registrasi per IP per jam
  const ip = getClientIp(request);
  if (isRateLimited(`register:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { success: false, error: 'Terlalu banyak percobaan registrasi. Coba lagi dalam 1 jam.' },
      { status: 429 }
    );
  }

  const { username, email, password } = await request.json() as {
    username?: string;
    email?: string;
    password?: string;
  };

  if (!username?.trim() || !email?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Username dan email wajib diisi.' },
      { status: 400 }
    );
  }

  try {
    const { query } = await import('@/lib/db/mysql');

    const existing = await query<{ id: string }[]>(
      `SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1`,
      [username.trim().toLowerCase(), email.trim().toLowerCase()]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Username atau email sudah digunakan.' },
        { status: 409 }
      );
    }

    await query(
      `INSERT INTO users (username, email, password, avatar_url, role, status)
       VALUES (?, ?, ?, ?, 'user', 'active')`,
      [
        username.trim(),
        email.trim(),
        hashPassword(password || ''),
        '',
      ]
    );

    const [created] = await query<DbUser[]>(
      `SELECT id, username, email, avatar_url, role, status, created_at
       FROM users WHERE LOWER(username) = ? LIMIT 1`,
      [username.trim().toLowerCase()]
    );

    const response = NextResponse.json({ success: true, user: created, persisted: true });
    setSessionCookie(response, { id: created.id, username: created.username, role: created.role });
    return response;
  } catch (_dbErr) {
    console.warn('[POST /api/auth/register] MySQL offline, membuat akun lokal');
  }

  const localUser: DbUser = {
    id: `local-${Date.now()}`,
    username: username.trim(),
    email: email.trim(),
    avatar_url: '',
    role: 'user',
    status: 'active',
    created_at: new Date().toISOString(),
  };

  const response = NextResponse.json({ success: true, user: localUser, persisted: false });
  setSessionCookie(response, { id: localUser.id, username: localUser.username, role: localUser.role });
  return response;
}
