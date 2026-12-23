'use client';

import { useEffect, useRef } from 'react';
import type { SWRInfiniteResponse } from 'swr/infinite';
import { PostCard, type PostRecord } from '@/components/PostCard';
import { ErrorState, PostSkeleton } from '@/components/States';

type Page = { records: PostRecord[] };
const PAGE_SIZE = 15;

type PostListProps = {
  feed: SWRInfiniteResponse<Page>;
  empty: React.ReactNode;
  hideProfileLink?: boolean;
};

/** 投稿の一覧。末尾が見えたら次のページを読み込む。 */
export function PostList({ feed, empty, hideProfileLink }: PostListProps) {
  const { data, size, setSize, error, isLoading, isValidating, mutate } = feed;
  const records = data?.flatMap((p) => p.records ?? []) ?? [];
  const loading = !error && (isLoading || (size > 0 && !!data && data[size - 1] === undefined));
  const reachedEnd = !!data && (data[data.length - 1]?.records?.length ?? 0) < PAGE_SIZE;

  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && data && !loading && !error && !reachedEnd) setSize(size + 1);
      },
      { threshold: 1.0 },
    );
    if (endRef.current) observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [size, setSize, data, loading, error, reachedEnd]);

  return (
    <div>
      {records.length > 0 && (
        <div className="divide-y divide-border border-b border-border">
          {records.map((record) => (
            <PostCard key={record.id} record={record} hideProfileLink={hideProfileLink} />
          ))}
        </div>
      )}
      {loading && <PostSkeleton rows={records.length ? 1 : 4} />}
      {error && <ErrorState onRetry={() => mutate()} busy={isValidating} />}
      {!loading && !error && data && records.length === 0 && empty}
      <div ref={endRef} className="h-4" />
    </div>
  );
}
