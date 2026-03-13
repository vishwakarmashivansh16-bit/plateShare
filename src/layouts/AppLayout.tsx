import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { FaCircleUser, FaRightFromBracket } from 'react-icons/fa6';
import { RoleSwitcher } from '@/components/RoleSwitcher';
import { BottomTabs, type NavItem, SideNav } from '@/components/Nav';
import { PlateShareLogo } from '@/components/PlateShareLogo';
import { Select } from '@/components/FormControls';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { useNavItems } from '@/routes/useNavItems';

export function AppLayout() {
  const items: NavItem[] = useNavItems();
  const { locale, setLocale, t } = useLocale();
  const { isLoggedIn, loggedInUser, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-dvh bg-slate-950 bg-grain">
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#0b1220', color: '#e2e8f0', border: '1px solid rgba(148,163,184,0.2)' },
        }}
      />

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3 hover:opacity-90">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25">
              <PlateShareLogo className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight">{t('appName')}</div>
              <div className="text-xs text-slate-400">{t('tagline')}</div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold text-slate-400 sm:inline">{t('language')}</span>
            <Select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as 'en' | 'hi')}
              className="h-9 w-28"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
            </Select>

            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-1.5">
                  <FaCircleUser className="text-emerald-400" />
                  <span className="text-sm font-semibold text-slate-100">{loggedInUser?.name ?? t('user')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    nav('/');
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
                  aria-label="Log out"
                >
                  <FaRightFromBracket /> {t('logOut')}
                </button>
                <RoleSwitcher />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth?mode=login"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                >
                  {t('logIn')}
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="rounded-xl border border-slate-600 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
                >
                  {t('signUp')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-[240px_1fr] sm:px-6">
        <aside className="hidden sm:block">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
            <SideNav items={items} />
          </div>
        </aside>
        <main className="min-w-0 pb-20 sm:pb-6">
          <Outlet />
        </main>
      </div>

      <BottomTabs items={items} />
    </div>
  );
}
