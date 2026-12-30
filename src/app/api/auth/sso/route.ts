import { NextRequest, NextResponse } from 'next/server';
import { clearRetry, clearState, isRetrying, markRetry, matchState, safePath } from '@/lib/login-state';
import { prisma } from '@/lib/prisma';
import { noStoreRedirect, resolveOrigin } from '@/lib/redirect';
import { createSessionToken, getSession, setSessionCookie } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** トークンを使い切り、持ち主のログインを作る。使えないトークンなら null。 */
async function redeemToken(token: string): Promise<string | null> {
  const tokenRow = await prisma.cross_domain_tokens.findFirst({
    where: { token, expires_at: { gt: new Date() } },
  });
  if (!tokenRow) return null;

  // 使い捨てトークン: 自分の要求で削除できたときだけ、使用権を得たとみなす
  const { count } = await prisma.cross_domain_tokens.deleteMany({ where: { id: tokenRow.id } });
  if (count !== 1) return null;

  const user = await prisma.users.findUnique({
    where: { id: tokenRow.user_id },
    select: { id: true, public_uuid: true, x_username: true, x_icon: true },
  });
  if (!user) return null;

  return createSessionToken({
    userId: user.id,
    xUsername: user.x_username,
    publicUuid: user.public_uuid,
    avatarUrl: user.x_icon ? user.x_icon.replace('_normal', '_200x200') : null,
  });
}

/** 1回だけ最初からやり直す。続けて失敗したら、ログイン済みなら元の画面へ、そうでなければ案内へ進めて止まる。 */
async function retryLogin(request: NextRequest, path: string): Promise<NextResponse> {
  const origin = resolveOrigin(request);
  if (isRetrying(request)) {
    const response = noStoreRedirect(origin + ((await getSession()) ? path : '/login-help'));
    clearRetry(response);
    return response;
  }
  const response = noStoreRedirect(`${origin}/api/auth/start?retry=1&redirect=${encodeURIComponent(path)}`);
  markRetry(response);
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = resolveOrigin(request);
  const path = safePath(searchParams.get('redirect'));
  const token = searchParams.get('auth_token');

  if (!token) {
    return noStoreRedirect(origin + path);
  }

  const pending = matchState(request, searchParams.get('state'));
  if (!pending) {
    return retryLogin(request, path);
  }

  let response: NextResponse;
  try {
    const sessionToken = await redeemToken(token);
    if (sessionToken) {
      response = noStoreRedirect(origin + pending.path);
      setSessionCookie(response, sessionToken);
      clearRetry(response);
    } else {
      response = await retryLogin(request, pending.path);
    }
  } catch (error) {
    // 例外の本文には問い合わせの値が入りうるので、種類だけを残す
    const { name, code } = error as { name?: string; code?: string };
    console.error('SSO Error:', name, code ?? '');
    response = noStoreRedirect(`${origin}/login-help`);
  }
  clearState(response, pending);
  return response;
}
