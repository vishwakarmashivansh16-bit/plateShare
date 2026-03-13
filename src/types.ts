export type UserRole = 'consumer' | 'restaurant' | 'ngo';

export type FoodCategory =
  | 'Bakery'
  | 'Prepared Meals'
  | 'Groceries'
  | 'Produce'
  | 'Dairy'
  | 'Beverages'
  | 'Other';

export type ListingStatus = 'available' | 'expired' | 'sold_out';

export type ReservationStatus = 'confirmed' | 'ready' | 'completed';

export type DonationStatus = 'available' | 'accepted' | 'completed' | 'expired';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  location: LatLng;
  phone?: string;
  rating?: number; // 1–5 avg from user ratings
  ratingCount?: number;
}

export interface FoodListing {
  id: string;
  restaurantId: string;
  foodName: string;
  category: FoodCategory;
  quantity: number;
  discountedPrice: number;
  originalPrice: number;
  expiryAt: string; // ISO
  pickupAddress: string;
  pickupLocation: LatLng;
  createdAt: string; // ISO
  status: ListingStatus;
  reservationsCount: number;
}

export interface Reservation {
  id: string;
  listingId: string;
  userId: string;
  quantityReserved: number;
  pickupWindowStart: string; // ISO
  pickupWindowEnd: string; // ISO
  status: ReservationStatus;
  timeline: Array<{ status: ReservationStatus; at: string }>;
  contactPhone?: string;
  chatHint?: string;
}

export interface DonationListing {
  id: string;
  restaurantId: string;
  description: string;
  quantityKg: number;
  expiryAt: string; // ISO
  pickupAddress: string;
  pickupLocation: LatLng;
  status: DonationStatus;
  acceptedByNgoId?: string;
  createdAt: string;
}

export interface User {
  id: string;
  role: UserRole;
  name: string;
}

