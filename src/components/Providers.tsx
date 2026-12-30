'use client';

import { useLayoutEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { applySavedTheme, THEME_KEY } from '@/lib/theme';

export function Providers({ children }: { children: React.ReactNode }) {
  // 画面全体が描き直されると <html> の属性が消えるので、表示される前に付け直す
  useLayoutEffect(() => applySavedTheme(THEME_KEY), []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
