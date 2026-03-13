import React, { createContext, useContext, useMemo, useState } from 'react';
import type { FoodCategory, LatLng } from '@/types';
import { DEFAULT_CENTER } from '@/utils/constants';

export type ConsumerFilters = {
  search: string;
  category: FoodCategory | 'All';
  priceMin: number;
  priceMax: number;
  radiusKm: number;
  userLocation: LatLng;
};

type FilterState = {
  consumer: ConsumerFilters;
  setConsumer: React.Dispatch<React.SetStateAction<ConsumerFilters>>;
};

const FilterContext = createContext<FilterState | null>(null);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [consumer, setConsumer] = useState<ConsumerFilters>({
    search: '',
    category: 'All',
    priceMin: 0,
    priceMax: 5000,
    radiusKm: 5,
    userLocation: DEFAULT_CENTER,
  });

  const value = useMemo<FilterState>(() => ({ consumer, setConsumer }), [consumer]);
  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters() {
  const ctx = useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}

