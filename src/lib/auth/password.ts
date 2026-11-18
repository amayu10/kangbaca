import crypto from 'crypto';

const KEY_LENGTH = 64;

/** Hash password with scrypt. Format: scrypt$<salt>$<hash> */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

/**
 * Verify a password against a stored value.
 * Supports legacy plain-text rows so an existing local database keeps working;
 * such rows should be re-hashed on the next password change.
 */
export function verifyPassword(password: string | undefined, stored: string | null | undefined): boolean {
  if (!stored) return !password;
  if (!stored.startsWith('scrypt$')) return password === stored;

  const [, salt, expected] = stored.split('$');
  if (!salt || !expected) return false;

  const actual = crypto.scryptSync(password || '', salt, KEY_LENGTH);
  const expectedBuffer = Buffer.from(expected, 'hex');
  return actual.length === expectedBuffer.length && crypto.timingSafeEqual(actual, expectedBuffer);
}
