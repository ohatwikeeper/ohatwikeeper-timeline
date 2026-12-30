'use client';

import useSWR from 'swr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sun, Moon, Home, HelpCircle, LayoutDashboard, Calendar,
  Activity, LogOut, User, MoreHorizontal, Rss,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toggleTheme } from '@/hooks/use-theme';
import { fetcher } from '@/lib/fetcher';
import { LOGIN_PATH } from '@/lib/links';
import { Avatar } from '@/components/Avatar';
import { Menu, menuItemClass } from '@/components/Menu';

type HeaderProps = {
  onShowInfo?: () => void;
};

type SessionUser = {
  userId: number;
  xUsername: string | null;
  publicUuid: string;
  avatarUrl: string | null;
};

const iconButton =
  'inline-flex h-9 w-8 items-center justify-center rounded-lg min-[360px]:w-9 text-secondary transition-colors hover:bg-muted hover:text-foreground active:bg-border';

export function Header({ onShowInfo }: HeaderProps) {
  const { data, mutate } = useSWR<{ user: SessionUser | null }>('/api/auth/session', fetcher);
  const user = data?.user ?? null;
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    mutate({ user: null });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-1 px-3 sm:gap-2 sm:px-4">
        <Link href="/" className="whitespace-nowrap text-[13px] min-[360px]:text-[15px] font-extrabold leading-5 tracking-tight hover:text-primary transition-colors">
          おはツイTimeline
        </Link>

        <nav className="flex items-center gap-0.5" aria-label="メイン">
          <Link
            href="/calender"
            aria-label="投稿カレンダー"
            aria-current={pathname === '/calender' ? 'page' : undefined}
            className={cn(iconButton, 'sm:w-auto sm:gap-1.5 sm:px-2.5 aria-[current=page]:text-primary')}
          >
            <Calendar className="size-[18px]" aria-hidden />
            <span className="hidden text-sm leading-5 sm:inline">カレンダー</span>
          </Link>

          <Menu label="その他" triggerClassName={iconButton} trigger={<MoreHorizontal className="size-[18px]" aria-hidden />}>
            {(close) => (
              <>
                {onShowInfo && (
                  <button type="button" onClick={() => { close(); onShowInfo(); }} className={menuItemClass}>
                    <HelpCircle className="size-4" aria-hidden />
                    Timelineとは？
                  </button>
                )}
                <a href="https://status.ohatwikeeper.com" target="_blank" rel="noopener noreferrer" className={menuItemClass}>
                  <Activity className="size-4" aria-hidden />
                  サービス稼働状況
                </a>
                <a href="https://ohatwikeeper.com" className={menuItemClass}>
                  <Home className="size-4" aria-hidden />
                  おはツイKeeper
                </a>
              </>
            )}
          </Menu>

          <button
            type="button"
            onClick={(e) => {
              // キーボード操作ではクリック座標がないので、ボタンの中心から広げる
              const r = e.currentTarget.getBoundingClientRect();
              toggleTheme(e.detail ? e.clientX : r.x + r.width / 2, e.detail ? e.clientY : r.y + r.height / 2);
            }}
            className={iconButton}
            aria-label="テーマ切り替え"
          >
            <Sun className="when-dark size-[18px]" aria-hidden />
            <Moon className="when-light size-[18px]" aria-hidden />
          </button>

          {user ? (
            <Menu
              label="アカウントメニュー"
              triggerClassName="ml-1 inline-flex h-9 items-center gap-2 rounded-lg px-1 transition-colors hover:bg-muted sm:pr-2.5"
              trigger={
                <>
                  <Avatar src={user.avatarUrl} name={user.xUsername} className="size-7 text-xs" />
                  <span className="hidden max-w-40 truncate text-sm leading-5 sm:inline">
                    {user.xUsername ? `@${user.xUsername}` : 'マイページ'}
                  </span>
                </>
              }
            >
              {(close) => (
                <>
                  <Link href={`/${user.publicUuid}`} onClick={close} className={menuItemClass}>
                    <Rss className="size-4" aria-hidden />
                    自分のTimeline
                  </Link>
                  <a href={`https://ohatwikeeper.com/${user.publicUuid}`} className={menuItemClass}>
                    <User className="size-4" aria-hidden />
                    マイページ
                  </a>
                  <a href="https://ohatwikeeper.com/dashboard" className={menuItemClass}>
                    <LayoutDashboard className="size-4" aria-hidden />
                    ダッシュボード
                  </a>
                  <div className="my-1 border-t border-border" />
                  <button type="button" onClick={() => { close(); handleLogout(); }} className={cn(menuItemClass, 'text-danger')}>
                    <LogOut className="size-4" aria-hidden />
                    ログアウト
                  </button>
                </>
              )}
            </Menu>
          ) : (
            <a
              href={LOGIN_PATH}
              className="ml-1 inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-[10px] bg-primary px-2.5 text-[13px] font-bold min-[360px]:px-3 min-[360px]:text-sm sm:px-3.5 leading-5 text-primary-foreground transition-opacity hover:opacity-85 active:opacity-75"
            >
              ログイン
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
