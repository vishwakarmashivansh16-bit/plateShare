import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { DonationCard } from '@/components/DonationCard';
import { EmptyState } from '@/components/EmptyState';
import { MapCard } from '@/components/maps/MapCard';
import { SmartMap } from '@/components/maps/SmartMap';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import { DEFAULT_CENTER } from '@/utils/constants';

export function NgoDashboard() {
  const { user } = useAuth();
  const { t } = useLocale();
  const { restaurants, donations, acceptDonation, completeDonation } = useAppData();

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const restaurantById = useMemo(() => new Map(restaurants.map((r) => [r.id, r])), [restaurants]);

  const available = donations.filter((d) => d.status === 'available');
  const accepted = donations.filter((d) => d.status === 'accepted' && d.acceptedByNgoId === user.id);
  const history = donations.filter((d) => d.status === 'completed' && d.acceptedByNgoId === user.id);

  const markers = useMemo(() => {
    return available.map((d) => ({
      id: d.id,
      position: d.pickupLocation,
      title: `${restaurantById.get(d.restaurantId)?.name ?? 'Restaurant'} donation`,
      emphasis: d.id === focusedId,
    }));
  }, [available, focusedId, restaurantById]);

  const mapState = { kind: 'ready' } as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4">
        <MapCard title={t('donationsNearYou')} state={mapState}>
          <SmartMap center={DEFAULT_CENTER} markers={markers} radiusKm={5} onMarkerClick={(id) => setFocusedId(id)} />
        </MapCard>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('availableDonations')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('availableDonationsSub')}</p>
          </CardHeader>
          <CardBody>
            {available.length === 0 ? (
              <EmptyState title={t('noDonations')} description={t('noDonationsSubRadius')} />
            ) : (
              <div className="grid gap-4">
                {available.map((d) => (
                  <DonationCard
                    key={d.id}
                    donation={d}
                    restaurant={restaurantById.get(d.restaurantId)}
                    onFocus={() => setFocusedId(d.id)}
                    onAccept={async () => {
                      try {
                        await acceptDonation(d.id);
                      } catch (e) {
                        toast.error(e instanceof Error ? e.message : 'Failed to accept');
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('acceptedPickups')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('acceptedPickupsSub')}</p>
          </CardHeader>
          <CardBody>
            {accepted.length === 0 ? (
              <EmptyState title={t('noAccepted')} description={t('noAcceptedSub')} />
            ) : (
              <div className="grid gap-4">
                {accepted.map((d) => (
                  <DonationCard
                    key={d.id}
                    donation={d}
                    restaurant={restaurantById.get(d.restaurantId)}
                    onComplete={async () => {
                      try {
                        await completeDonation(d.id);
                      } catch (e) {
                        toast.error(e instanceof Error ? e.message : 'Failed to complete');
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('history')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('historySub')}</p>
          </CardHeader>
          <CardBody>
            {history.length === 0 ? (
              <EmptyState title={t('noHistory')} description={t('noHistorySub')} />
            ) : (
              <div className="grid gap-3">
                {history.map((d) => (
                  <div key={d.id} className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                    <div className="text-sm font-extrabold tracking-tight text-slate-100">
                      {restaurantById.get(d.restaurantId)?.name ?? t('Restaurant')}
                    </div>
                    <div className="mt-1 text-sm text-slate-300">{d.description}</div>
                    <div className="mt-2 text-xs text-slate-400">{d.quantityKg} kg • {t('completed')}</div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

