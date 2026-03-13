import { addMinutes, isBefore } from 'date-fns';
import { donationListingsSeed, foodListingsSeed, impactSeed, reservationsSeed, restaurants } from '@/mock/data';
import type { DonationListing, FoodListing, Reservation, ReservationStatus } from '@/types';

let foodListings: FoodListing[] = [...foodListingsSeed];
let reservations: Reservation[] = [...reservationsSeed];
let donations: DonationListing[] = [...donationListingsSeed];

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function refreshExpiry() {
  const now = new Date();
  foodListings = foodListings.map((l) => {
    const expired = isBefore(new Date(l.expiryAt), now);
    return expired && l.status === 'available' ? { ...l, status: 'expired' } : l;
  });
  donations = donations.map((d) => {
    const expired = isBefore(new Date(d.expiryAt), now);
    return expired && (d.status === 'available' || d.status === 'accepted')
      ? { ...d, status: 'expired' }
      : d;
  });
}

export async function apiGetConsumerListings() {
  refreshExpiry();
  await sleep(450);
  return { restaurants, listings: foodListings };
}

export async function apiCreateRestaurantListing(
  input: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'reservationsCount'>,
) {
  refreshExpiry();
  await sleep(600);
  const created: FoodListing = {
    ...input,
    id: `l_${Math.random().toString(16).slice(2)}`,
    createdAt: new Date().toISOString(),
    status: 'available',
    reservationsCount: 0,
  };
  foodListings = [created, ...foodListings];
  return created;
}

export async function apiUpdateRestaurantListing(
  listingId: string,
  patch: Partial<Pick<FoodListing, 'foodName' | 'category' | 'quantity' | 'discountedPrice' | 'originalPrice' | 'expiryAt' | 'pickupAddress' | 'pickupLocation'>>,
) {
  refreshExpiry();
  await sleep(450);
  const idx = foodListings.findIndex((l) => l.id === listingId);
  if (idx === -1) throw new Error('Listing not found');
  foodListings[idx] = { ...foodListings[idx], ...patch };
  return foodListings[idx];
}

export async function apiExtendExpiry(listingId: string, minutes: number) {
  refreshExpiry();
  await sleep(350);
  const listing = foodListings.find((l) => l.id === listingId);
  if (!listing) throw new Error('Listing not found');
  const next = addMinutes(new Date(listing.expiryAt), minutes).toISOString();
  listing.expiryAt = next;
  listing.status = 'available';
  return listing;
}

export async function apiDeleteListing(listingId: string) {
  await sleep(250);
  foodListings = foodListings.filter((l) => l.id !== listingId);
  return { ok: true };
}

export async function apiReserveListing(listingId: string, userId: string, quantity: number) {
  refreshExpiry();
  await sleep(500);
  const listing = foodListings.find((l) => l.id === listingId);
  if (!listing) throw new Error('Listing not found');
  if (listing.status !== 'available') throw new Error('Listing is not available');
  if (quantity <= 0) throw new Error('Quantity must be at least 1');
  if (listing.quantity < quantity) throw new Error('Not enough quantity available');

  listing.quantity -= quantity;
  listing.reservationsCount += 1;
  if (listing.quantity === 0) listing.status = 'sold_out';

  const nowIso = new Date().toISOString();
  const start = addMinutes(new Date(), 10);
  const end = addMinutes(start, 60); // Pickup window bound to 1 hour
  const res: Reservation = {
    id: `res_${Math.random().toString(16).slice(2)}`,
    listingId,
    userId,
    quantityReserved: quantity,
    pickupWindowStart: start.toISOString(),
    pickupWindowEnd: end.toISOString(),
    status: 'confirmed',
    timeline: [{ status: 'confirmed', at: nowIso }],
    contactPhone: restaurants.find((r) => r.id === listing.restaurantId)?.phone,
    chatHint: 'Pickup using the QR code at the counter.',
  };
  reservations = [res, ...reservations];
  return res;
}

export async function apiGetReservation(reservationId: string) {
  refreshExpiry();
  await sleep(350);
  const res = reservations.find((r) => r.id === reservationId);
  if (!res) throw new Error('Reservation not found');
  return res;
}

export async function apiAdvanceReservationStatus(reservationId: string, nextStatus: ReservationStatus) {
  refreshExpiry();
  await sleep(450);
  const idx = reservations.findIndex((r) => r.id === reservationId);
  if (idx === -1) throw new Error('Reservation not found');
  const updated: Reservation = {
    ...reservations[idx],
    status: nextStatus,
    timeline: [...reservations[idx].timeline, { status: nextStatus, at: new Date().toISOString() }],
  };
  reservations[idx] = updated;
  return updated;
}

export async function apiGetRestaurantListings(_restaurantUserId: string) {
  refreshExpiry();
  await sleep(450);
  return foodListings;
}

export async function apiGetImpact() {
  await sleep(350);
  return impactSeed;
}

export async function apiGetNgoDonations() {
  refreshExpiry();
  await sleep(450);
  return { restaurants, donations };
}

export async function apiAcceptDonation(donationId: string, ngoId: string) {
  refreshExpiry();
  await sleep(450);
  const idx = donations.findIndex((d) => d.id === donationId);
  if (idx === -1) throw new Error('Donation not found');
  if (donations[idx].status !== 'available') throw new Error('Donation not available');
  donations[idx] = { ...donations[idx], status: 'accepted', acceptedByNgoId: ngoId };
  return donations[idx];
}

export async function apiCompleteDonation(donationId: string) {
  refreshExpiry();
  await sleep(350);
  const idx = donations.findIndex((d) => d.id === donationId);
  if (idx === -1) throw new Error('Donation not found');
  donations[idx] = { ...donations[idx], status: 'completed' };
  return donations[idx];
}

export async function apiRateRestaurant(restaurantId: string, rating: number) {
  await sleep(300);
  const r = restaurants.find((x) => x.id === restaurantId);
  if (!r) throw new Error('Restaurant not found');
  const count = (r.ratingCount ?? 0) + 1;
  const avg = r.rating ?? 0;
  const newAvg = (avg * (count - 1) + Math.min(5, Math.max(1, rating))) / count;
  r.rating = Math.round(newAvg * 10) / 10;
  r.ratingCount = count;
  return r;
}

