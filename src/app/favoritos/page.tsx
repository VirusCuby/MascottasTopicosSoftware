'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { PawPrint } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import PetCard from '@/components/PetCard';
import type { Pet } from '@/types/pet';

export default function FavoritosPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavorites = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getFavorites();
      if (response.data) {
        setFavorites(response.data);
      }
    } catch (err) {
      toast.error('Error al cargar tus favoritos');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al montar, patrón intencional
    fetchFavorites();
  }, []);

  const handleRemoveFavorite = async (petId: number) => {
    try {
      await apiClient.removeFavorite(petId);
      setFavorites(favorites.filter((pet) => pet.id !== petId));
    } catch (err) {
      toast.error('Error al quitar de favoritos');
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-marigold"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink">Mis Favoritos</h1>
          <p className="text-ink/60 mt-2">Mascotas que has marcado como favoritas</p>
        </div>

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <PawPrint className="h-10 w-10 mx-auto text-ink/20 mb-3" />
            <p className="text-ink/60 text-lg mb-4">Aún no tienes mascotas favoritas</p>
            <Link href="/perdidos" className="text-marigold hover:text-marigold/80 font-semibold">
              Explora mascotas perdidas →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((pet) => (
              <PetCard
                key={pet.id}
                id={pet.id}
                type={pet.type}
                gender={pet.gender}
                size={pet.size}
                primaryColor={pet.primaryColor}
                status={pet.status}
                description={pet.description}
                images={pet.images}
                location={pet.location}
                user={pet.user}
                isFavorited
                onToggleFavorite={() => handleRemoveFavorite(pet.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
