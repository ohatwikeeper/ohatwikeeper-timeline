'use client';

import { THEME_KEY } from '@/lib/theme';

function apply(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // 保存できない環境では、この表示の間だけ切り替える
  }
}

/** クリック位置から円形に広げながらテーマを切り替える。 */
export function toggleTheme(originX: number, originY: number) {
  const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };

  if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply(next);
    return;
  }

  doc.startViewTransition(() => apply(next)).ready.then(() => {
    const radius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY),
    );
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${originX}px ${originY}px)`,
          `circle(${radius}px at ${originX}px ${originY}px)`,
        ],
      },
      { duration: 500, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    );
  });
}
