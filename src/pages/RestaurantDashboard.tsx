import React, { useEffect, useMemo, useState } from 'react';
import { addMinutes, format } from 'date-fns';
import {
  FaChartLine,
  FaClockRotateLeft,
  FaPenToSquare,
  FaPlus,
  FaTrash,
} from 'react-icons/fa6';
import toast from 'react-hot-toast';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card, CardBody, CardHeader } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Label, Input, Select, HelperText } from '@/components/FormControls';
import { Modal } from '@/components/Modal';
import { SpinnerOverlay } from '@/components/SpinnerOverlay';
import { StatCard } from '@/components/StatCard';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';
import { useLocale } from '@/context/LocaleContext';
import type { FoodCategory, FoodListing } from '@/types';
import { FOOD_CATEGORIES } from '@/utils/constants';
import { formatCurrency, formatTimeFromNow } from '@/utils/format';

type ListingFormState = {
  foodName: string;
  category: FoodCategory;
  quantity: number;
  discountedPrice: number;
  originalPrice: number;
  expiryLocal: string; // datetime-local
  pickupAddress: string;
  lat: number;
  lng: number;
};

function makeDefaultForm(restaurant: { address: string; location: { lat: number; lng: number } } | undefined): ListingFormState {
  return {
    foodName: '',
    category: 'Prepared Meals',
    quantity: 4,
    discountedPrice: 149,
    originalPrice: 299,
    expiryLocal: toLocalDateTimeValue(addMinutes(new Date(), 180).toISOString()),
    pickupAddress: restaurant?.address ?? 'Pickup address',
    lat: restaurant?.location.lat ?? 23.1815,
    lng: restaurant?.location.lng ?? 79.9864,
  };
}

function toLocalDateTimeValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function fromLocalDateTimeValue(v: string) {
  return new Date(v).toISOString();
}

export function RestaurantDashboard() {
  const { user } = useAuth();
  const { t } = useLocale();
  const { restaurants, listings, createListing, updateListing, extendExpiry, deleteListing } =
    useAppData();

  const restaurant = restaurants[0]; // Demo: first restaurant
  const restaurantId = restaurant?.id ?? 'r_1';

  const myListings = useMemo(
    () => listings.filter((l) => l.restaurantId === restaurantId),
    [listings, restaurantId],
  );

  const [form, setForm] = useState<ListingFormState>(() => makeDefaultForm(restaurant));

  const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const editing = editId ? myListings.find((l) => l.id === editId) : null;

  useEffect(() => {
    if (!editing) return;
    setForm({
      foodName: editing.foodName,
      category: editing.category,
      quantity: editing.quantity,
      discountedPrice: editing.discountedPrice,
      originalPrice: editing.originalPrice,
      expiryLocal: toLocalDateTimeValue(editing.expiryAt),
      pickupAddress: editing.pickupAddress,
      lat: editing.pickupLocation.lat,
      lng: editing.pickupLocation.lng,
    });
  }, [editing]);

  useEffect(() => {
    if (editId !== null) return;
    setForm(makeDefaultForm(restaurant));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, restaurantId]);

  const analytics = useMemo(() => {
    const totalListings = myListings.length;
    const totalReserved = myListings.reduce((sum, l) => sum + l.reservationsCount, 0);
    const totalQuantityPosted = myListings.reduce((sum, l) => sum + l.quantity + l.reservationsCount, 0);
    const wastePreventedKg = Math.round(totalReserved * 0.7 * 10) / 10; // approx
    const moneyGenerated = myListings.reduce((sum, l) => sum + l.discountedPrice * l.reservationsCount, 0);
    const pendingPickups = myListings.filter((l) => l.status === 'available' && l.reservationsCount > 0).length;
    return { totalListings, totalReserved, totalQuantityPosted, wastePreventedKg, moneyGenerated, pendingPickups };
  }, [myListings]);

  const statusBadge = (s: FoodListing['status']) => {
    if (s === 'available') return <Badge tone="success">{t('Available')}</Badge>;
    if (s === 'expired') return <Badge tone="danger">{t('expired')}</Badge>;
    return <Badge tone="neutral">{t('soldOut')}</Badge>;
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-5">
        <StatCard label={t('foodPosted')} value={analytics.totalQuantityPosted.toLocaleString()} icon={<FaChartLine />} />
        <StatCard label={t('foodReserved')} value={analytics.totalReserved.toLocaleString()} icon={<FaChartLine />} helper={t('reservationsCount')} />
        <StatCard label={t('wastePrevented')} value={`${analytics.wastePreventedKg.toLocaleString()} kg`} icon={<FaChartLine />} helper={t('approximation')} />
        <StatCard label={t('moneyGenerated')} value={formatCurrency(analytics.moneyGenerated)} icon={<FaChartLine />} />
        <StatCard label={t('pendingPickups')} value={analytics.pendingPickups.toLocaleString()} icon={<FaChartLine />} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="relative">
          <SpinnerOverlay show={busy} />
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('foodUpload')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('foodUploadSub')}</p>
          </CardHeader>
          <CardBody>
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  setBusy(true);
                  await createListing({
                    restaurantId,
                    foodName: form.foodName.trim() || 'Untitled listing',
                    category: form.category,
                    quantity: Math.max(0, Number(form.quantity)),
                    discountedPrice: Number(form.discountedPrice),
                    originalPrice: Number(form.originalPrice),
                    expiryAt: fromLocalDateTimeValue(form.expiryLocal),
                    pickupAddress: form.pickupAddress.trim() || restaurant?.address || 'Pickup address',
                    pickupLocation: { lat: Number(form.lat), lng: Number(form.lng) },
                  });
                  setForm((s) => ({
                    ...s,
                    foodName: '',
                    quantity: 4,
                    discountedPrice: 8,
                    originalPrice: 18,
                    expiryLocal: toLocalDateTimeValue(addMinutes(new Date(), 180).toISOString()),
                  }));
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : t('failedToPublish'));
                } finally {
                  setBusy(false);
                }
              }}
            >
              <div className="sm:col-span-2">
                <Label htmlFor="foodName">{t('foodName')}</Label>
                <Input
                  id="foodName"
                  className="mt-2"
                  value={form.foodName}
                  onChange={(e) => setForm((s) => ({ ...s, foodName: e.target.value }))}
                  placeholder={t('placeholderFood')}
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">{t('category')}</Label>
                <Select
                  id="category"
                  className="mt-2"
                  value={form.category}
                  onChange={(e) => setForm((s) => ({ ...s, category: e.target.value as FoodCategory }))}
                >
                  {FOOD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t(c) || c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  className="mt-2"
                  type="number"
                  min={0}
                  value={form.quantity}
                  onChange={(e) => setForm((s) => ({ ...s, quantity: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label htmlFor="discounted">{t('discountedPrice')}</Label>
                <Input
                  id="discounted"
                  className="mt-2"
                  inputMode="decimal"
                  value={form.discountedPrice}
                  onChange={(e) => setForm((s) => ({ ...s, discountedPrice: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label htmlFor="original">{t('originalPrice')}</Label>
                <Input
                  id="original"
                  className="mt-2"
                  inputMode="decimal"
                  value={form.originalPrice}
                  onChange={(e) => setForm((s) => ({ ...s, originalPrice: Number(e.target.value) }))}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="expiry">{t('expiryTime')}</Label>
                <Input
                  id="expiry"
                  className="mt-2"
                  type="datetime-local"
                  value={form.expiryLocal}
                  onChange={(e) => setForm((s) => ({ ...s, expiryLocal: e.target.value }))}
                  required
                />
                <HelperText>{t('expires')} {format(new Date(fromLocalDateTimeValue(form.expiryLocal)), 'PPpp')}.</HelperText>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pickup">{t('pickupLocation')}</Label>
                <Input
                  id="pickup"
                  className="mt-2"
                  value={form.pickupAddress}
                  onChange={(e) => setForm((s) => ({ ...s, pickupAddress: e.target.value }))}
                  placeholder={t('address')}
                />
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="lat">{t('lat')}</Label>
                    <Input id="lat" className="mt-2" value={form.lat} onChange={(e) => setForm((s) => ({ ...s, lat: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <Label htmlFor="lng">{t('lng')}</Label>
                    <Input id="lng" className="mt-2" value={form.lng} onChange={(e) => setForm((s) => ({ ...s, lng: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>
              <div className="sm:col-span-2 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  {t('postingAs')} <span className="font-semibold text-slate-200">{user.name}</span>
                </div>
                <Button type="submit" leftIcon={<FaPlus />} loading={busy}>
                  {t('publishListing')}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-extrabold tracking-tight">{t('yourPostedFood')}</h2>
            <p className="mt-1 text-sm text-slate-300">{t('yourPostedSubFull')}</p>
          </CardHeader>
          <CardBody>
            {myListings.length === 0 ? (
              <EmptyState title={t('noListingsYet')} description={t('noListingsYetSubFull')} />
            ) : (
              <div className="overflow-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-900/40 text-xs uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-4 py-3">{t('food')}</th>
                      <th className="px-4 py-3">{t('qty')}</th>
                      <th className="px-4 py-3">{t('price')}</th>
                      <th className="px-4 py-3">{t('posted')}</th>
                      <th className="px-4 py-3">{t('reservations')}</th>
                      <th className="px-4 py-3">{t('status')}</th>
                      <th className="px-4 py-3">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {myListings.map((l) => (
                      <tr key={l.id} className="bg-slate-950/30">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-100">{l.foodName}</div>
                          <div className="text-xs text-slate-400">{l.category}</div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-100">{l.quantity}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-emerald-200">{formatCurrency(l.discountedPrice)}</div>
                          <div className="text-xs text-slate-400 line-through">{formatCurrency(l.originalPrice)}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-300">{formatTimeFromNow(l.createdAt)}</td>
                        <td className="px-4 py-3 font-semibold text-slate-100">{l.reservationsCount}</td>
                        <td className="px-4 py-3">{statusBadge(l.status)}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              leftIcon={<FaPenToSquare />}
                              onClick={() => setEditId(l.id)}
                            >
                              {t('edit')}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              leftIcon={<FaClockRotateLeft />}
                              onClick={async () => {
                                try {
                                  setBusy(true);
                                  await extendExpiry(l.id, 30);
                                } catch (err) {
                                  toast.error(err instanceof Error ? err.message : t('failedToExtend'));
                                } finally {
                                  setBusy(false);
                                }
                              }}
                            >
                              +30m
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              leftIcon={<FaTrash />}
                              onClick={() => setDeleteId(l.id)}
                            >
                              {t('delete')}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Modal
        open={Boolean(editId)}
        title={t('editListing')}
        description={t('updateFieldsSave')}
        onClose={() => {
          if (busy) return;
          setEditId(null);
        }}
        footer={
          <Button
            loading={busy}
            onClick={async () => {
              if (!editing) return;
              try {
                setBusy(true);
                await updateListing(editing.id, {
                  foodName: form.foodName.trim() || editing.foodName,
                  category: form.category,
                  quantity: Math.max(0, Number(form.quantity)),
                  discountedPrice: Number(form.discountedPrice),
                  originalPrice: Number(form.originalPrice),
                  expiryAt: fromLocalDateTimeValue(form.expiryLocal),
                  pickupAddress: form.pickupAddress.trim() || editing.pickupAddress,
                  pickupLocation: { lat: Number(form.lat), lng: Number(form.lng) },
                });
                setEditId(null);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : t('failedToUpdate'));
              } finally {
                setBusy(false);
              }
            }}
          >
            {t('saveChanges')}
          </Button>
        }
      >
        {editing ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>{t('foodName')}</Label>
              <Input
                className="mt-2"
                value={form.foodName || editing.foodName}
                onChange={(e) => setForm((s) => ({ ...s, foodName: e.target.value }))}
              />
            </div>
            <div>
              <Label>{t('category')}</Label>
              <Select className="mt-2" value={form.category} onChange={(e) => setForm((s) => ({ ...s, category: e.target.value as FoodCategory }))}>
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Quantity</Label>
              <Input className="mt-2" type="number" min={0} value={form.quantity} onChange={(e) => setForm((s) => ({ ...s, quantity: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>{t('discountedPrice')}</Label>
              <Input className="mt-2" value={form.discountedPrice} onChange={(e) => setForm((s) => ({ ...s, discountedPrice: Number(e.target.value) }))} />
            </div>
            <div>
              <Label>{t('originalPrice')}</Label>
              <Input className="mt-2" value={form.originalPrice} onChange={(e) => setForm((s) => ({ ...s, originalPrice: Number(e.target.value) }))} />
            </div>
            <div className="sm:col-span-2">
              <Label>{t('expiry')}</Label>
              <Input className="mt-2" type="datetime-local" value={form.expiryLocal} onChange={(e) => setForm((s) => ({ ...s, expiryLocal: e.target.value }))} />
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleteId)}
        title={t('deleteListingConfirm')}
        description={t('deleteListingDesc')}
        onClose={() => {
          if (busy) return;
          setDeleteId(null);
        }}
        footer={
          <Button
            variant="danger"
            loading={busy}
            onClick={async () => {
              if (!deleteId) return;
              try {
                setBusy(true);
                await deleteListing(deleteId);
                setDeleteId(null);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : t('failedToDelete'));
              } finally {
                setBusy(false);
              }
            }}
          >
            {t('delete')}
          </Button>
        }
      >
        <p className="text-sm text-slate-300">{t('repostLater')}</p>
      </Modal>
    </div>
  );
}

