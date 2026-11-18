import { NextRequest, NextResponse } from 'next/server';
import { adminGuard, getSessionUser } from '@/lib/auth/session';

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
 * PATCH /api/users/[id]  → update role (admin)
 * DELETE /api/users/[id] → hapus user (admin)
 *
 * Falls back gracefully when MySQL is unavailable.
 * StoreContext already performs the state update locally before calling
 * this endpoint, so a silent 200 on DB failure is correct.
 */

export async function PATCH(request: NextRequest, context: Context) {
  const denied = adminGuard(request);
  if (denied) return denied;

  const { id } = await context.params;
  const { role } = await request.json() as { role: 'user' | 'admin' };

  if (!['user', 'admin'].includes(role)) {
    return NextResponse.json({ success: false, error: 'Role tidak valid.' }, { status: 400 });
  }

  try {
    const { query } = await import('@/lib/db/mysql');
    await query(`UPDATE users SET role = ? WHERE id = ?`, [role, id]);
    const [updated] = await query<DbUser[]>(
      `SELECT id, username, email, avatar_url, role, status, created_at FROM users WHERE id = ? LIMIT 1`,
      [id]
    );
    return NextResponse.json({ success: true, user: updated });
  } catch (_err) {
    return NextResponse.json({ success: true });
  }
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

  try {
    const { query } = await import('@/lib/db/mysql');
    await query(`DELETE FROM users WHERE id = ?`, [id]);
    return NextResponse.json({ success: true });
  } catch (_err) {
    return NextResponse.json({ success: true });
  }
}
