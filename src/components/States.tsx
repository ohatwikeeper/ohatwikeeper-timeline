import { RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-16 text-center">
      <p className="text-base font-bold">{title}</p>
      <p className="mt-2 text-sm text-secondary">{children}</p>
    </div>
  );
}

export function ErrorState({ onRetry, busy, className }: { onRetry: () => void; busy?: boolean; className?: string }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center gap-3 px-4 py-10 text-center', className)}>
      <p className="text-sm font-bold text-danger">読み込みに失敗しました</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={busy}
        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-border-strong px-3.5 text-sm leading-5 transition-colors hover:bg-muted active:bg-border disabled:opacity-60"
      >
        <RotateCw className={cn('size-4', busy && 'animate-spin')} aria-hidden />
        再試行
      </button>
    </div>
  );
}

export function PostSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="読み込み中" className="animate-pulse divide-y divide-border">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-3 py-4">
          <div className="size-10 shrink-0 rounded-full bg-muted" />
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="h-3.5 w-40 rounded bg-muted" />
            <div className="h-3.5 w-4/5 rounded bg-muted" />
            <div className="h-3.5 w-1/3 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
