'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import PetCard from '@/components/PetCard';
import Alert from '@/components/ui/Alert';

interface Pet {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  status: string;
  description?: string;
  userId: number;
  images: Array<{ imageUrl: string; isMain: boolean }>;
  location?: {
    district: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  user?: {
    name: string;
    phone?: string;
    avatar?: string;
  };
}

export default function FavoritosPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getFavorites();
      if (response.data) {
        setFavorites(response.data);
      }
    } catch (err) {
      setError('Error loading favorites');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFavorite = async (petId: number) => {
    try {
      await apiClient.removeFavorite(petId);
      setFavorites(favorites.filter((pet) => pet.id !== petId));
    } catch (err) {
      setError('Error removing favorite');
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mis Favoritos</h1>
          <p className="text-gray-600 mt-2">
            Mascotas que has marcado como favoritas
          </p>
        </div>

        {error && <Alert type="error" message={error} />}

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">
              Aún no tienes mascotas favoritas
            </p>
            <a
              href="/perdidos"
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Explora mascotas perdidas →
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((pet) => (
              <div key={pet.id} className="relative">
                <PetCard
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
                />
                <button
                  onClick={() => handleRemoveFavorite(pet.id)}
                  className="absolute top-3 right-3 bg-red-600 text-white rounded-full p-2 hover:bg-red-700 transition"
                  aria-label="Remove from favorites"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.172 2.172a4 4 0 015.656 0l5 5a4 4 0 11-5.656 5.656l-5-5a4 4 0 010-5.656z" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
