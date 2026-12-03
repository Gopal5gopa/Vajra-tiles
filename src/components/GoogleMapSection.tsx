import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { CompanyProfile } from '../types/vajra';

interface GoogleMapSectionProps {
  profile: CompanyProfile;
  heightClass?: string;
}

const VajraMapPin: React.FC<{ profile: CompanyProfile }> = ({ profile }) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const position = {
    lat: Number.isFinite(profile.mapsLat) ? profile.mapsLat : 20.5937,
    lng: Number.isFinite(profile.mapsLng) ? profile.mapsLng : 78.9629,
  };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={profile.mapsLabel || profile.companyName}
      >
        <Pin
          background="#0E2A8C"
          borderColor="#FACC15"
          glyphColor="#FACC15"
          scale={1.2}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={220}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900">
            <p className="font-display text-sm font-bold text-[#0E2A8C]">
              {profile.brandName || 'VAJRA'}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-700">
              {profile.mapsLabel || profile.companyName}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {profile.district}, {profile.state} — {profile.pinCode}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const GoogleMapSection: React.FC<GoogleMapSectionProps> = ({
  profile,
  heightClass = 'h-[360px]',
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const center = {
    lat: Number.isFinite(profile.mapsLat) ? profile.mapsLat : 12.0038,
    lng: Number.isFinite(profile.mapsLng) ? profile.mapsLng : 77.3963,
  };
  const initialZoom = center.lat === 20.5937 && center.lng === 78.9629 ? 5 : 14;

  const directionsHref =
    profile.mapsUrl && /^https?:\/\//i.test(profile.mapsUrl)
      ? profile.mapsUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${center.lat},${center.lng}`
        )}`;

  if (!apiKey) {
    return (
      <div
        className={`${heightClass} flex w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center`}
      >
        <MapPin className="h-8 w-8 text-[#0E2A8C]" aria-hidden="true" />
        <p className="mt-3 font-display text-base font-bold text-slate-900">
          {profile.mapsLabel || 'VAJRA Facility Location'}
        </p>
        <p className="mt-1 max-w-sm text-sm text-slate-600">
          {profile.fullAddress}, {profile.district}, {profile.state} — {profile.pinCode}
        </p>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0E2A8C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1338BE] transition-colors"
        >
          Open in Google Maps
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className={`${heightClass} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100`}
        data-testid="google-map-container"
      >
        <APIProvider apiKey={apiKey} libraries={['marker']}>
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={center}
            center={center}
            defaultZoom={initialZoom}
            zoom={initialZoom}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          >
            <VajraMapPin profile={profile} />
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Coordinates:{' '}
          <span className="font-mono tabular-nums text-slate-800">
            {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
          </span>
        </span>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-[#0E2A8C] hover:underline"
        >
          View on Google Maps
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};

interface AdminLocationPickerProps {
  lat: number;
  lng: number;
  label?: string;
  onChangeCoordinates: (nextLat: number, nextLng: number) => void;
}

export const AdminLocationPicker: React.FC<AdminLocationPickerProps> = ({
  lat,
  lng,
  label,
  onChangeCoordinates,
}) => {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const safeLat = Number.isFinite(lat) ? lat : 12.0038;
  const safeLng = Number.isFinite(lng) ? lng : 77.3963;
  const center = { lat: safeLat, lng: safeLng };

  if (!apiKey) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        Google Maps interactive pin picker requires <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code>. You can still edit latitude and longitude numbers directly above.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700">
          Interactive Rooftop Pin Picker (click anywhere on map or drag pin)
        </p>
        <span className="font-mono text-xs text-slate-600 tabular-nums">
          {safeLat.toFixed(6)}, {safeLng.toFixed(6)}
        </span>
      </div>
      <div className="h-[280px] w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
        <APIProvider apiKey={apiKey} libraries={['marker']}>
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={center}
            center={center}
            defaultZoom={15}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            onClick={(ev) => {
              const pt = ev.detail.latLng;
              if (pt) {
                onChangeCoordinates(Number(pt.lat.toFixed(6)), Number(pt.lng.toFixed(6)));
              }
            }}
          >
            <AdvancedMarker
              position={center}
              draggable
              title={label || 'VAJRA Location Pin'}
              onDragEnd={(ev) => {
                const pt = ev.latLng;
                if (pt) {
                  onChangeCoordinates(Number(pt.lat().toFixed(6)), Number(pt.lng().toFixed(6)));
                }
              }}
            >
              <Pin background="#0E2A8C" borderColor="#FACC15" glyphColor="#FACC15" scale={1.15} />
            </AdvancedMarker>
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
};
