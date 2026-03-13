import React from 'react';
import { cn } from '@/utils/cn';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export function Badge({
  tone = 'neutral',
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  const toneClass: Record<Tone, string> = {
    neutral: 'bg-slate-800/70 text-slate-200 border-slate-700/70',
    success: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/25',
    warning: 'bg-amber-500/15 text-amber-200 border-amber-500/25',
    danger: 'bg-rose-500/15 text-rose-200 border-rose-500/25',
    info: 'bg-cyan-500/15 text-cyan-200 border-cyan-500/25',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold',
        toneClass[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

