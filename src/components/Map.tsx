'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

interface MapProps {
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

// Dynamic import del mapa para evitar errores de SSR
const MapContent = dynamic(() => import('./MapContent'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center rounded-lg bg-gray-100" style={{ height: '500px' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-2"></div>
        <p className="text-gray-600">Cargando mapa...</p>
      </div>
    </div>
  ),
});

export default function Map({ locations, height = '500px' }: MapProps) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center rounded-lg bg-gray-100" style={{ height }}>
          <p className="text-gray-600">Cargando mapa...</p>
        </div>
      }
    >
      <MapContent locations={locations} height={height} />
    </Suspense>
  );
}
