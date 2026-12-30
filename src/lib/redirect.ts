import { NextResponse, type NextRequest } from 'next/server';

export function resolveOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedHost) {
    return `${forwardedProto || 'https'}://${forwardedHost}`;
  }
  const host = request.headers.get('host');
  if (host) {
    return `${request.headers.get('x-forwarded-proto') || 'https'}://${host}`;
  }
  return new URL(request.url).origin;
}

/** ブラウザにも共有キャッシュにも残さないリダイレクト。 */
export function noStoreRedirect(destination: string | URL): NextResponse {
  const response = NextResponse.redirect(destination);
  response.headers.set('Cache-Control', 'no-store, private');
  return response;
}
