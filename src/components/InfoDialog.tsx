'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function InfoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="info-title"
      onClose={onClose}
      onClick={(e) => {
        // 中身の外(背景)を押したら閉じる
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-[14px] border border-border-strong bg-card p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="info-title" className="text-lg font-bold leading-8">おはツイTimelineとは？</h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="閉じる"
            className="-mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-secondary hover:bg-muted hover:text-foreground"
          >
            <X className="size-[18px]" aria-hidden />
          </button>
        </div>
        <p className="mt-3 text-sm leading-7">「おはツイKeeper」に登録されたみんなのおはようツイートを一覧できるタイムラインです。</p>
        <dl className="mt-4 divide-y divide-border border-y border-border text-sm leading-7">
          <div className="py-3">
            <dt className="font-bold">目的</dt>
            <dd className="text-secondary">ユーザー同士が気軽にお互いの投稿を見つけ、朝の挨拶をより楽しく賑やかにすることが目的です。</dd>
          </div>
          <div className="py-3">
            <dt className="font-bold">参加方法</dt>
            <dd className="text-secondary">自分の「おはツイ」もここに表示させたい場合は、ダッシュボードからURLを登録してください！</dd>
          </div>
        </dl>
      </div>
    </dialog>
  );
}
