import { NextRequest, NextResponse } from 'next/server';
import { adminGuard, getSessionUser } from '@/lib/auth/session';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/admin';

interface Context {
  params: Promise<{ id: string }>;
}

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
 * PATCH /api/users/[id]  → update role via Supabase (admin)
 * DELETE /api/users/[id] → hapus user via Supabase (admin)
 */

export async function PATCH(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;
  const { role } = (await request.json()) as { role: 'user' | 'admin' };

  if (!['user', 'admin'].includes(role)) {
    return NextResponse.json({ success: false, error: 'Role tidak valid.' }, { status: 400 });
  }

  if (isSupabaseAdminConfigured()) {
    try {
      const { data: updated, error } = await supabaseAdmin
        .from('users')
        .update({ role })
        .eq('id', id)
        .select('id, username, email, avatar_url, role, status, created_at')
        .single();

      if (!error && updated) {
        return NextResponse.json({ success: true, user: updated as DbUser });
      }
    } catch (_err) {
      // Abaikan jika offline fallback
    }
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (getSessionUser(request)?.id === id) {
    return NextResponse.json(
      { success: false, error: 'Tidak dapat menghapus akun yang sedang digunakan.' },
      { status: 400 }
    );
  }

  if (isSupabaseAdminConfigured()) {
    try {
      await supabaseAdmin.from('users').delete().eq('id', id);
    } catch (_err) {
      // Abaikan jika offline
    }
  }

  return NextResponse.json({ success: true });
}
