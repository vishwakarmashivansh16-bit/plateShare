import axios from 'axios';
import type { DonationListing, FoodListing, Reservation, Restaurant } from '@/types';
import { DEFAULT_CENTER } from '@/utils/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

type BackendFoodListing = {
  id: string;
  restaurantId: string;
  foodName: string;
  quantity: number;
  price: number;
  expiryTime: string;
  restaurantAddress: string;
  lat: number;
  lng: number;
  status: string;
  createdAt: string;
};

type BackendNearbyFoodResponse = {
  results: Array<{
    listing: BackendFoodListing;
    distanceKm: number;
  }>;
};

type BackendImpactResponse = {
  totalMealsSaved: number;
  totalCo2ReducedKg: number;
  totalDonationsMade: number;
  totalWasteReducedKg: number;
  totalMoneySaved: number;
};

export async function backendGetConsumerListings(): Promise<{
  restaurants: Restaurant[];
  listings: FoodListing[];
}> {
  const { lat, lng } = DEFAULT_CENTER;

  const res = await http.get<BackendNearbyFoodResponse>('/food/nearby', {
    params: {
      lat,
      lng,
      radiusKm: 10,
      limit: 100,
    },
  });

  const byRestaurant = new Map<string, Restaurant>();

  const listings: FoodListing[] = res.data.results.map(({ listing }) => {
    if (!byRestaurant.has(listing.restaurantId)) {
      byRestaurant.set(listing.restaurantId, {
        id: listing.restaurantId,
        name: listing.restaurantAddress.split(',')[0] ?? 'Restaurant',
        address: listing.restaurantAddress,
        location: { lat: listing.lat, lng: listing.lng },
      });
    }

    const createdAt =
      (listing as any).createdAt && typeof (listing as any).createdAt === 'string'
        ? (listing as any).createdAt
        : listing.expiryTime;

    return {
      id: listing.id,
      restaurantId: listing.restaurantId,
      foodName: listing.foodName,
      category: 'Other',
      quantity: listing.quantity,
      discountedPrice: listing.price,
      originalPrice: listing.price,
      expiryAt: listing.expiryTime,
      pickupAddress: listing.restaurantAddress,
      pickupLocation: { lat: listing.lat, lng: listing.lng },
      createdAt,
      status: listing.status === 'reserved' ? 'sold_out' : (listing.status as any),
      reservationsCount: 0,
    };
  });

  const restaurants = Array.from(byRestaurant.values());

  return { restaurants, listings };
}

export async function backendGetImpact() {
  const res = await http.get<BackendImpactResponse>('/impact');
  return res.data;
}

// Placeholders for future full backend wiring.
export async function backendReserve(
  _listingId: string,
  _quantity: number,
): Promise<Reservation> {
  throw new Error('Real reservation API is not wired yet.');
}

export async function backendGetReservation(_reservationId: string): Promise<Reservation> {
  throw new Error('Real reservation API is not wired yet.');
}

export async function backendAcceptDonation(_donationId: string): Promise<DonationListing> {
  throw new Error('Real donation API is not wired yet.');
}

export async function backendCompleteDonation(_donationId: string): Promise<DonationListing> {
  throw new Error('Real donation API is not wired yet.');
}

