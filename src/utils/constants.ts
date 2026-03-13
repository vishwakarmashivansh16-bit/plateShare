import type { FoodCategory, LatLng } from '@/types';

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Bakery',
  'Prepared Meals',
  'Groceries',
  'Produce',
  'Dairy',
  'Beverages',
  'Other',
];

export const DEFAULT_CENTER: LatLng = {
  // Jabalpur, Madhya Pradesh
  lat: Number(import.meta.env.VITE_DEFAULT_MAP_LAT ?? 23.1815),
  lng: Number(import.meta.env.VITE_DEFAULT_MAP_LNG ?? 79.9864),
};

