import { NextRequest } from 'next/server';
import { clearRetry, isRetrying, issueState, safePath } from '@/lib/login-state';
import { noStoreRedirect, resolveOrigin } from '@/lib/redirect';

export const dynamic = 'force-dynamic';

const LOGIN_URL = 'https://ohatwikeeper.com/login';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const retry = searchParams.has('retry');

  // 直前に渡した印が無ければ、Cookie が保存されていない。このまま進めても同じ結果になるので止める
  if (retry && !isRetrying(request)) {
    return noStoreRedirect(`${resolveOrigin(request)}/login-help?reason=cookie`);
  }

  const response = noStoreRedirect(LOGIN_URL);
  const state = issueState(request, response, safePath(searchParams.get('redirect')));
  response.headers.set('Location', `${LOGIN_URL}?r=timeline&state=${state}`);
  if (!retry) clearRetry(response);
  return response;
}
