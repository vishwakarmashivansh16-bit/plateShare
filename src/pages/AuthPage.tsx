import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaBolt, FaHandshakeAngle, FaMapLocationDot, FaStore } from 'react-icons/fa6';
import { Button } from '@/components/Button';
import { Input, Label } from '@/components/FormControls';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import type { UserRole } from '@/types';

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function AuthPage() {
  const q = useQuery();
  const nav = useNavigate();
  const { login } = useAuth();
  const { t } = useLocale();
  const ROLE_CONFIG: { value: UserRole; label: string; icon: React.ReactNode }[] = [
    { value: 'consumer', label: t('consumer'), icon: <FaMapLocationDot /> },
    { value: 'restaurant', label: t('restaurant'), icon: <FaStore /> },
    { value: 'ngo', label: t('ngo'), icon: <FaHandshakeAngle /> },
  ];

  const mode = (q.get('mode') as string) === 'signup' ? 'signup' : 'login';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>((q.get('role') as UserRole) || 'consumer');
  const [busy, setBusy] = useState(false);

  const after = role === 'consumer' ? '/consumer' : role === 'restaurant' ? '/restaurant' : '/ngo';

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center">
      <div className="rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900/90 to-slate-950/95 p-8 shadow-2xl shadow-black/40">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">
            {mode === 'login' ? t('loginTitle') : t('signupTitle')}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {mode === 'login' ? t('loginSub') : t('signupSub')}
          </p>
        </div>

        <div className="mb-6">
          <Label className="text-slate-300">{t('iAmA')}</Label>
          <div className="mt-2 grid grid-cols-3 gap-3">
            {ROLE_CONFIG.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-sm font-semibold transition ${
                  role === r.value
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <span className="text-xl">{r.icon}</span>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              setBusy(true);
              const displayName = name.trim() || (role === 'consumer' ? t('consumer') : role === 'restaurant' ? t('restaurantOwner') : t('ngoPartner'));
              login(displayName, email || 'user@example.com', role);
              toast.success(mode === 'login' ? t('loggedIn') : t('accountCreated'));
              nav(after);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : t('failed'));
            } finally {
              setBusy(false);
            }
          }}
        >
          {mode === 'signup' && (
            <div>
              <Label htmlFor="name">{t('fullName')}</Label>
              <Input
                id="name"
                className="mt-2"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('placeholderName')}
              />
            </div>
          )}

          <div>
            <Label htmlFor="email">{t('email')}</Label>
            <Input
              id="email"
              className="mt-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('placeholderEmail')}
              type="email"
              required
            />
          </div>

          <div>
            <Label htmlFor="password">{t('password')}</Label>
            <Input
              id="password"
              className="mt-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('placeholderPassword')}
              type="password"
              required
            />
          </div>

          <Button type="submit" className="w-full" loading={busy} leftIcon={<FaBolt />}>
            {mode === 'login' ? t('logIn') : t('signUp')}
          </Button>

          <div className="flex justify-center gap-2 text-sm text-slate-400">
            <button type="button" onClick={() => nav('/')} className="hover:text-slate-200">
              {t('backToHome')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
