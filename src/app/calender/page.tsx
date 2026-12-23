'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isLeapYear, startOfDay, getDay, addDays, parseISO } from 'date-fns';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Stats } from '@/components/Stats';
import { ErrorState } from '@/components/States';
import { fetcher } from '@/lib/fetcher';

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

type DayStat = { date: string; total_tweets: number; total_users: number };

function levelFor(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (max <= 1) return count > 0 ? 4 : 0;
  const ratio = count / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}

const LEVEL_CLASS: Record<number, string> = {
  0: 'bg-muted',
  1: 'bg-primary/30',
  2: 'bg-primary/55',
  3: 'bg-primary/75',
  4: 'bg-primary',
};

export default function CalendarPage() {
  const [mounted, setMounted] = useState(false);
  const [year, setYear] = useState<number>(() => new Date().getFullYear());
  const [picked, setPicked] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const firstYear = 2022; // サービス開始年

  useEffect(() => {
    setMounted(true);
  }, []);

  const today = useMemo(() => startOfDay(new Date()), []);

  const startStr = `${year}-01-01`;
  const endStr = `${year}-12-31`;

  const { data, error, isLoading, isValidating, mutate } = useSWR(`/api/calendar?start=${startStr}&end=${endStr}`, fetcher);

  const statsByDate = useMemo(() => {
    const map = new Map<string, DayStat>();
    (data?.days as DayStat[] | undefined)?.forEach((d) => map.set(d.date, d));
    return map;
  }, [data]);

  const maxCount = useMemo(() => {
    let max = 0;
    statsByDate.forEach((d) => { if (d.total_tweets > max) max = d.total_tweets; });
    return max;
  }, [statsByDate]);

  // 1/1〜12/31を週単位の列(53週分)に変換。1週目は日曜始まりの空セルで埋める
  const weeks = useMemo(() => {
    const dayCount = isLeapYear(new Date(year, 0, 1)) ? 366 : 365;
    const jan1 = new Date(year, 0, 1);
    const leadingBlanks = getDay(jan1); // 0(日)〜6(土)
    const cells: (Date | null)[] = Array(leadingBlanks).fill(null);
    for (let i = 0; i < dayCount; i++) {
      cells.push(new Date(year, 0, 1 + i));
    }
    while (cells.length % 7 !== 0) cells.push(null);

    const result: (Date | null)[][] = [];
    for (let col = 0; col < cells.length / 7; col++) {
      const week: (Date | null)[] = [];
      for (let row = 0; row < 7; row++) {
        week.push(cells[col * 7 + row]);
      }
      result.push(week);
    }
    return result;
  }, [year]);

  const totalInRange = useMemo(() => {
    let tweets = 0;
    statsByDate.forEach((d) => { tweets += d.total_tweets; });
    return tweets;
  }, [statsByDate]);

  const activeDays = statsByDate.size;

  const canGoPrev = year > firstYear;
  const canGoNext = year < today.getFullYear();
  const ready = mounted && !!data;

  // 選べるのは 1/1 から「今日か年末の早いほう」まで
  const todayStr = format(today, 'yyyy-MM-dd');
  const lastStr = endStr < todayStr ? endStr : todayStr;
  const selected = picked && picked >= startStr && picked <= lastStr ? picked : lastStr;
  const selectedStat = statsByDate.get(selected);

  // 画面が狭いときは、最新の週が見える位置から始める
  useEffect(() => {
    const el = scrollRef.current;
    const cell = el?.querySelector<HTMLElement>(`[data-date="${lastStr}"]`);
    if (!el || !cell) return;
    el.scrollLeft = year === today.getFullYear() ? cell.offsetLeft + cell.offsetWidth * 2 - el.clientWidth : 0;
  }, [ready, year, lastStr, today]);

  const onGridKey = (e: React.KeyboardEvent) => {
    // 列が週なので、左右は7日・上下は1日
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = format(addDays(parseISO(selected), step), 'yyyy-MM-dd');
    const clamped = next < startStr ? startStr : next > lastStr ? lastStr : next;
    setPicked(clamped);
    scrollRef.current?.querySelector(`[data-date="${clamped}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const yearButton =
    'inline-flex size-9 items-center justify-center rounded-[10px] border border-border-strong transition-colors hover:bg-muted active:bg-border disabled:opacity-35 disabled:hover:bg-transparent';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto max-w-3xl px-4 pt-6">
        <div className="pb-4">
          <h1 className="flex items-center gap-2 text-2xl font-bold leading-8 tracking-tight">
            <Calendar className="size-6 text-secondary" aria-hidden />
            投稿カレンダー
          </h1>
          <p className="mt-1.5 text-sm text-secondary">日ごとの「おはツイ」登録数を草カレンダーで見られます。</p>
        </div>

        <Stats
          items={[
            { label: `${year}年の投稿数`, value: data ? totalInRange : null },
            { label: '投稿があった日数', value: data ? activeDays : null },
          ]}
        />

        <section className="pt-5" aria-label="投稿アクティビティ">
          <div className="flex items-center justify-end gap-2 pb-4">
            <button type="button" onClick={() => setYear((y) => y - 1)} disabled={!canGoPrev} aria-label="前の年" className={yearButton}>
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <h2 className="min-w-20 whitespace-nowrap text-center text-base font-bold leading-6 tabular-nums" aria-live="polite">{year}年</h2>
            <button type="button" onClick={() => setYear((y) => y + 1)} disabled={!canGoNext} aria-label="次の年" className={yearButton}>
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          {error && !data ? (
            <ErrorState onRetry={() => mutate()} busy={isValidating} />
          ) : !ready || isLoading ? (
            <div role="status" aria-label="読み込み中" className="h-[180px] animate-pulse rounded-[10px] bg-muted sm:h-[104px]" />
          ) : (
            <>
              <div className="flex gap-1.5 [--cell:15px] [--gap:3px] sm:[--cell:11px] sm:[--gap:2px]">
                <div aria-hidden className="flex shrink-0 flex-col gap-[var(--gap)] pt-5 text-[10px] text-tertiary">
                  {WEEKDAY_LABELS.map((label, i) => (
                    <span key={label} className="h-[var(--cell)] leading-[var(--cell)]">{i % 2 === 1 ? label : ''}</span>
                  ))}
                </div>
                <div ref={scrollRef} className="relative min-w-0 flex-1 overflow-x-auto overscroll-x-contain pb-2">
                  <div
                    tabIndex={0}
                    role="group"
                    aria-label="日ごとの投稿数。矢印キーで日付を移動"
                    onKeyDown={onGridKey}
                    className="group flex w-max gap-[var(--gap)] p-px focus-visible:outline-none"
                  >
                    {weeks.map((week, wi) => {
                      const first = week.find((d) => d?.getDate() === 1);
                      return (
                        <div key={wi} className="flex w-[var(--cell)] flex-col gap-[var(--gap)]">
                          <span aria-hidden className="h-[calc(1.25rem-var(--gap))] whitespace-nowrap text-[10px] leading-3 text-tertiary">
                            {first ? `${first.getMonth() + 1}月` : ''}
                          </span>
                          {week.map((day, di) => {
                            if (!day) return <div key={di} className="size-[var(--cell)]" />;
                            const dStr = format(day, 'yyyy-MM-dd');
                            if (dStr > todayStr) {
                              return <div key={dStr} className="size-[var(--cell)] rounded-[3px] bg-muted opacity-40" />;
                            }
                            const level = levelFor(statsByDate.get(dStr)?.total_tweets || 0, maxCount);
                            return (
                              <div
                                key={dStr}
                                data-date={dStr}
                                onPointerEnter={() => setPicked(dStr)}
                                onClick={() => setPicked(dStr)}
                                className={cn(
                                  'size-[var(--cell)] rounded-[3px]',
                                  LEVEL_CLASS[level],
                                  dStr === selected && 'ring-1 ring-foreground group-focus-visible:ring-2 group-focus-visible:ring-primary',
                                )}
                              />
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3">
                <p aria-live="polite" className="text-sm leading-5 tabular-nums">
                  <span className="font-bold">{format(parseISO(selected), 'yyyy年M月d日')}</span>
                  <span className="ml-2 text-secondary">
                    投稿 {selectedStat?.total_tweets || 0}件 / {selectedStat?.total_users || 0}人
                  </span>
                </p>
                <div className="flex items-center gap-1.5 text-[11px] leading-4 text-tertiary">
                  <span>少</span>
                  <div className="flex gap-0.5">
                    {[0, 1, 2, 3, 4].map((lv) => (
                      <div key={lv} className={cn('size-[11px] rounded-[3px]', LEVEL_CLASS[lv])} />
                    ))}
                  </div>
                  <span>多</span>
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
