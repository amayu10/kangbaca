import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { isRateLimited, getClientIp } from '@/lib/utils/rateLimiter';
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

/** POST /api/auth/register — registrasi pembaca via Supabase dan buat sesi. */
export async function POST(request: NextRequest) {
  // Rate limit: maks 5 registrasi per IP per jam
  const ip = getClientIp(request);
  if (isRateLimited(`register:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { success: false, error: 'Terlalu banyak percobaan registrasi. Coba lagi dalam 1 jam.' },
      { status: 429 }
    );
  }

  const { username, email, password } = (await request.json()) as {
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

  const cleanUsername = username.trim();
  const cleanEmail = email.trim();

  if (isSupabaseAdminConfigured()) {
    try {
      // Cek apakah username atau email sudah terdaftar
      const { data: existing, error: checkErr } = await supabaseAdmin
        .from('users')
        .select('id')
        .or(`username.ilike.${cleanUsername},email.ilike.${cleanEmail}`)
        .limit(1);

      if (checkErr) {
        console.warn('[POST /api/auth/register] Supabase checkErr:', checkErr.message);
      } else if (existing && existing.length > 0) {
        return NextResponse.json(
          { success: false, error: 'Username atau email sudah digunakan.' },
          { status: 409 }
        );
      }

      // Simpan user baru ke Supabase
      const { data: created, error: insertErr } = await supabaseAdmin
        .from('users')
        .insert({
          username: cleanUsername,
          email: cleanEmail,
          password: hashPassword(password || ''),
          avatar_url: '',
          role: 'user',
          status: 'active',
        })
        .select('id, username, email, avatar_url, role, status, created_at')
        .single();

      if (!insertErr && created) {
        const response = NextResponse.json({ success: true, user: created, persisted: true });
        setSessionCookie(response, {
          id: created.id,
          username: created.username,
          role: created.role as 'user' | 'admin',
        });
        return response;
      }
    } catch (err) {
      console.warn('[POST /api/auth/register] Supabase offline/error:', err);
    }
  }

  // Fallback lokal jika database belum aktif
  const localUser: DbUser = {
    id: `local-${Date.now()}`,
    username: cleanUsername,
    email: cleanEmail,
    avatar_url: '',
    role: 'user',
    status: 'active',
    created_at: new Date().toISOString(),
  };

  const response = NextResponse.json({ success: true, user: localUser, persisted: false });
  setSessionCookie(response, { id: localUser.id, username: localUser.username, role: localUser.role });
  return response;
}
