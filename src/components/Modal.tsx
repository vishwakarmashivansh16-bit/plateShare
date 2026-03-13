import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils/cn';
import { Button } from './Button';

export type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeLabel?: string;
};

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  closeLabel = 'Close',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={cn('w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 shadow-soft')}>
        <div className="px-5 pt-5">
          <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-300">{description}</p> : null}
        </div>
        <div className="px-5 pb-5 pt-4">{children}</div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-800 px-5 py-4">
          <Button variant="ghost" onClick={onClose}>
            {closeLabel}
          </Button>
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  );
}

