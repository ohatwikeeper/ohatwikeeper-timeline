/** 公開 API の応答: 共有キャッシュに5分だけ残し、ブラウザには毎回確かめさせる。 */
export const PUBLIC_API_CACHE = { 'Cache-Control': 'public, max-age=0, s-maxage=300' };
