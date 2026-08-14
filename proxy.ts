import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE = 'msz_admin_session';

function decodeBase64Url(input: string): string | null {
  try {
    const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
    const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`;
    return atob(padded);
  } catch {
    return null;
  }
}

function hasUnexpiredSessionToken(token?: string): boolean {
  if (!token) {
    return false;
  }

  const payloadEncoded = token.split('.')[0];
  if (!payloadEncoded) {
    return false;
  }

  const payloadRaw = decodeBase64Url(payloadEncoded);
  if (!payloadRaw) {
    return false;
  }

  try {
    const payload = JSON.parse(payloadRaw) as { exp?: number };
    return typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === '/admin/login';
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const hasSession = hasUnexpiredSessionToken(token);

  if (isLoginPage && hasSession) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  if (!isLoginPage && !hasSession) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
