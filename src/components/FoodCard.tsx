import React from 'react';
import { FaClock, FaLocationDot, FaStar, FaTag } from 'react-icons/fa6';
import type { FoodListing, Restaurant } from '@/types';
import { useLocale } from '@/context/LocaleContext';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/utils/cn';
import { Card, CardBody, CardHeader } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { Price } from './Price';

export function FoodCard({
  listing,
  restaurant,
  distanceKm,
  onReserve,
  onFocus,
}: {
  listing: FoodListing;
  restaurant: Restaurant | undefined;
  distanceKm?: number;
  onReserve?: () => void;
  onFocus?: () => void;
}) {
  const { t } = useLocale();
  const timer = useCountdown(listing.expiryAt);

  const statusTone =
    listing.status === 'available'
      ? timer.isUrgent
        ? 'danger'
        : 'success'
      : listing.status === 'expired'
        ? 'danger'
        : 'neutral';

  const statusText =
    listing.status === 'available'
      ? timer.isUrgent
        ? t('urgent')
        : t('Available')
      : listing.status === 'expired'
        ? t('expired')
        : t('soldOut');

  return (
    <Card className="transition hover:border-slate-700" onMouseEnter={onFocus}>
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-base font-extrabold tracking-tight">{listing.foodName}</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="truncate text-sm text-slate-300">{restaurant?.name ?? t('Restaurant')}</span>
            {restaurant?.rating != null && (
              <span className="flex items-center gap-0.5 text-xs text-amber-400">
                <FaStar className="h-3.5 w-3.5 fill-current" />
                {restaurant.rating}
              </span>
            )}
          </div>
        </div>
        <Badge tone={statusTone}>
          <FaClock />
          {statusText}
        </Badge>
      </CardHeader>
      <CardBody className="space-y-3">
        <Price discounted={listing.discountedPrice} original={listing.originalPrice} />

        <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <div className="flex items-center gap-2 text-slate-400">
              <FaTag />
              {t('categoryLabel')}
            </div>
            <div className="mt-1 font-semibold text-slate-100">{t(listing.category) || listing.category}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
            <div className="text-slate-400">{t('qtyAvailable')}</div>
            <div className="mt-1 font-semibold text-slate-100">{listing.quantity}</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-400">
              <FaLocationDot />
              {distanceKm !== undefined ? `${distanceKm.toFixed(1)} ${t('km')}` : t('nearby')}
            </div>
            <div
              className={cn(
                'font-extrabold tracking-tight',
                timer.isUrgent ? 'text-rose-200' : 'text-slate-100',
                timer.isExpired ? 'text-rose-200' : '',
              )}
              aria-label="Time until expiry"
              title="Time until expiry"
            >
              {timer.isExpired ? '00:00:00' : timer.hhmmss}
            </div>
          </div>
          <div className="mt-1 text-xs text-slate-400">{listing.pickupAddress}</div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            className="flex-1"
            onClick={onReserve}
            disabled={listing.status !== 'available' || listing.quantity <= 0}
          >
            {t('bookFood')}
          </Button>
          <Button variant="ghost" onClick={onFocus} aria-label="Focus on map">
            {t('map')}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

