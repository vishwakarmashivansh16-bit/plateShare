import React from 'react';
import { cn } from '@/utils/cn';

export function Label({
  className,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn('text-sm font-semibold text-slate-200', className)} {...props}>
      {children}
    </label>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 text-sm text-slate-100',
        'placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-300/70',
        className,
      )}
      {...props}
    />
  );
}

export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'min-h-24 w-full resize-y rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100',
        'placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-300/70',
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-10 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 text-sm text-slate-100',
        'focus:outline-none focus:ring-2 focus:ring-emerald-300/70',
        className,
      )}
      {...props}
    />
  );
}

export function HelperText({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn('mt-1 text-xs text-slate-400', className)}>{children}</p>;
}

