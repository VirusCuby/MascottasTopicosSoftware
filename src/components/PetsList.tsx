'use client';

import { useState, useEffect } from 'react';
import PetCard from '@/components/PetCard';
import Map from '@/components/Map';
import { apiClient } from '@/lib/api-client';
import Select from '@/components/ui/Select';

interface PetsListProps {
  status?: string;
  title?: string;
}

export default function PetsList({ status, title }: PetsListProps) {
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');
  const [showMap, setShowMap] = useState(true);

  useEffect(() => {
    const fetchPets = async () => {
      try {
        setLoading(true);
        const response = await apiClient.getPets(0, 50, status, type);
        setPets(response.pets || []);
      } catch (error) {
        console.error('Error fetching pets:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPets();
  }, [status, type]);

  // Preparar datos para el mapa (solo mascotas con ubicación)
  const mapLocations = pets
    .filter((pet) => pet.location)
    .map((pet) => ({
      id: pet.id,
      petName: `${pet.type} - ${pet.primaryColor}`,
      type: pet.type,
      status: pet.status,
      latitude: pet.location.latitude,
      longitude: pet.location.longitude,
      imageUrl: pet.images?.[0]?.imageUrl,
    }));

  return (
    <div>
      {title && (
        <h1 className="text-3xl font-bold text-gray-900 mb-6">{title}</h1>
      )}

      <div className="mb-6 flex flex-col md:flex-row gap-4 max-w-sm">
        <Select
          name="type"
          label="Filtrar por tipo"
          value={type}
          onChange={(e) => setType(e.target.value)}
          options={[
            { label: 'Todos', value: '' },
            { label: 'Perro', value: 'dog' },
            { label: 'Gato', value: 'cat' },
            { label: 'Ave', value: 'bird' },
            { label: 'Otro', value: 'other' },
          ]}
        />
        {mapLocations.length > 0 && (
          <button
            onClick={() => setShowMap(!showMap)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              showMap
                ? 'bg-orange-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {showMap ? '📍 Ver Mapa' : '📋 Ver Listado'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full"></div>
        </div>
      ) : pets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No hay mascotas reportadas en este momento.</p>
        </div>
      ) : showMap && mapLocations.length > 0 ? (
        <div>
          <Map locations={mapLocations} height="600px" />
          <p className="text-sm text-gray-600 mt-4">
            Mostrando {mapLocations.length} de {pets.length} mascotas con ubicación
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <PetCard key={pet.id} {...pet} />
          ))}
        </div>
      )}
    </div>
  );
}
