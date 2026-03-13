import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import type { DonationListing, FoodListing, Reservation, Restaurant } from '@/types';
import {
  apiAcceptDonation,
  apiAdvanceReservationStatus,
  apiCompleteDonation,
  apiCreateRestaurantListing,
  apiDeleteListing,
  apiExtendExpiry,
  apiGetConsumerListings,
  apiGetImpact,
  apiGetNgoDonations,
  apiGetReservation,
  apiGetRestaurantListings,
  apiReserveListing,
  apiUpdateRestaurantListing,
  apiRateRestaurant,
} from '@/api/api';
import { useAuth } from './AuthContext';

type Impact = {
  totalMealsSaved: number;
  totalCo2ReducedKg: number;
  totalDonationsMade: number;
  totalWasteReducedKg: number;
  totalMoneySaved: number;
};

type AppDataState = {
  loading: boolean;
  restaurants: Restaurant[];
  listings: FoodListing[];
  donations: DonationListing[];
  impact: Impact | null;
  refreshAll: () => Promise<void>;

  // Consumer
  reserve: (listingId: string, quantity: number) => Promise<Reservation>;

  // Restaurant
  createListing: (
    input: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'reservationsCount'>,
  ) => Promise<FoodListing>;
  updateListing: (listingId: string, patch: Parameters<typeof apiUpdateRestaurantListing>[1]) => Promise<FoodListing>;
  extendExpiry: (listingId: string, minutes: number) => Promise<FoodListing>;
  deleteListing: (listingId: string) => Promise<void>;

  // Reservation
  getReservation: (reservationId: string) => Promise<Reservation>;
  advanceReservation: (reservationId: string, next: Reservation['status']) => Promise<Reservation>;

  // NGO
  acceptDonation: (donationId: string) => Promise<DonationListing>;
  completeDonation: (donationId: string) => Promise<DonationListing>;

  // Rating (after delivery)
  rateRestaurant: (restaurantId: string, rating: number) => Promise<void>;
};

const AppDataContext = createContext<AppDataState | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [donations, setDonations] = useState<DonationListing[]>([]);
  const [impact, setImpact] = useState<Impact | null>(null);

  const refreshAll = async () => {
    setLoading(true);
    const [consumer, imp, ngo] = await Promise.all([
      apiGetConsumerListings(),
      apiGetImpact(),
      apiGetNgoDonations(),
    ]);
    setRestaurants(consumer.restaurants);
    setListings(consumer.listings);
    setImpact(imp);
    setDonations(ngo.donations);
    setLoading(false);
  };

  useEffect(() => {
    // Initial hydrate
    refreshAll().catch((e) => {
      toast.error(e instanceof Error ? e.message : 'Failed to load data');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reserve: AppDataState['reserve'] = async (listingId, quantity) => {
    const res = await apiReserveListing(listingId, user.id, quantity);
    toast.success('Reservation confirmed');
    await refreshAll();
    return res;
  };

  const createListing: AppDataState['createListing'] = async (input) => {
    const created = await apiCreateRestaurantListing(input);
    toast.success('Listing published');
    const next = await apiGetRestaurantListings(user.id);
    setListings(next);
    return created;
  };

  const updateListing: AppDataState['updateListing'] = async (listingId, patch) => {
    const updated = await apiUpdateRestaurantListing(listingId, patch);
    toast.success('Listing updated');
    const next = await apiGetRestaurantListings(user.id);
    setListings(next);
    return updated;
  };

  const extendExpiry: AppDataState['extendExpiry'] = async (listingId, minutes) => {
    const updated = await apiExtendExpiry(listingId, minutes);
    toast.success('Expiry extended');
    const next = await apiGetRestaurantListings(user.id);
    setListings(next);
    return updated;
  };

  const deleteListing: AppDataState['deleteListing'] = async (listingId) => {
    await apiDeleteListing(listingId);
    toast.success('Listing deleted');
    const next = await apiGetRestaurantListings(user.id);
    setListings(next);
  };

  const getReservation: AppDataState['getReservation'] = async (reservationId) => {
    return await apiGetReservation(reservationId);
  };

  const advanceReservation: AppDataState['advanceReservation'] = async (reservationId, next) => {
    const updated = await apiAdvanceReservationStatus(reservationId, next);
    toast.success('Status updated');
    return updated;
  };

  const acceptDonation: AppDataState['acceptDonation'] = async (donationId) => {
    const updated = await apiAcceptDonation(donationId, user.id);
    toast.success('Pickup request accepted');
    const ngo = await apiGetNgoDonations();
    setDonations(ngo.donations);
    return updated;
  };

  const completeDonation: AppDataState['completeDonation'] = async (donationId) => {
    const updated = await apiCompleteDonation(donationId);
    toast.success('Donation marked complete');
    const ngo = await apiGetNgoDonations();
    setDonations(ngo.donations);
    return updated;
  };

  const rateRestaurant: AppDataState['rateRestaurant'] = async (restaurantId, rating) => {
    await apiRateRestaurant(restaurantId, rating);
    toast.success('Thanks for your rating!');
    await refreshAll();
  };

  const value = useMemo<AppDataState>(
    () => ({
      loading,
      restaurants,
      listings,
      donations,
      impact,
      refreshAll,
      reserve,
      createListing,
      updateListing,
      extendExpiry,
      deleteListing,
      getReservation,
      advanceReservation,
      acceptDonation,
      completeDonation,
      rateRestaurant,
    }),
    [loading, restaurants, listings, donations, impact, user.id],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}

