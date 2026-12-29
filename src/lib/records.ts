import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

const IMG_CACHE_DIR = process.env.IMG_CACHE_DIR ?? path.join(process.cwd(), '.cache', 'img');
const IMG_CDN_BASE = 'https://img.ohatwikeeper.com/';
const CACHEABLE_HOSTS = ['pbs.twimg.com', 'abs.twimg.com'];

function isCacheable(url: string | null): boolean {
  if (!url) return false;
  try { return CACHEABLE_HOSTS.includes(new URL(url).hostname); } catch { return false; }
}

function registerUrl(key: string, url: string): void {
  try {
    const urlFile = path.join(IMG_CACHE_DIR, key + '.url');
    const dir = path.dirname(urlFile);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const current = fs.existsSync(urlFile) ? fs.readFileSync(urlFile, 'utf8').trim() : null;
    if (current !== url) fs.writeFileSync(urlFile, url);
  } catch { /* キャッシュ登録失敗は無視 */ }
}

export function toTweetImgUrl(url: string | null): string | null {
  if (!url || !isCacheable(url)) return url;
  const hash = createHash('md5').update(url).digest('hex');
  registerUrl(hash, url);
  return IMG_CDN_BASE + hash;
}

export function toAvatarUrl(userId: number, url: string | null): string | null {
  if (!url || !isCacheable(url)) return url;
  const key = 'av/' + userId;
  registerUrl(key, url);
  return IMG_CDN_BASE + key;
}

type Author = { name?: string; screen_name?: string; avatar_url?: string | null };

/** 壊れた JSON やオブジェクト以外の値は、空の投稿者として扱う。 */
export function parseAuthor(json: string | null): Author {
  let value: unknown;
  try { value = JSON.parse(json || '{}'); } catch { return {}; }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const author = value as Author;
  if (typeof author.avatar_url !== 'string') author.avatar_url = null;
  return author;
}

/** 公開 API の応答に整える。内部の user_id は返さない。 */
export function formatRecord<T extends { author: string | null; date: Date | null; user_id: number; image_url: string | null; users?: { x_icon?: string | null } | null }>(record: T) {
  const { user_id: userId, ...rest } = record;
  const author = parseAuthor(record.author);
  const actualTime = new Date(record.date ? record.date.getTime() - 9 * 60 * 60 * 1000 : new Date());

  const rawAvatar = record.users?.x_icon
    || author.avatar_url?.replace('_normal', '_200x200')
    || null;
  author.avatar_url = toAvatarUrl(userId, rawAvatar);

  return {
    ...rest,
    image_url: toTweetImgUrl(record.image_url),
    author,
    relative_time: formatDistanceToNow(actualTime, { addSuffix: true, locale: ja }),
  };
}
