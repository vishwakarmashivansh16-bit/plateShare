import React from 'react';
import type { LatLng } from '@/types';
import { useLocale } from '@/context/LocaleContext';

export type SmartMapMarker = {
  id: string;
  position: LatLng;
  title: string;
  emphasis?: boolean;
};

export function SmartMap({
  center,
  markers,
  radiusKm,
  onMarkerClick,
}: {
  center: LatLng;
  markers: SmartMapMarker[];
  radiusKm?: number;
  onMarkerClick?: (id: string) => void;
}) {
  const { t } = useLocale();

  const lat = Number(center?.lat) || 23.1815;
  const lng = Number(center?.lng) || 79.9864;

  // Approximate bounding box based on requested radius so the map
  // feels similar to delivery apps (showing your area).
  const effectiveRadiusKm = radiusKm && radiusKm > 0 ? radiusKm : 5;
  const latDelta = effectiveRadiusKm / 111; // ~111km per degree latitude
  const lngDelta = effectiveRadiusKm / (111 * Math.cos((lat * Math.PI) / 180) || 1);

  const bbox = [
    lng - lngDelta,
    lat - latDelta,
    lng + lngDelta,
    lat + latDelta,
  ].join(',');

  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  const openUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=13`;

  return (
    <div className="relative h-full min-h-[280px] w-full overflow-hidden rounded-2xl" style={{ minHeight: 300 }}>
      <iframe
        title="Map"
        src={embedUrl}
        className="h-full w-full border-0 rounded-2xl"
        style={{ minHeight: 300 }}
      />
      {markers.length > 0 && (
        <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-slate-700/80 bg-slate-950/95 p-3 backdrop-blur">
          <div className="mb-2 text-xs font-semibold text-slate-300">
            {t('foodLocations')} ({markers.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {markers.slice(0, 6).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onMarkerClick?.(m.id)}
                className="rounded-lg border border-slate-600 bg-slate-800/80 px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                {m.title}
              </button>
            ))}
          </div>
        </div>
      )}
      <a
        href={openUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-2 right-2 rounded-lg border border-slate-600 bg-slate-950/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
      >
        {t('openInOsm')}
      </a>
    </div>
  );
}

