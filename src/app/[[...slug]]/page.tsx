'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import useSWRInfinite from 'swr/infinite';
import { useSearchParams, useRouter, useParams, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronDown, ArrowUp } from 'lucide-react';
import { format, addDays, subDays, parseISO, isValid } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PostList } from '@/components/PostList';
import { EmptyState, PostSkeleton } from '@/components/States';
import { Stats } from '@/components/Stats';
import { InfoDialog } from '@/components/InfoDialog';
import { fetcher } from '@/lib/fetcher';

const dateNavButton =
  'inline-flex size-10 items-center justify-center rounded-[10px] border border-border-strong transition-colors hover:bg-muted active:bg-border disabled:opacity-40';

function TimelineContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = useParams();

  // State for the current date being viewed
  const [date, setDate] = useState<Date>(() => {
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length === 3 && parts[0].length === 4) {
        const dStr = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
        const parsed = parseISO(dStr);
        if (isValid(parsed)) return parsed;
      }
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync state ONLY when URL updates externally (e.g. Back button)
  useEffect(() => {
    const slug = params?.slug as string[] | undefined;
    if (slug && Array.isArray(slug) && slug.length === 3) {
      const [y, m, d] = slug;
      const dStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      const parsed = parseISO(dStr);
      if (isValid(parsed) && format(parsed, 'yyyy-MM-dd') !== format(date, 'yyyy-MM-dd')) {
        setDate(parsed);
      }
    }
  }, [params?.slug, date]);

  const handleDateChange = (newDate: Date) => {
    if (format(newDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) return;
    
    setDate(newDate);
    const path = `/${format(newDate, 'yyyy/MM/dd')}`;
    
    // Use replaceState first for instant URL bar feedback
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', path);
    }
    
    // Then trigger router.push for Next.js internal transition
    router.push(path, { scroll: false });
  };

  const dateStr = format(date, 'yyyy-MM-dd');

  const pathname = usePathname();

  useEffect(() => {
    // Root path redirect to today's URL
    if (pathname === '/' || pathname === '') {
       if (!searchParams.get('date')) {
         const today = format(new Date(), 'yyyy/MM/dd');
         router.replace(`/${today}`);
       }
    }
  }, [pathname, searchParams, router]);

  const [showInfo, setShowInfo] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const pickerRef = useRef<HTMLInputElement>(null);

  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.records.length) return null;
    return `/api/timeline?date=${dateStr}&offset=${pageIndex * 15}`;
  };

  const feed = useSWRInfinite(getKey, fetcher);
  const stats = feed.data?.[0]?.stats;
  // 読み込み中と失敗は「0件」と区別して — を出す
  const statValue = (v: unknown) => (feed.data ? Number(v || 0) : null);
  const isToday = mounted && dateStr === format(new Date(), 'yyyy-MM-dd');

  const openPicker = () => {
    const el = pickerRef.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.click();
    }
  };

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header onShowInfo={() => setShowInfo(true)} />

      <main className="mx-auto max-w-3xl px-4 pt-5">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-4">
          <div className="relative">
            <p className="text-xs leading-4 text-tertiary tabular-nums">{mounted ? format(date, 'yyyy年') : '\u00a0'}</p>
            <h1 className="text-2xl font-bold leading-10 tracking-tight">
              <button
                type="button"
                onClick={openPicker}
                disabled={!mounted}
                className="-mx-1.5 inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-lg pl-1.5 pr-0.5 transition-colors hover:bg-muted active:bg-border"
              >
                {mounted ? format(date, 'M月d日(E)', { locale: ja }) : '--月--日'}
                <ChevronDown className="size-4 -translate-y-px text-tertiary" aria-hidden />
                <span className="sr-only">日付を選ぶ</span>
              </button>
            </h1>
            <input
              ref={pickerRef}
              type="date"
              tabIndex={-1}
              aria-hidden
              value={mounted ? dateStr : ''}
              disabled={!mounted}
              onChange={(e) => {
                if (e.target.value) {
                  const parsed = parseISO(e.target.value);
                  if (isValid(parsed)) handleDateChange(parsed);
                }
              }}
              className="pointer-events-none absolute bottom-0 left-0 h-px w-full opacity-0"
            />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {/* 今日を表示中は押せないので隠す(位置は保つ) */}
            <button
              type="button"
              onClick={() => handleDateChange(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()))}
              className={`h-10 whitespace-nowrap rounded-[10px] px-2.5 text-sm leading-5 text-primary transition-colors hover:bg-muted active:bg-border ${!mounted || isToday ? 'invisible' : ''}`}
            >
              今日に戻る
            </button>
            <button type="button" onClick={() => handleDateChange(subDays(date, 1))} disabled={!mounted} aria-label="前の日" className={dateNavButton}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => handleDateChange(addDays(date, 1))} disabled={!mounted} aria-label="次の日" className={dateNavButton}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <Stats
          items={[
            { label: '投稿', value: statValue(stats?.total_tweets) },
            { label: 'ユーザー', value: statValue(stats?.total_users) },
            { label: 'いいね', value: statValue(stats?.total_likes) },
            { label: 'リポスト', value: statValue(stats?.total_reposts) },
          ]}
        />

        <PostList
          feed={feed}
          empty={
            <EmptyState title="投稿がありません">この日はまだ「おはツイ」が登録されていないようです。</EmptyState>
          }
        />
      </main>

      <Footer />

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
              })
            }
            aria-label="ページの先頭へ"
            className="fixed bottom-5 right-4 inline-flex size-11 items-center justify-center rounded-full border border-border-strong bg-card shadow-lg shadow-black/20 hover:bg-muted"
          >
            <ArrowUp className="size-5" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>

      <InfoDialog open={showInfo} onClose={() => setShowInfo(false)} />
    </div>
  );
}

export default function TimelinePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 pt-20"><PostSkeleton /></div>}>
      <TimelineContent />
    </Suspense>
  );
}
