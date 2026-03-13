import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { format } from 'date-fns';
import { FaCheck, FaCircle, FaClock, FaPhone, FaQrcode, FaStar } from 'react-icons/fa6';
import toast from 'react-hot-toast';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { SpinnerOverlay } from '@/components/SpinnerOverlay';
import { useAppData } from '@/context/AppDataContext';
import { useLocale } from '@/context/LocaleContext';
import type { ReservationStatus } from '@/types';

const ORDER: ReservationStatus[] = ['confirmed', 'ready', 'completed'];

export function ReservationPage() {
  const { reservationId } = useParams();
  const { t } = useLocale();
  const label = (s: ReservationStatus) => {
    if (s === 'confirmed') return t('confirmed');
    if (s === 'ready') return t('readyForPickup');
    return t('completed');
  };
  const { restaurants, listings, getReservation, advanceReservation, rateRestaurant } = useAppData();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rated, setRated] = useState(false);
  const [rating, setRating] = useState(0);
  const [reservation, setReservation] = useState<Awaited<ReturnType<typeof getReservation>> | null>(null);

  useEffect(() => {
    const id = reservationId;
    if (!id) return;
    setLoading(true);
    getReservation(id)
      .then((r) => setReservation(r))
      .catch((e) => toast.error(e instanceof Error ? e.message : t('failedToLoad')))
      .finally(() => setLoading(false));
  }, [getReservation, reservationId, t]);

  const listing = useMemo(() => {
    if (!reservation) return null;
    return listings.find((l) => l.id === reservation.listingId) ?? null;
  }, [listings, reservation]);

  const restaurant = useMemo(() => {
    if (!listing) return null;
    return restaurants.find((r) => r.id === listing.restaurantId) ?? null;
  }, [listing, restaurants]);

  const nextStatus = useMemo(() => {
    if (!reservation) return null;
    const idx = ORDER.indexOf(reservation.status);
    return idx === -1 || idx === ORDER.length - 1 ? null : ORDER[idx + 1];
  }, [reservation]);

  const isCompleted = reservation?.status === 'completed';

  if (!reservationId) {
    return <EmptyState title={t('missingBooking')} description={t('missingBookingSub')} />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <Card className="relative">
        <SpinnerOverlay show={loading || busy} label={loading ? t('loadingBooking') : t('updating')} />
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">Booking</h1>
              <p className="mt-1 text-sm text-slate-300">
                Show this QR code at pickup for verification.
              </p>
            </div>
            <Badge tone={reservation?.status === 'completed' ? 'success' : 'info'}>
              <FaClock /> {reservation ? label(reservation.status) : '—'}
            </Badge>
          </div>
        </CardHeader>
        <CardBody className="space-y-4">
          {!reservation || !listing ? (
            <EmptyState title={t('bookingNotFound')} description={t('bookingNotFoundSub')} />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('food')}</div>
                  <div className="mt-1 text-base font-extrabold tracking-tight text-slate-100">{listing.foodName}</div>
                  <div className="mt-1 text-sm text-slate-300">{restaurant?.name ?? t('Restaurant')}</div>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('pickupWindow')}</div>
                  <div className="mt-1 text-sm font-semibold text-slate-100">
                    {format(new Date(reservation.pickupWindowStart), 'p')} – {format(new Date(reservation.pickupWindowEnd), 'p')}
                  </div>
                  <div className="mt-1 text-sm text-slate-300">{listing.pickupAddress}</div>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('quantity')}</div>
                  <div className="mt-1 text-2xl font-extrabold tracking-tight text-slate-100">
                    {reservation.quantityReserved}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('contact')}</div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-200">
                    <FaPhone className="text-slate-400" />
                    <span>{reservation.contactPhone ?? t('askAtCounter')}</span>
                  </div>
                  {reservation.chatHint ? (
                    <div className="mt-2 text-xs text-slate-400">{reservation.chatHint}</div>
                  ) : null}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <div className="flex items-center gap-2">
                  <FaQrcode className="text-slate-300" />
                  <div className="text-sm font-extrabold tracking-tight">{t('pickupQr')}</div>
                </div>
                <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                  <div className="rounded-2xl bg-white p-3">
                    <QRCodeCanvas value={`plateshare:${reservation.id}`} size={148} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('bookingCode')}</div>
                    <div className="mt-1 break-all rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200">
                      {reservation.id}
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      Staff can scan this code to confirm pickup.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                <div className="text-sm font-extrabold tracking-tight">{t('pickupStatus')}</div>
                <div className="mt-4 space-y-3">
                  {ORDER.map((s) => {
                    const hit = reservation.timeline.find((t) => t.status === s);
                    const done = Boolean(hit);
                    const active = reservation.status === s;
                    return (
                      <div key={s} className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {done ? (
                            <div className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/25">
                              <FaCheck />
                            </div>
                          ) : (
                            <div className="grid h-7 w-7 place-items-center rounded-xl bg-slate-900/60 text-slate-400 ring-1 ring-slate-700/60">
                              <FaCircle className="text-[10px]" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-semibold text-slate-100">
                              {label(s)}{' '}
                              {active && !done ? <span className="text-xs text-slate-400">({t('current')})</span> : null}
                            </div>
                            <div className="text-xs text-slate-400">
                              {hit ? format(new Date(hit.at), 'PP p') : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {isCompleted && restaurant && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="text-sm font-extrabold tracking-tight">{t('rateExperience')}</div>
                  <p className="mt-1 text-xs text-slate-400">{t('rateQuestion')} {restaurant.name}?</p>
                  {rated ? (
                    <p className="mt-2 text-sm text-emerald-400">{t('thanksRating')}</p>
                  ) : (
                    <div className="mt-3 flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={async () => {
                            setRating(r);
                            try {
                              setBusy(true);
                              await rateRestaurant(restaurant.id, r);
                              setRated(true);
                            } catch (e) {
                              toast.error(e instanceof Error ? e.message : t('failed'));
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className={`rounded-lg p-2 transition ${
                            rating >= r ? 'text-amber-400' : 'text-slate-500 hover:text-amber-400/80'
                          }`}
                        >
                          <FaStar className="h-6 w-6 fill-current" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="flex-1"
                  disabled={!nextStatus}
                  loading={busy}
                  onClick={async () => {
                    if (!nextStatus) return;
                    try {
                      setBusy(true);
                      const updated = await advanceReservation(reservation.id, nextStatus);
                      setReservation(updated);
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : t('failedToUpdateStatus'));
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {nextStatus ? `${t('advanceTo')} "${label(nextStatus)}"` : t('completed')}
                </Button>
                <Button
                  variant="secondary"
                  className="sm:w-48"
                  onClick={() => navigator.clipboard.writeText(reservation.id).then(() => toast.success(t('codeCopied')))}
                >
                  {t('copyCode')}
                </Button>
              </div>
            </>
          )}
        </CardBody>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('quickTips')}</h2>
          </CardHeader>
          <CardBody className="space-y-3 text-sm text-slate-300">
            <p>{t('tip1')}</p>
            <p>{t('tip2')}</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
