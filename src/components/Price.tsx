import React from 'react';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

export function Price({
  discounted,
  original,
  className,
}: {
  discounted: number;
  original: number;
  className?: string;
}) {
  const savings = Math.max(0, original - discounted);
  const pct = original > 0 ? Math.round((savings / original) * 100) : 0;
  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <div className="text-lg font-extrabold tracking-tight text-emerald-200">
        {formatCurrency(discounted)}
      </div>
      <div className="text-sm text-slate-400 line-through">{formatCurrency(original)}</div>
      {pct > 0 ? (
        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/20">
          -{pct}%
        </span>
      ) : null}
    </div>
  );
}

