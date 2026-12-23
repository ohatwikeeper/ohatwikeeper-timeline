'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

/** 画像がない・読み込めないときは名前の頭文字を出す。 */
export function Avatar({ src, name, className }: { src?: string | null; name?: string | null; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span aria-hidden className={cn('flex shrink-0 items-center justify-center rounded-full bg-muted font-bold text-secondary', className)}>
        {Array.from(name || '?')[0]}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      onError={() => setFailedSrc(src)}
      className={cn('shrink-0 rounded-full bg-muted object-cover', className)}
    />
  );
}
