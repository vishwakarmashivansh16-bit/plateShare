import { useMemo } from 'react';
import { useLoadScript } from '@react-google-maps/api';

const LIBRARIES: ('places')[] = ['places'];

export function useGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const enabled = Boolean(apiKey);
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey ?? '',
    libraries: LIBRARIES,
  });

  return useMemo(
    () => ({
      enabled,
      isLoaded: enabled ? isLoaded : false,
      loadError: enabled ? loadError : null,
    }),
    [enabled, isLoaded, loadError],
  );
}

