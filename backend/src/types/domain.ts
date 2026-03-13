export type UserRole = 'user' | 'restaurant' | 'ngo';

export type ListingStatus = 'available' | 'reserved' | 'expired' | 'donated';
export type ReservationStatus = 'reserved' | 'ready' | 'completed' | 'cancelled';
export type DonationStatus = 'available' | 'accepted' | 'completed' | 'expired';

export type LatLng = { lat: number; lng: number };

export type PublicUser = {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  createdAt: string;
};

