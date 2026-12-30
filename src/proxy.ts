import { NextRequest, NextResponse } from 'next/server';
import { noStoreRedirect } from '@/lib/redirect';

export function proxy(request: NextRequest) {
  const { searchParams, pathname } = request.nextUrl;
  const authToken = searchParams.get('auth_token');

  if (authToken && pathname !== '/api/auth/sso') {
    const ssoUrl = new URL('/api/auth/sso', request.url);
    ssoUrl.searchParams.set('auth_token', authToken);
    const state = searchParams.get('state');
    if (state) ssoUrl.searchParams.set('state', state);
    ssoUrl.searchParams.set('redirect', pathname);
    return noStoreRedirect(ssoUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
