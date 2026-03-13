import React, { useMemo } from 'react';
import { FaCloud, FaCoins, FaLeaf, FaScaleBalanced } from 'react-icons/fa6';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { StatCard } from '@/components/StatCard';
import { useAppData } from '@/context/AppDataContext';
import { useLocale } from '@/context/LocaleContext';
import { formatCurrency } from '@/utils/format';

export function ImpactDashboard() {
  const { impact } = useAppData();
  const { t } = useLocale();

  const series = useMemo(() => {
    const baseMeals = impact?.totalMealsSaved ?? 10000;
    const baseCo2 = impact?.totalCo2ReducedKg ?? 20000;
    const baseWaste = impact?.totalWasteReducedKg ?? 12000;
    const baseMoney = impact?.totalMoneySaved ?? 50000;

    const days = [t('mon'), t('tue'), t('wed'), t('thu'), t('fri'), t('sat'), t('sun')];
    return days.map((d, i) => {
      const k = i + 1;
      return {
        day: d,
        meals: Math.round(baseMeals * (0.93 + 0.02 * k) / 1000),
        co2: Math.round(baseCo2 * (0.9 + 0.018 * k) / 1000),
        waste: Math.round(baseWaste * (0.92 + 0.015 * k) / 1000),
        money: Math.round(baseMoney * (0.91 + 0.02 * k) / 1000),
      };
    });
  }, [impact, t]);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t('totalMealsSaved')}
          value={impact ? impact.totalMealsSaved.toLocaleString() : '—'}
          icon={<FaLeaf />}
          helper={t('estimatedPortions')}
        />
        <StatCard
          label={t('foodWasteReduced')}
          value={impact ? `${impact.totalWasteReducedKg.toLocaleString()} kg` : '—'}
          icon={<FaScaleBalanced />}
          helper={t('acrossPartners')}
        />
        <StatCard
          label={t('moneySavedUsers')}
          value={impact ? formatCurrency(impact.totalMoneySaved) : '—'}
          icon={<FaCoins />}
          helper={t('estimatedSavings')}
        />
        <StatCard
          label={t('co2Prevented')}
          value={impact ? `${impact.totalCo2ReducedKg.toLocaleString()} kg` : '—'}
          icon={<FaCloud />}
          helper={t('avoidedEmissionsLabel')}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('trends')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('trendsSub')}</p>
          </CardHeader>
          <CardBody className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <XAxis dataKey="day" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#0b1220',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: 14,
                    color: '#e2e8f0',
                  }}
                />
                <Line type="monotone" dataKey="meals" stroke="#34d399" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="co2" stroke="#22d3ee" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
              <span className="rounded-full bg-emerald-400/15 px-2 py-1 font-semibold text-emerald-200 ring-1 ring-emerald-400/20">
                {t('mealsSavedLabel')}
              </span>
              <span className="rounded-full bg-cyan-400/15 px-2 py-1 font-semibold text-cyan-200 ring-1 ring-cyan-400/20">
                {t('co2PreventedLabel')}
              </span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('whyMatters')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('whyMattersSub')}</p>
          </CardHeader>
          <CardBody className="space-y-3 text-sm text-slate-300">
            <p>{t('impactPara1')}</p>
            <p>{t('impactPara2')}</p>
            <p className="text-xs text-slate-400">{t('impactNote')}</p>
          </CardBody>
        </Card>
      </section>
    </div>
  );
}

