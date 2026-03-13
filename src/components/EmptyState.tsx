import React from 'react';
import { cn } from '@/utils/cn';

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-dashed border-slate-800 bg-slate-950/50 p-6 text-center',
        className,
      )}
    >
      <h3 className="text-base font-extrabold tracking-tight">{title}</h3>
      {description ? <p className="mt-2 text-sm text-slate-300">{description}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

