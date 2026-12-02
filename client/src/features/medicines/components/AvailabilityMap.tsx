import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { AvailabilityRow } from '../../../services/medicineService';

// Leaflet's default marker icons break under bundlers — point them at the CDN.
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Props {
  rows: AvailabilityRow[];
  center: [number, number];
}

/** OpenStreetMap view of the pharmacies that stock the medicine. */
export function AvailabilityMap({ rows, center }: Props) {
  return (
    <div className="h-80 rounded-lg overflow-hidden ring-1 ring-gray-200 dark:ring-gray-700">
      <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {rows.map((r) => (
          <Marker key={r.pharmacy.id} position={[r.pharmacy.lat, r.pharmacy.lng]}>
            <Popup>
              <strong>{r.pharmacy.nameEn}</strong>
              <br />
              {r.price} EGP · {r.quantity} left
              <br />
              {r.distanceKm} km
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
