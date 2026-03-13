import React from 'react';
import { cn } from '@/utils/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
};

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-emerald-400 text-slate-950 hover:bg-emerald-300 active:bg-emerald-500 focus-visible:ring-emerald-300',
  secondary:
    'bg-slate-800 text-slate-50 hover:bg-slate-700 active:bg-slate-800 focus-visible:ring-slate-400',
  ghost:
    'bg-transparent text-slate-100 hover:bg-slate-900/60 active:bg-slate-900/80 focus-visible:ring-slate-500',
  danger:
    'bg-rose-500 text-white hover:bg-rose-400 active:bg-rose-600 focus-visible:ring-rose-300',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold shadow-soft transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950"
          aria-label="Loading"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}

