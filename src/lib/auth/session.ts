import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export interface SessionUser {
  id: string;
  username: string;
  role: 'user' | 'admin';
}

const COOKIE_NAME = 'kangbaca_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function secret(): string {
  return process.env.AUTH_SECRET || 'kangbaca-dev-secret-change-me';
}

function sign(body: string): string {
  return crypto.createHmac('sha256', secret()).update(body).digest('base64url');
}

export function createSessionToken(user: SessionUser): string {
  const payload = {
    ...user,
    iat: Date.now(),
    exp: Date.now() + MAX_AGE_SECONDS * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;

  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionUser & { exp?: number };
    if (!payload?.id || !payload?.role || !payload.exp || payload.exp < Date.now()) return null;
    return { id: payload.id, username: payload.username, role: payload.role };
  } catch {
    return null;
  }
}

export function setSessionCookie(response: NextResponse, user: SessionUser): void {
  response.cookies.set(COOKIE_NAME, createSessionToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export function getSessionUser(request: NextRequest): SessionUser | null {
  return verifySessionToken(request.cookies.get(COOKIE_NAME)?.value);
}

/** Returns a 401 response when the request is not from a signed-in admin. */
export function adminGuard(request: NextRequest): NextResponse | null {
  const session = getSessionUser(request);
  if (session?.role === 'admin') return null;
  return NextResponse.json(
    { success: false, error: 'Akses ditolak. Silakan login sebagai administrator.' },
    { status: 401 }
  );
}
