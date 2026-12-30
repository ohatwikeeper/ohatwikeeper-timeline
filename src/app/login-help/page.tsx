import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LOGIN_PATH } from '@/lib/links';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ログインできませんでした | おはツイTimeline',
  robots: { index: false },
};

const buttonClass = 'inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-[10px] px-4 text-sm leading-5 min-[400px]:w-auto';

export default async function LoginHelpPage({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  const cookieBlocked = (await searchParams).reason === 'cookie';

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
        <h1 className="text-xl font-bold leading-8 text-balance [word-break:auto-phrase]">
          {cookieBlocked ? 'Cookieが保存されませんでした' : 'ログインを完了できませんでした'}
        </h1>
        <p className="mt-2 text-sm leading-7 text-secondary [word-break:auto-phrase]">
          {cookieBlocked
            ? 'ログインにはCookieが必要です。ブラウザの設定や拡張機能で timeline.ohatwikeeper.com のCookieを許可してから、もう一度お試しください。'
            : '時間が経ったか、途中で別の画面に切り替わった可能性があります。もう一度ログインしてください。'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <a
            href={LOGIN_PATH}
            className={`${buttonClass} bg-primary font-bold text-primary-foreground transition-opacity hover:opacity-85 active:opacity-75`}
          >
            もう一度ログイン
          </a>
          <Link href="/" className={`${buttonClass} border border-border-strong transition-colors hover:bg-muted active:bg-border`}>
            ログインせずに見る
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
