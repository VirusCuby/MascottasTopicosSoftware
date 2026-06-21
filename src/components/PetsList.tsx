'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { List, MapIcon, PawPrint } from 'lucide-react';
import PetCard from '@/components/PetCard';
import Map from '@/components/Map';
import { apiClient } from '@/lib/api-client';
import Select from '@/components/ui/Select';
import type { Pet } from '@/types/pet';

interface PetsListProps {
  status?: string;
  title?: string;
}

export default function PetsList({ status, title }: PetsListProps) {
  const router = useRouter();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');
  const [showMap, setShowMap] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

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

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) return;

    const fetchFavorites = async () => {
      const response = await apiClient.getFavorites();
      if (response.data) {
        setFavoriteIds(new Set(response.data.map((pet: Pet) => pet.id)));
      }
    };
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (petId: number) => {
    if (!localStorage.getItem('auth_token')) {
      toast.error('Inicia sesión para guardar favoritos');
      router.push('/login');
      return;
    }

    const isFavorited = favoriteIds.has(petId);
    // Optimista: refleja el cambio antes de confirmar con el servidor
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isFavorited) next.delete(petId);
      else next.add(petId);
      return next;
    });

    try {
      if (isFavorited) {
        await apiClient.removeFavorite(petId);
      } else {
        await apiClient.addFavorite(petId);
        toast.success('Agregado a favoritos');
      }
    } catch (err) {
      // Revertir si falló
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (isFavorited) next.add(petId);
        else next.delete(petId);
        return next;
      });
      toast.error('No se pudo actualizar favoritos');
      console.error(err);
    }
  };

  // Preparar datos para el mapa (solo mascotas con ubicación geocodificada)
  const mapLocations = pets
    .filter((pet) => pet.location?.latitude != null && pet.location?.longitude != null)
    .map((pet) => ({
      id: pet.id,
      petName: `${pet.type} - ${pet.primaryColor}`,
      type: pet.type,
      status: pet.status as 'lost' | 'found' | 'adoption',
      latitude: pet.location!.latitude as number,
      longitude: pet.location!.longitude as number,
      imageUrl: pet.images?.[0]?.imageUrl,
    }));

  return (
    <div>
      {title && (
        <h1 className="font-display text-3xl font-semibold text-ink mb-6">{title}</h1>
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
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-tag font-medium transition-colors self-start ${
              showMap
                ? 'bg-ink text-paper'
                : 'bg-ink/5 text-ink hover:bg-ink/10'
            }`}
          >
            {showMap ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}
            {showMap ? 'Ver Listado' : 'Ver Mapa'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 rounded-tag bg-ink/5 animate-pulse" />
          ))}
        </div>
      ) : pets.length === 0 ? (
        <div className="text-center py-16">
          <PawPrint className="h-10 w-10 mx-auto text-ink/20 mb-3" />
          <p className="text-ink/60 text-lg">No hay mascotas reportadas en este momento.</p>
        </div>
      ) : showMap && mapLocations.length > 0 ? (
        <div>
          <Map locations={mapLocations} height="600px" />
          <p className="text-sm text-ink/60 mt-4">
            Mostrando {mapLocations.length} de {pets.length} mascotas con ubicación
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets.map((pet) => (
            <PetCard
              key={pet.id}
              {...pet}
              isFavorited={favoriteIds.has(pet.id)}
              onToggleFavorite={() => handleToggleFavorite(pet.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
