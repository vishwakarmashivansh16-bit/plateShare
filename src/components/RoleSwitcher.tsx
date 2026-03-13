import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import type { UserRole } from '@/types';
import { Select } from './FormControls';

export function RoleSwitcher() {
  const { user, setRole } = useAuth();
  const { t } = useLocale();
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm font-semibold text-slate-400 sm:inline">{t('demoRole')}</span>
      <Select
        aria-label="Switch demo role"
        value={user.role}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className="h-11 min-w-[140px] px-4 text-base font-medium"
      >
        <option value="consumer">{t('consumer')}</option>
        <option value="restaurant">{t('restaurant')}</option>
        <option value="ngo">{t('ngo')}</option>
      </Select>
    </div>
  );
}

