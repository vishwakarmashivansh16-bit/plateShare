import React from 'react';
import { FaClock, FaLocationDot, FaTruck } from 'react-icons/fa6';
import type { DonationListing, Restaurant } from '@/types';
import { useLocale } from '@/context/LocaleContext';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/utils/cn';
import { Card, CardBody, CardHeader } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';

export function DonationCard({
  donation,
  restaurant,
  onAccept,
  onComplete,
  onFocus,
}: {
  donation: DonationListing;
  restaurant?: Restaurant;
  onAccept?: () => void;
  onComplete?: () => void;
  onFocus?: () => void;
}) {
  const { t } = useLocale();
  const timer = useCountdown(donation.expiryAt);
  const urgent = timer.isUrgent;

  const tone =
    donation.status === 'available'
      ? urgent
        ? 'danger'
        : 'info'
      : donation.status === 'accepted'
        ? 'success'
        : donation.status === 'completed'
          ? 'success'
          : 'danger';

  const label =
    donation.status === 'available'
      ? urgent
        ? t('urgent')
        : t('Available')
      : donation.status === 'accepted'
        ? t('accepted')
        : donation.status === 'completed'
          ? t('completed')
          : t('expired');

  return (
    <Card className="transition hover:border-slate-700" onMouseEnter={onFocus}>
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-base font-extrabold tracking-tight">
            {restaurant?.name ?? t('Restaurant')}
          </div>
          <div className="mt-1 truncate text-sm text-slate-300">{donation.description}</div>
        </div>
        <Badge tone={tone}>
          <FaClock />
          {label}
        </Badge>
      </CardHeader>
      <CardBody className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <div className="text-slate-400">{t('quantity')}</div>
            <div className="mt-1 font-semibold text-slate-100">{donation.quantityKg} kg</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <div className="text-slate-400">{t('expiry')}</div>
            <div
              className={cn('mt-1 font-extrabold tracking-tight', urgent ? 'text-rose-200' : 'text-slate-100')}
            >
              {timer.hhmmss}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <FaLocationDot /> {t('pickupLocationLabel')}
          </div>
          <div className="mt-1 text-xs text-slate-300">{donation.pickupAddress}</div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {donation.status === 'available' ? (
            <Button className="flex-1" leftIcon={<FaTruck />} onClick={onAccept}>
              {t('acceptPickup')}
            </Button>
          ) : donation.status === 'accepted' ? (
            <Button className="flex-1" onClick={onComplete}>
              {t('markComplete')}
            </Button>
          ) : (
            <Button className="flex-1" variant="secondary" disabled>
              {label}
            </Button>
          )}
          <Button variant="ghost" onClick={onFocus} aria-label="Focus on map">
            {t('map')}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

