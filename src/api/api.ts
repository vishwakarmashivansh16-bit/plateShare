import {
  apiAcceptDonation as mockAcceptDonation,
  apiAdvanceReservationStatus as mockAdvanceReservationStatus,
  apiCompleteDonation as mockCompleteDonation,
  apiCreateRestaurantListing as mockCreateRestaurantListing,
  apiDeleteListing as mockDeleteListing,
  apiExtendExpiry as mockExtendExpiry,
  apiGetConsumerListings as mockGetConsumerListings,
  apiGetImpact as mockGetImpact,
  apiGetNgoDonations as mockGetNgoDonations,
  apiGetReservation as mockGetReservation,
  apiGetRestaurantListings as mockGetRestaurantListings,
  apiReserveListing as mockReserveListing,
  apiUpdateRestaurantListing as mockUpdateRestaurantListing,
  apiRateRestaurant as mockRateRestaurant,
} from '@/mock/api';
import {
  backendGetConsumerListings,
  backendGetImpact,
  backendReserve,
  backendGetReservation,
  backendAcceptDonation,
  backendCompleteDonation,
} from '@/api/backend';
import type { DonationListing, FoodListing, Reservation } from '@/types';

const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true';

export async function apiGetConsumerListings() {
  if (!USE_BACKEND) return mockGetConsumerListings();
  return backendGetConsumerListings();
}

export async function apiCreateRestaurantListing(
  input: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'reservationsCount'>,
) {
  if (!USE_BACKEND) return mockCreateRestaurantListing(input);
  return mockCreateRestaurantListing(input);
}

export async function apiUpdateRestaurantListing(
  listingId: string,
  patch: Parameters<typeof mockUpdateRestaurantListing>[1],
) {
  if (!USE_BACKEND) return mockUpdateRestaurantListing(listingId, patch);
  return mockUpdateRestaurantListing(listingId, patch);
}

export async function apiExtendExpiry(listingId: string, minutes: number) {
  if (!USE_BACKEND) return mockExtendExpiry(listingId, minutes);
  return mockExtendExpiry(listingId, minutes);
}

export async function apiDeleteListing(listingId: string) {
  if (!USE_BACKEND) return mockDeleteListing(listingId);
  return mockDeleteListing(listingId);
}

export async function apiReserveListing(listingId: string, userId: string, quantity: number) {
  if (!USE_BACKEND) return mockReserveListing(listingId, userId, quantity);
  return backendReserve(listingId, quantity);
}

export async function apiGetReservation(reservationId: string): Promise<Reservation> {
  if (!USE_BACKEND) return mockGetReservation(reservationId);
  return backendGetReservation(reservationId);
}

export async function apiAdvanceReservationStatus(
  reservationId: string,
  nextStatus: Reservation['status'],
) {
  if (!USE_BACKEND) return mockAdvanceReservationStatus(reservationId, nextStatus);
  return mockAdvanceReservationStatus(reservationId, nextStatus);
}

export async function apiGetRestaurantListings(restaurantUserId: string) {
  if (!USE_BACKEND) return mockGetRestaurantListings(restaurantUserId);
  return mockGetRestaurantListings(restaurantUserId);
}

export async function apiGetImpact() {
  if (!USE_BACKEND) return mockGetImpact();
  return backendGetImpact();
}

export async function apiGetNgoDonations() {
  if (!USE_BACKEND) return mockGetNgoDonations();
  return mockGetNgoDonations();
}

export async function apiAcceptDonation(
  donationId: string,
  ngoId: string,
): Promise<DonationListing> {
  if (!USE_BACKEND) return mockAcceptDonation(donationId, ngoId);
  return backendAcceptDonation(donationId);
}

export async function apiCompleteDonation(donationId: string): Promise<DonationListing> {
  if (!USE_BACKEND) return mockCompleteDonation(donationId);
  return backendCompleteDonation(donationId);
}

export async function apiRateRestaurant(restaurantId: string, rating: number) {
  return mockRateRestaurant(restaurantId, rating);
}

