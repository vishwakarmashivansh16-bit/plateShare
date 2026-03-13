import React from 'react';
import { Link } from 'react-router-dom';
import { FaBolt, FaChartPie, FaLeaf, FaMapLocationDot, FaShieldHeart } from 'react-icons/fa6';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { StatCard } from '@/components/StatCard';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/AppDataContext';
import { useLocale } from '@/context/LocaleContext';
import { formatCurrency } from '@/utils/format';

export function LandingPage() {
  const { setRole } = useAuth();
  const { impact } = useAppData();
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-950 to-emerald-500/10 p-6 shadow-soft sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            <FaLeaf /> {t('landingBadge')}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            {t('landingTitle')}<span className="text-emerald-200">{t('landingHighlight')}</span>.
          </h1>
          <p className="mt-3 text-base text-slate-200 sm:text-lg">
            {t('landingSubtitle')}
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <Link to="/auth?mode=login&role=consumer" className="w-full sm:flex-1 sm:min-w-[180px]">
              <Button className="h-14 w-full text-base font-semibold" leftIcon={<FaMapLocationDot className="text-lg" />}>
                {t('consumer')}
              </Button>
            </Link>
            <Link to="/auth?mode=login&role=restaurant" className="w-full sm:flex-1 sm:min-w-[180px]">
              <Button variant="secondary" className="h-14 w-full text-base font-semibold" leftIcon={<FaBolt className="text-lg" />}>
                {t('restaurant')}
              </Button>
            </Link>
            <Link to="/auth?mode=login&role=ngo" className="w-full sm:flex-1 sm:min-w-[180px]">
              <Button variant="ghost" className="h-14 w-full text-base font-semibold" leftIcon={<FaShieldHeart className="text-lg" />}>
                {t('ngo')}
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            {t('exploreGuest')} <Link to="/consumer" className="text-emerald-400 hover:underline">{t('discoverNearby')}</Link>
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('mealsSaved')}
          value={impact ? impact.totalMealsSaved.toLocaleString() : '—'}
          icon={<FaLeaf />}
          helper={t('estimatedPortions')}
        />
        <StatCard
          label={t('co2Reduced')}
          value={impact ? `${impact.totalCo2ReducedKg.toLocaleString()} kg` : '—'}
          icon={<FaChartPie />}
          helper={t('avoidedEmissions')}
        />
        <StatCard
          label={t('donationsMade')}
          value={impact ? impact.totalDonationsMade.toLocaleString() : '—'}
          icon={<FaShieldHeart />}
          helper={t('routedToCommunities')}
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('howItWorks')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('howItWorksSub')}</p>
          </CardHeader>
          <CardBody>
            <ol className="space-y-3 text-sm text-slate-200">
              <li className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25">1</span>
                <div>
                  <div className="font-semibold">{t('step1Title')}</div>
                  <div className="text-slate-400">{t('step1Desc')}</div>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-xl bg-cyan-400/10 text-cyan-200 ring-1 ring-cyan-400/20">2</span>
                <div>
                  <div className="font-semibold">{t('step2Title')}</div>
                  <div className="text-slate-400">{t('step2Desc')}</div>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-xl bg-amber-400/10 text-amber-200 ring-1 ring-amber-400/20">3</span>
                <div>
                  <div className="font-semibold">{t('step3Title')}</div>
                  <div className="text-slate-400">{t('step3Desc')}</div>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-xl bg-rose-400/10 text-rose-200 ring-1 ring-rose-400/20">4</span>
                <div>
                  <div className="font-semibold">{t('step4Title')}</div>
                  <div className="text-slate-400">{t('step4Desc')}</div>
                </div>
              </li>
            </ol>
          </CardBody>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-cyan-400/10" />
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('whatYouGet')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('whatYouGetSub')}</p>
          </CardHeader>
          <CardBody>
            <ul className="grid gap-3 text-sm text-slate-200">
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="font-semibold">{t('realtimeCountdowns')}</div>
                <div className="mt-1 text-slate-400">{t('countdownsDesc')}</div>
              </li>
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="font-semibold">{t('transparentPricing')}</div>
                <div className="mt-1 text-slate-400">{t('pricingDesc')}</div>
              </li>
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="font-semibold">{t('restaurantRatings')}</div>
                <div className="mt-1 text-slate-400">{t('ratingsDesc')} {formatCurrency(impact?.totalMoneySaved ?? 0)} {t('saved')}.</div>
              </li>
            </ul>
          </CardBody>
        </Card>
      </section>

    </div>
  );
}
