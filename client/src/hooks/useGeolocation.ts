import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CAIRO } from '../lib/haversine';

export interface GeoState {
  lat: number;
  lng: number;
  /** true when geolocation was denied/unavailable → UI should say so. */
  usingDefault: boolean;
  ready: boolean;
}

/**
 * Asks for browser geolocation once.
 * Falls back to central Cairo if denied or unavailable.
 */
export function useGeolocation(): GeoState {
  const [state, setState] = useState<GeoState>({
    lat: DEFAULT_CAIRO.lat,
    lng: DEFAULT_CAIRO.lng,
    usingDefault: false,
    ready: false,
  });

  const load = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState((s) => ({ ...s, usingDefault: true, ready: true }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          usingDefault: false,
          ready: true,
        }),
      () =>
        setState((s) => ({ ...s, usingDefault: true, ready: true })),
      { timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return state;
}
