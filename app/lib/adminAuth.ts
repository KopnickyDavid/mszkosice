import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const ADMIN_SESSION_COOKIE = 'msz_admin_session';

interface SessionPayload {
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error('Missing SESSION_SECRET environment variable.');
  }

  return secret;
}

function toBase64Url(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function sign(payloadEncoded: string): string {
  return createHmac('sha256', getSessionSecret()).update(payloadEncoded).digest('base64url');
}

export function createSessionToken(email: string): string {
  const payload: SessionPayload = {
    email,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };

  const payloadEncoded = toBase64Url(JSON.stringify(payload));
  const signature = sign(payloadEncoded);

  return `${payloadEncoded}.${signature}`;
}

function parseSessionToken(token: string): SessionPayload | null {
  const [payloadEncoded, signature] = token.split('.');

  if (!payloadEncoded || !signature) {
    return null;
  }

  const expected = sign(payloadEncoded);

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== providedBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBuffer, providedBuffer)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadEncoded, 'base64url').toString('utf8')) as SessionPayload;

    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function setAdminSession(email: string): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken(email);

  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  return parseSessionToken(token);
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getAdminSession();

  if (!session) {
    redirect('/admin/login');
  }

  return session;
}

function safeCompare(a: string, b: string): boolean {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) {
    return false;
  }

  return timingSafeEqual(aBuffer, bBuffer);
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function verifyHashedPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.trim().split(':');

  if (parts.length !== 3 || parts[0] !== 'sha256') {
    return false;
  }

  const [, salt, expectedDigest] = parts;
  if (!salt || !expectedDigest) {
    return false;
  }

  const normalizedExpectedDigest = expectedDigest.toLowerCase();
  const hmacDigest = createHmac('sha256', salt).update(password).digest('hex');
  const saltedDigest = createHash('sha256').update(`${salt}:${password}`).digest('hex');

  return safeCompare(hmacDigest, normalizedExpectedDigest) || safeCompare(saltedDigest, normalizedExpectedDigest);
}

export function validateAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail) {
    throw new Error('Missing ADMIN_EMAIL environment variable.');
  }

  const emailMatches = safeCompare(normalizeEmail(email), normalizeEmail(expectedEmail));

  if (expectedPasswordHash && verifyHashedPassword(password, expectedPasswordHash)) {
    return emailMatches;
  }

  if (!expectedPassword) {
    throw new Error('Missing ADMIN_PASSWORD_HASH (preferred) or ADMIN_PASSWORD environment variable.');
  }

  return emailMatches && safeCompare(password, expectedPassword);
}
