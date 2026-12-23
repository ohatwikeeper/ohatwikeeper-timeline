'use client';

import useSWRInfinite from 'swr/infinite';
import { useParams } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PostList } from '@/components/PostList';
import { EmptyState } from '@/components/States';
import { Stats } from '@/components/Stats';
import { Avatar } from '@/components/Avatar';
import { fetcher } from '@/lib/fetcher';

export default function UserTimelinePage() {
  const params = useParams();
  const uuid = params?.uuid as string;

  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && (previousPageData.error || !previousPageData.records?.length)) return null;
    return `/api/user-timeline?uuid=${uuid}&offset=${pageIndex * 15}`;
  };

  const feed = useSWRInfinite(getKey, fetcher);
  const { data, error } = feed;
  const profile = data?.[0]?.profile;

  if (data?.[0]?.error === 'User not found') {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="text-xl font-bold">ユーザーが見つかりません</h1>
          <p className="mt-2 text-sm text-secondary">存在しないか、非公開に設定されています。</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto max-w-3xl px-4 pt-5">
        {profile ? (
          <>
            <div className="flex items-center gap-3 pb-4">
              <Avatar src={profile.avatar_url} name={profile.name} className="size-14 text-xl" />
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-bold leading-7 tracking-tight">{profile.name}</h1>
                {profile.x_username && <p className="truncate text-sm leading-5 text-tertiary">@{profile.x_username}</p>}
              </div>
              <a
                href={`https://ohatwikeeper.com/${uuid}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="おはツイKeeperのプロフィールを見る"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-border-strong px-3 text-sm leading-5 transition-colors hover:bg-muted active:bg-border"
              >
                プロフィール
                <ExternalLink className="size-4" aria-hidden />
              </a>
            </div>
            {profile.stats && (
              <Stats
                items={[
                  { label: '投稿', value: profile.stats.total_tweets || 0 },
                  { label: 'いいね', value: profile.stats.total_likes || 0 },
                  { label: 'リポスト', value: profile.stats.total_reposts || 0 },
                ]}
              />
            )}
          </>
        ) : (
          !error && (
            <div className="flex animate-pulse items-center gap-3 border-b border-border pb-4">
              <div className="size-14 rounded-full bg-muted" />
              <div className="space-y-2">
                <div className="h-5 w-32 rounded bg-muted" />
                <div className="h-4 w-24 rounded bg-muted" />
              </div>
            </div>
          )
        )}

        <PostList
          feed={feed}
          hideProfileLink
          empty={<EmptyState title="投稿がありません">このユーザーの「おはツイ」はまだ登録されていないようです。</EmptyState>}
        />
      </main>

      <Footer />
    </div>
  );
}
