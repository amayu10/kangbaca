import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken } from '@/lib/auth/session';

/** GET /api/auth/session — cek sesi admin yang aktif. */
export async function GET(request: NextRequest) {
  const user = verifySessionToken(request.cookies.get('kangbaca_session')?.value);
  return NextResponse.json({ success: true, user });
}
