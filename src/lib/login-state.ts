import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

/**
 * ログインを始めたブラウザに戻ってきたことを確かめるための値。
 * 開始ごとに別の Cookie に入れるので、複数のタブで同時に始めても上書きし合わない。
 * state は「Cookie を選ぶ番号(8文字) + 照合する値」で、本体が受け付ける英数字と - _ だけを使う。
 */
const STATE_COOKIE = '__Host-timeline_login_';
const RETRY_COOKIE = '__Host-timeline_retry';

const STATE_MAX_AGE_SECONDS = 30 * 60; // 本体が state を覚えている時間と同じ
const RETRY_MAX_AGE_SECONDS = 10 * 60;
const MAX_PENDING = 5;
const ID_LENGTH = 8;
const MAX_PATH_LENGTH = 200;

type Pending = { name: string; secret: string; issuedAt: number; path: string };

// 消すときも Secure と Path が要る(__Host- の決まり)ので、cookies.delete は使わない
function setCookie(response: NextResponse, name: string, value: string, maxAge: number): void {
  response.cookies.set(name, value, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge });
}

function readPending(name: string, value: string): Pending | null {
  const [secret, issuedAt, ...path] = value.split('.');
  const pending = { name, secret, issuedAt: Number(issuedAt), path: safePath(path.join('.')) };
  const age = Date.now() - pending.issuedAt;
  return secret && age >= 0 && age <= STATE_MAX_AGE_SECONDS * 1000 ? pending : null;
}

function sameText(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** このサイトの画面のパスだけを通す。それ以外はトップにする。 */
export function safePath(value: string | null): string {
  if (!value || value.length > MAX_PATH_LENGTH || !/^\/(?![/\\])/.test(value)) return '/';
  try {
    const { origin, pathname } = new URL(value, 'http://localhost');
    return origin === 'http://localhost' && !/^\/(\/|api(\/|$))/.test(pathname) ? pathname : '/';
  } catch {
    return '/';
  }
}

/** 新しい state を Cookie に入れて返す。始めたままの古いものは、新しい順に残して消す。 */
export function issueState(request: NextRequest, response: NextResponse, path: string): string {
  const pending = request.cookies
    .getAll()
    .filter(({ name }) => name.startsWith(STATE_COOKIE))
    .map(({ name, value }) => ({ name, issuedAt: readPending(name, value)?.issuedAt ?? 0 }))
    .sort((a, b) => b.issuedAt - a.issuedAt);
  for (const { name } of pending.slice(MAX_PENDING - 1)) setCookie(response, name, '', 0);

  const id = randomBytes(ID_LENGTH / 2).toString('hex');
  const secret = randomBytes(32).toString('base64url');
  setCookie(response, STATE_COOKIE + id, `${secret}.${Date.now()}.${path}`, STATE_MAX_AGE_SECONDS);
  return id + secret;
}

/** 戻ってきた state が、このブラウザの Cookie と一致したときだけ、その内容を返す。 */
export function matchState(request: NextRequest, state: string | null): Pending | null {
  if (!state) return null;
  const name = STATE_COOKIE + state.slice(0, ID_LENGTH);
  const value = request.cookies.get(name)?.value;
  const pending = value ? readPending(name, value) : null;
  return pending && sameText(pending.secret, state.slice(ID_LENGTH)) ? pending : null;
}

export function clearState(response: NextResponse, pending: Pending): void {
  setCookie(response, pending.name, '', 0);
}

/** やり直しの途中かどうかの印。1回だけやり直して止まるために使う。 */
export const isRetrying = (request: NextRequest): boolean => request.cookies.has(RETRY_COOKIE);
export const markRetry = (response: NextResponse): void => setCookie(response, RETRY_COOKIE, '1', RETRY_MAX_AGE_SECONDS);
export const clearRetry = (response: NextResponse): void => setCookie(response, RETRY_COOKIE, '', 0);
