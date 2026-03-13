import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';

export type NavItem = {
  to: string;
  label: string;
  icon: React.ReactNode;
};

export function SideNav({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Primary" className="space-y-1">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition',
              isActive
                ? 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/20'
                : 'text-slate-200 hover:bg-slate-900/60 hover:text-white',
            )
          }
        >
          <span className="text-lg">{it.icon}</span>
          <span>{it.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function BottomTabs({ items }: { items: NavItem[] }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/80 backdrop-blur sm:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {items.slice(0, 4).map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 px-2 py-3 text-xs font-semibold transition',
                isActive ? 'text-emerald-200' : 'text-slate-300 hover:text-white',
              )
            }
          >
            <span className="text-lg">{it.icon}</span>
            <span className="truncate">{it.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

