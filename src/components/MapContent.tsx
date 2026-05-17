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
  lost: '#ef4444',      // red
  found: '#22c55e',     // green
  adoption: '#3b82f6',  // blue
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

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Inicializar mapa
    map.current = L.map(mapContainer.current).setView([-8.127, -79.029], 13);

    // Agregar capa OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    // Filtrar ubicaciones válidas
    const validLocations = locations.filter(
      (loc) => loc.latitude !== null && loc.longitude !== null && !isNaN(loc.latitude) && !isNaN(loc.longitude)
    );

    // Agregar marcadores
    validLocations.forEach((location) => {
      if (map.current && location.latitude && location.longitude) {
        const color = statusColors[location.status];
        const emoji = petEmojis[location.type] || '🐾';

        // Crear icono personalizado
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

        const marker = L.marker([location.latitude, location.longitude], { icon }).addTo(
          map.current
        );

        // Popup con información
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
      }
    });

    // Ajustar vista a todos los marcadores
    if (validLocations.length > 0 && map.current) {
      const markers: L.Marker[] = [];
      validLocations.forEach((loc) => {
        if (loc.latitude && loc.longitude) {
          markers.push(L.marker([loc.latitude, loc.longitude]));
        }
      });

      if (markers.length > 0) {
        const group = new L.FeatureGroup(markers);
        map.current.fitBounds(group.getBounds().pad(0.1));
      }
    }

    return () => {
      // Limpiar mapa al desmontar
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [locations]);

  return <div ref={mapContainer} style={{ height, borderRadius: '8px' }} />;
}
