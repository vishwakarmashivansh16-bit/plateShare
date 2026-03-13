import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFilter, FaMagnifyingGlass, FaSliders } from 'react-icons/fa6';
import toast from 'react-hot-toast';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { FoodCard } from '@/components/FoodCard';
import { Label, Input, Select, HelperText } from '@/components/FormControls';
import { Modal } from '@/components/Modal';
import { SpinnerOverlay } from '@/components/SpinnerOverlay';
import { Skeleton } from '@/components/Skeleton';
import { MapCard } from '@/components/maps/MapCard';
import { SmartMap } from '@/components/maps/SmartMap';
import { useAppData } from '@/context/AppDataContext';
import { useFilters } from '@/context/FilterContext';
import { useLocale } from '@/context/LocaleContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useGeolocation } from '@/hooks/useGeolocation';
import { FOOD_CATEGORIES } from '@/utils/constants';
import { distanceKm } from '@/utils/geo';
import { clamp } from '@/utils/format';

export function ConsumerDashboard() {
  const { restaurants, listings, reserve, loading } = useAppData();
  const { consumer, setConsumer } = useFilters();
  const { t } = useLocale();
  const geo = useGeolocation();
  const nav = useNavigate();

  const debouncedSearch = useDebouncedValue(consumer.search, 250);

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [reserveId, setReserveId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const restaurantById = useMemo(() => {
    const m = new Map(restaurants.map((r) => [r.id, r]));
    return m;
  }, [restaurants]);

  const enriched = useMemo(() => {
    return listings
      .map((l) => {
        const dist = distanceKm(consumer.userLocation, l.pickupLocation);
        return { listing: l, dist };
      })
      .sort((a, b) => a.dist - b.dist);
  }, [consumer.userLocation, listings]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return enriched.filter(({ listing, dist }) => {
      if (dist > consumer.radiusKm) return false;
      if (listing.discountedPrice < consumer.priceMin || listing.discountedPrice > consumer.priceMax) return false;
      if (consumer.category !== 'All' && listing.category !== consumer.category) return false;
      if (!q) return true;
      const restaurantName = restaurantById.get(listing.restaurantId)?.name ?? '';
      return (
        listing.foodName.toLowerCase().includes(q) ||
        restaurantName.toLowerCase().includes(q) ||
        listing.category.toLowerCase().includes(q)
      );
    });
  }, [consumer.category, consumer.priceMax, consumer.priceMin, consumer.radiusKm, debouncedSearch, enriched, restaurantById]);

  const markers = useMemo(() => {
    return filtered.map(({ listing }) => ({
      id: listing.id,
      position: listing.pickupLocation,
      title: listing.foodName,
      emphasis: listing.id === focusedId,
    }));
  }, [filtered, focusedId]);

  const mapState = { kind: 'ready' } as const;

  const activeListing = reserveId ? listings.find((l) => l.id === reserveId) : null;

  // When geolocation succeeds, sync it into consumer filters so
  // distance calculations and the map center use the real GPS point.
  React.useEffect(() => {
    if (geo.status === 'granted' && geo.position) {
      setConsumer((s) => ({
        ...s,
        userLocation: geo.position!,
      }));
    }
  }, [geo.status, geo.position, setConsumer]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-3">
          <div className="relative flex-1">
            <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={consumer.search}
              onChange={(e) => setConsumer((s) => ({ ...s, search: e.target.value }))}
              placeholder={t('searchPlaceholder')}
              className="w-full rounded-xl border border-slate-700 bg-slate-800/80 py-3 pl-12 pr-4 text-slate-100 placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <Button size="lg" leftIcon={<FaMagnifyingGlass />}>
            {t('search')}
          </Button>
        </div>
        <MapCard title={t('nearbySurplus')} state={mapState}>
          <SmartMap
            center={consumer.userLocation}
            markers={markers}
            radiusKm={consumer.radiusKm}
            onMarkerClick={(id) => setFocusedId(id)}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              {geo.status === 'granted'
                ? t('usingGps')
                : t('usingDefaultLocation')}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                geo.request();
                if (geo.position) {
                  setConsumer((s) => ({
                    ...s,
                    userLocation: geo.position!,
                  }));
                }
              }}
              loading={geo.status === 'requesting'}
            >
              {t('useMyLocation')}
            </Button>
          </div>
        </MapCard>

        <Card>
          <CardHeader className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FaFilter className="text-slate-300" />
                <h2 className="text-sm font-extrabold tracking-tight">{t('filters')}</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">{t('filtersSub')}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<FaSliders />}
              onClick={() =>
                setConsumer((s) => ({
                  ...s,
                  search: '',
                  category: 'All',
                  priceMin: 0,
                  priceMax: 5000,
                  radiusKm: 5,
                }))
              }
            >
              Reset
            </Button>
          </CardHeader>
          <CardBody>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="search">{t('search')}</Label>
                <div className="relative mt-2">
                  <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <Input
                    id="search"
                    value={consumer.search}
                    onChange={(e) => setConsumer((s) => ({ ...s, search: e.target.value }))}
                    placeholder={t('searchPlaceholderFilter')}
                    className="pl-9"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="category">{t('category')}</Label>
                <Select
                  id="category"
                  className="mt-2"
                  value={consumer.category}
                  onChange={(e) => setConsumer((s) => ({ ...s, category: e.target.value as any }))}
                >
                  <option value="All">{t('all')}</option>
                  {FOOD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t(c) || c}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label>{t('distanceRadius')}: {consumer.radiusKm} {t('km')}</Label>
                <input
                  aria-label="Distance radius"
                  type="range"
                  min={1}
                  max={10}
                  value={consumer.radiusKm}
                  onChange={(e) => setConsumer((s) => ({ ...s, radiusKm: Number(e.target.value) }))}
                  className="mt-2 w-full accent-emerald-300"
                />
                <HelperText>{t('tipRadius')}</HelperText>
              </div>
              <div>
                <Label>{t('minPrice')}</Label>
                <Input
                  className="mt-2"
                  inputMode="decimal"
                  value={consumer.priceMin}
                  onChange={(e) =>
                    setConsumer((s) => ({
                      ...s,
                      priceMin: clamp(Number(e.target.value || 0), 0, s.priceMax),
                    }))
                  }
                />
              </div>
              <div>
                <Label>{t('maxPrice')}</Label>
                <Input
                  className="mt-2"
                  inputMode="decimal"
                  value={consumer.priceMax}
              onChange={(e) =>
                setConsumer((s) => ({
                  ...s,
                  priceMax: clamp(Number(e.target.value || 0), s.priceMin, 10000),
                }))
              }
                />
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">{t('listings')}</h2>
            <p className="mt-1 text-sm text-slate-300">
              {filtered.length} {filtered.length === 1 ? t('result') : t('results')} {t('within')} {consumer.radiusKm} {t('km')}
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={t('noListings')}
            description={t('noListingsDesc')}
            action={<Button variant="secondary" onClick={() => setConsumer((s) => ({ ...s, radiusKm: 6 }))}>{t('widenRadius')}</Button>}
          />
        ) : (
          <div className="grid gap-4">
            {loading ? (
              <>
                <Skeleton className="h-56 w-full rounded-2xl" />
                <Skeleton className="h-56 w-full rounded-2xl" />
                <Skeleton className="h-56 w-full rounded-2xl" />
              </>
            ) : (
              filtered.map(({ listing, dist }) => (
                <FoodCard
                  key={listing.id}
                  listing={listing}
                  restaurant={restaurantById.get(listing.restaurantId)}
                  distanceKm={dist}
                  onFocus={() => setFocusedId(listing.id)}
                  onReserve={() => {
                    setReserveId(listing.id);
                    setQty(1);
                  }}
                />
              ))
            )}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(reserveId)}
        title="Book food"
        description={activeListing ? `Choose quantity for “${activeListing.foodName}”.` : 'Choose quantity.'}
        onClose={() => {
          if (submitting) return;
          setReserveId(null);
        }}
        footer={
          <Button
            loading={submitting}
            onClick={async () => {
              if (!activeListing) return;
              try {
                setSubmitting(true);
                const res = await reserve(activeListing.id, qty);
                setReserveId(null);
                nav(`/reservation/${res.id}`);
              } catch (e) {
                toast.error(e instanceof Error ? e.message : t('failedToBook'));
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {t('confirmBooking')}
          </Button>
        }
      >
        <div className="relative space-y-3">
          <SpinnerOverlay show={submitting} />
          <div className="grid gap-2">
            <Label htmlFor="qty">{t('quantity')}</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              max={activeListing?.quantity ?? 1}
              value={qty}
              onChange={(e) => setQty(clamp(Number(e.target.value || 1), 1, activeListing?.quantity ?? 1))}
            />
            <HelperText>
              {t('available')}: <span className="font-semibold">{activeListing?.quantity ?? '—'}</span>
            </HelperText>
          </div>
        </div>
      </Modal>
    </div>
  );
}

