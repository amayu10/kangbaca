import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { adminGuard } from '@/lib/auth/session';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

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
 * GET /api/users  → ambil semua user via Supabase (admin only)
 * POST /api/users → tambah user/admin baru via Supabase (admin only)
 */

export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ success: true, users: [] });
  }

  try {
    const { data: rows, error } = await supabaseAdmin
      .from('users')
      .select('id, username, email, avatar_url, role, status, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[GET /api/users] Supabase error:', error.message);
      return NextResponse.json({ success: true, users: [] });
    }

    return NextResponse.json({ success: true, users: rows || [] });
  } catch (_err) {
    console.warn('[GET /api/users] Supabase offline');
    return NextResponse.json({ success: true, users: [] });
  }
}

export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { username, email, password, role = 'user' } = (await request.json()) as {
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

  const safeRole: 'user' | 'admin' = role === 'admin' ? 'admin' : 'user';
  const cleanUsername = username.trim();
  const cleanEmail = email.trim();

  if (isSupabaseAdminConfigured()) {
    try {
      const { data: existing } = await supabaseAdmin
        .from('users')
        .select('id')
        .or(`username.ilike.${cleanUsername},email.ilike.${cleanEmail}`)
        .limit(1);

      if (existing && existing.length > 0) {
        return NextResponse.json(
          { success: false, error: 'Username atau email sudah digunakan.' },
          { status: 409 }
        );
      }

      const { data: created, error } = await supabaseAdmin
        .from('users')
        .insert({
          username: cleanUsername,
          email: cleanEmail,
          password: hashPassword(password || ''),
          avatar_url: '',
          role: safeRole,
          status: 'active',
        })
        .select('id, username, email, avatar_url, role, status, created_at')
        .single();

      if (!error && created) {
        return NextResponse.json({ success: true, user: created });
      }
    } catch (_dbErr) {
      console.warn('[POST /api/users] Supabase offline, creating local user');
    }
  }

  // Offline fallback: return locally-generated user
  const localUser: DbUser = {
    id: `local-${Date.now()}`,
    username: cleanUsername,
    email: cleanEmail,
    avatar_url: '',
    role: safeRole,
    status: 'active',
    created_at: new Date().toISOString(),
  };

  return NextResponse.json({
    success: true,
    user: localUser,
  });
}
