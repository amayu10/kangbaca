import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { adminGuard } from '@/lib/auth/session';

interface DbUser {
  id: string;
  username: string;
  email: string;
  avatar_url?: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  created_at?: string;
}

/**
 * GET /api/users          → ambil semua user (admin only)
 * POST /api/users         → tambah user/admin baru (admin only)
 *
 * Falls back gracefully when MySQL is unavailable.
 * StoreContext uses localStorage as the primary source of truth.
 */

export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  try {
    const { query } = await import('@/lib/db/mysql');
    const rows = await query<DbUser[]>(
      `SELECT id, username, email, avatar_url, role, status, created_at
       FROM users ORDER BY created_at DESC`
    );
    return NextResponse.json({ success: true, users: rows });
  } catch (_err) {
    console.warn('[GET /api/users] MySQL offline');
    return NextResponse.json({ success: true, users: [] });
  }
}

export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { username, email, password, role = 'user' } = await request.json() as {
    username: string;
    email: string;
    password?: string;
    role?: string;
  };

  if (!username?.trim() || !email?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Username dan email wajib diisi.' },
      { status: 400 }
    );
  }

  const safeRole = role === 'admin' ? 'admin' : 'user';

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
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [
        username.trim(),
        email.trim(),
        hashPassword(password || ''),
        '',
        safeRole,
      ]
    );

    const [created] = await query<DbUser[]>(
      `SELECT id, username, email, avatar_url, role, status, created_at
       FROM users WHERE LOWER(username) = ? LIMIT 1`,
      [username.trim().toLowerCase()]
    );

    return NextResponse.json({ success: true, user: created });
  } catch (_dbErr) {
    console.warn('[POST /api/users] MySQL offline, creating local user');
  }

  // Offline fallback: return locally-generated user
  return NextResponse.json({
    success: true,
    user: {
      id: `local-${Date.now()}`,
      username: username.trim(),
      email: email.trim(),
      avatar_url: '',
      role: safeRole,
      status: 'active',
      created_at: new Date().toISOString(),
    },
  });
}
