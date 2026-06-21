'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapContentProps {
  locations: Array<{
    id: number;
    petName: string;
    type: string;
    status: 'lost' | 'found' | 'adoption';
    latitude: number;
    longitude: number;
    imageUrl?: string;
  }>;
  height?: string;
}

const statusColors: Record<string, string> = {
  lost: '#d85b4a',      // coral
  found: '#5c8a6a',     // moss
  adoption: '#3e8e8c',  // sky
};

const petEmojis: Record<string, string> = {
  dog: '🐕',
  cat: '🐈',
  bird: '🐦',
  other: '🐾',
};

export default function MapContent({ locations, height = '500px' }: MapContentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Crear el mapa una sola vez (al montar). Recrearlo en cada cambio de
  // `locations` es lo que causaba el error "_leaflet_pos": el mapa se
  // destruía mientras Leaflet todavía tenía operaciones internas en curso.
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = L.map(mapContainer.current).setView([-8.127, -79.029], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Sincronizar los marcadores cada vez que cambian las ubicaciones, sin
  // tocar la instancia del mapa (conserva zoom/posición entre filtros).
  useEffect(() => {
    if (!map.current) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    const validLocations = locations.filter(
      (loc) => loc.latitude !== null && loc.longitude !== null && !isNaN(loc.latitude) && !isNaN(loc.longitude)
    );

    validLocations.forEach((location) => {
      if (!map.current) return;

      const color = statusColors[location.status];
      const emoji = petEmojis[location.type] || '🐾';

      const icon = L.divIcon({
        html: `
          <div style="
            background-color: ${color};
            color: white;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">
            ${emoji}
          </div>
        `,
        className: 'pet-marker',
        iconSize: [40, 40],
      });

      const marker = L.marker([location.latitude, location.longitude], { icon }).addTo(map.current);

      const statusLabel =
        location.status === 'lost'
          ? 'Perdido'
          : location.status === 'found'
            ? 'Encontrado'
            : 'Adopción';

      const popupContent = `
        <div style="max-width: 200px;">
          <h3 style="margin: 5px 0; font-weight: bold;">${location.petName}</h3>
          <p style="margin: 3px 0; color: #666;">Tipo: ${location.type}</p>
          <p style="margin: 3px 0; color: ${color}; font-weight: bold;">${statusLabel}</p>
          ${location.imageUrl ? `<img src="${location.imageUrl}" style="width: 100%; border-radius: 5px; margin-top: 5px;" />` : ''}
        </div>
      `;

      marker.bindPopup(popupContent);
      markersRef.current.push(marker);
    });

    if (markersRef.current.length > 0) {
      const group = L.featureGroup(markersRef.current);
      map.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [locations]);

  return <div ref={mapContainer} style={{ height, borderRadius: '8px' }} />;
}
