'use client';

import { useState } from 'react';
import { Heart, Repeat, ExternalLink } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { cn } from '@/lib/utils';

function addUtm(url: string): string {
  if (!url || url.includes('utm_source=')) return url;
  return url + (url.includes('?') ? '&' : '?') + 'utm_source=ohatwikeeper.com';
}

export type PostRecord = {
  id: number;
  url: string;
  text: string | null;
  likes: number | null;
  reposts: number | null;
  image_url: string | null;
  relative_time: string;
  author: { name?: string; screen_name?: string; avatar_url?: string | null } | null;
  users?: { public_uuid?: string | null } | null;
};

type PostCardProps = {
  record: PostRecord;
  hideProfileLink?: boolean;
};

const actionClass =
  'inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg px-2 text-xs leading-4 tabular-nums text-tertiary transition-colors hover:bg-muted active:bg-border';

export function PostCard({ record, hideProfileLink = false }: PostCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const publicUuid = record.users?.public_uuid ?? undefined;
  const name = record.author?.name;
  const screenName = record.author?.screen_name;
  const profileUrl = !hideProfileLink && publicUuid ? `https://ohatwikeeper.com/${publicUuid}` : undefined;
  const xUrl = screenName ? addUtm(`https://x.com/${screenName}`) : undefined;
  const tweetId = record.url.split('/').pop();
  const likes = Number(record.likes).toLocaleString();
  const reposts = Number(record.reposts).toLocaleString();

  const avatar = <Avatar src={record.author?.avatar_url} name={name} className="size-10 text-sm" />;

  return (
    <article className="flex gap-3 py-4">
      {profileUrl ? (
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="h-10 transition-opacity hover:opacity-80">
          {avatar}
        </a>
      ) : (
        avatar
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          {profileUrl ? (
            <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="truncate text-[15px] font-bold leading-6 hover:underline">{name}</a>
          ) : (
            <span className="truncate text-[15px] font-bold leading-6">{name}</span>
          )}
          {xUrl ? (
            <a href={xUrl} target="_blank" rel="noopener noreferrer" className="min-w-0 shrink-[2] truncate text-xs leading-4 text-tertiary transition-colors hover:text-primary">@{screenName}</a>
          ) : (
            <span className="min-w-0 shrink-[2] truncate text-xs leading-4 text-tertiary">@{screenName}</span>
          )}
          <span className="ml-auto shrink-0 whitespace-nowrap text-xs leading-4 text-tertiary">{record.relative_time}</span>
        </div>
        <p className="mt-1 whitespace-pre-wrap text-[15px] leading-6 [overflow-wrap:anywhere]">{record.text}</p>

        {record.image_url && !imageFailed && (
          <div className="mt-2 overflow-hidden rounded-[10px] border border-border bg-muted">
            <img
              src={record.image_url}
              alt=""
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-auto max-h-[440px] w-full object-contain"
            />
          </div>
        )}
        {record.image_url && imageFailed && (
          <p className="mt-2 rounded-[10px] border border-dashed border-border-strong px-3 py-4 text-center text-xs text-tertiary">
            画像を読み込めませんでした
          </p>
        )}

        <div className="-mb-1 -ml-2 mt-1.5 flex items-center gap-1">
          <a
            href={addUtm(`https://x.com/intent/like?tweet_id=${tweetId}`)}
            target="_blank" rel="noopener"
            aria-label={`いいね ${likes}件（Xでいいねする）`}
            className={cn(actionClass, 'hover:text-rose-500')}
          >
            <Heart className="size-4" aria-hidden />
            {likes}
          </a>
          <a
            href={addUtm(`https://x.com/intent/retweet?tweet_id=${tweetId}`)}
            target="_blank" rel="noopener"
            aria-label={`リポスト ${reposts}件（Xでリポストする）`}
            className={cn(actionClass, 'hover:text-emerald-600')}
          >
            <Repeat className="size-4" aria-hidden />
            {reposts}
          </a>
          <a
            href={addUtm(record.url)}
            target="_blank" rel="noopener"
            aria-label="Xで投稿を開く"
            className={cn(actionClass, 'ml-auto hover:text-primary')}
          >
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  );
}
