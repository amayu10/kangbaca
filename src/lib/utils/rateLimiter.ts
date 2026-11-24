/**
 * Simple in-memory rate limiter untuk API routes.
 * Gunakan Redis di production untuk multi-instance deployment.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Key = IP address, Value = attempt count
const store = new Map<string, RateLimitEntry>();

// Bersihkan entry lama setiap 10 menit
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) store.delete(key);
  }
}, 10 * 60 * 1000);

/**
 * Cek apakah IP sudah melewati batas request.
 * @param key     Identifier unik (misalnya IP address)
 * @param max     Maksimum request dalam window
 * @param windowMs Window waktu dalam ms
 * @returns `true` jika melewati batas (rate limited), `false` jika masih oke
 */
export function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (entry.count >= max) return true;

  entry.count++;
  return false;
}

/**
 * Ambil IP address dari Next.js request.
 * Mendukung X-Forwarded-For header (dari proxy/load balancer).
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}
