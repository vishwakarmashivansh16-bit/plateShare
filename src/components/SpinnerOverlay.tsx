import React from 'react';

export function SpinnerOverlay({ show, label = 'Loading' }: { show: boolean; label?: string }) {
  if (!show) return null;
  return (
    <div className="absolute inset-0 z-10 grid place-items-center rounded-2xl bg-slate-950/60 backdrop-blur">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300/30 border-t-slate-100" />
        <span className="text-sm font-semibold text-slate-100">{label}</span>
      </div>
    </div>
  );
}

