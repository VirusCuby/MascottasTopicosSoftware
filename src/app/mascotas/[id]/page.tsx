'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Image from 'next/image';

interface Pet {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  description?: string;
  status: string;
  userId: number;
  location?: {
    district?: string;
    address?: string;
  };
  images: Array<{
    imageUrl: string;
    isMain: boolean;
  }>;
  user: {
    id: number;
    name: string;
    phone?: string;
    email: string;
  };
}

export default function MascotaDetallePage() {
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    if (!id) return;

    const fetchPet = async () => {
      try {
        const response = await fetch(`/api/pets/${id}`);
        if (!response.ok) {
          setLoading(false);
          return;
        }
        const data = await response.json();
        setPet(data.pet);
      } catch (error) {
        console.error('Error fetching pet:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPet();
  }, [id]);
  const handleRequestInfo = () => {
    if (pet?.user.id) {
      router.push(`/mensajes?conversationWith=${pet.user.id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-600 text-lg">Mascota no encontrada</p>
        </div>
      </div>
    );
  }

  const mainImage = pet.images.find(img => img.isMain)?.imageUrl || pet.images[0]?.imageUrl || 'https://res.cloudinary.com/demo/image/upload/v1/mascotas_ejemplo';

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="md:flex">
          {/* Imagen */}
          <div className="md:flex-shrink-0 md:w-1/2">
            <img
              src={mainImage}
              alt={`Imagen de ${pet.type}`}
              className="w-full h-80 object-cover md:h-full"
            />
          </div>

          {/* Detalles */}
          <div className="p-8 md:w-1/2">
            <div className="uppercase tracking-wide text-sm text-orange-500 font-semibold mb-1">
              Estado: {pet.status === 'lost' ? 'Perdido' : pet.status === 'found' ? 'Encontrado' : 'Adopción'}
            </div>
            <h1 className="block mt-1 text-2xl leading-tight font-bold text-gray-900">
              {pet.type === 'dog' ? 'Perro' : 'Gato'} {pet.gender === 'male' ? 'Macho' : 'Hembra'}
            </h1>
            <p className="mt-2 text-gray-600 font-medium">Color: {pet.primaryColor} | Tamaño: {pet.size}</p>
            
            <div className="mt-4">
              <h2 className="text-gray-900 font-semibold">Descripción:</h2>
              <p className="mt-2 text-gray-600">
                {pet.description || 'Sin descripción adicional.'}
              </p>
            </div>

            <div className="mt-4">
              <h2 className="text-gray-900 font-semibold">Ubicación (Aproximada):</h2>
              <p className="mt-1 text-gray-600">
                {pet.location?.district} - {pet.location?.address}
              </p>
            </div>

            <div className="mt-6 border-t pt-4">
              <h2 className="text-gray-900 font-semibold text-lg">Contacto del Reportante</h2>
              <p className="text-gray-600 mt-2"><strong>Nombre:</strong> {pet.user.name}</p>
              {pet.user.phone && <p className="text-gray-600"><strong>Teléfono:</strong> {pet.user.phone}</p>}
              <p className="text-gray-600"><strong>Email:</strong> {pet.user.email}</p>
            </div>

            <div className="mt-8">
              <button 
                onClick={handleRequestInfo}
                className="bg-orange-600 text-white font-bold py-2 px-4 rounded hover:bg-orange-700 w-full transition"
              >
                Solicitar más información
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}