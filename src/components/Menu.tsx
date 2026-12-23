'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export const menuItemClass =
  'flex w-full items-center gap-2.5 px-3 h-10 rounded-md text-sm leading-5 text-left hover:bg-muted transition-colors';

type MenuProps = {
  label: string;
  triggerClassName: string;
  trigger: React.ReactNode;
  children: (close: () => void) => React.ReactNode;
};

/** ボタンで開閉するメニュー。Esc・外側クリック・フォーカス移動で閉じる。 */
export function Menu({ label, triggerClassName, trigger, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const triggerId = useId();

  const close = () => {
    setOpen(false);
    document.getElementById(triggerId)?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      document.getElementById(triggerId)?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, triggerId]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        id={triggerId}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={cn(triggerClassName, open && 'bg-muted text-foreground')}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full mt-1.5 w-52 rounded-[10px] border border-border-strong bg-card p-1 shadow-lg shadow-black/15"
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
