'use client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function PetsMap() {
  return (
    <div className="w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden border border-gray-200 shadow-sm z-0">
      <MapContainer center={[-8.109, -79.021]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[-8.115, -79.025]} icon={icon}>
          <Popup>
            <div className="font-semibold">Perrito visto en el centro</div>
            <div className="text-gray-500 text-sm">Hace 2 horas</div>
          </Popup>
        </Marker>
        <Marker position={[-8.082, -79.015]} icon={icon}>
          <Popup>
            <div className="font-semibold">Gatito encontrado</div>
            <div className="text-gray-500 text-sm">El Porvenir, Trujillo</div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}