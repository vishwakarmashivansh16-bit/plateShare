import { useEffect, useState } from 'react';
import type { LatLng } from '@/types';

type GeoStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'error';

type Options = {
  enableHighAccuracy?: boolean;
  timeoutMs?: number;
  maximumAgeMs?: number;
};

export function useGeolocation(options: Options = {}) {
  const [status, setStatus] = useState<GeoStatus>('idle');
  const [position, setPosition] = useState<LatLng | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = () => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setError('Geolocation is not supported on this device.');
      return;
    }

    setStatus('requesting');
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus('granted');
      },
      (err) => {
        setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error');
        setError(err.message || 'Unable to fetch current location.');
      },
      {
        enableHighAccuracy: options.enableHighAccuracy ?? true,
        timeout: options.timeoutMs ?? 8000,
        maximumAge: options.maximumAgeMs ?? 60_000,
      },
    );
  };

  // Don't auto-request; caller decides when to ask for location.
  // We only expose the imperative request() function.

  return { status, position, error, request };
}

