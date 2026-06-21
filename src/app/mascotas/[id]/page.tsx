'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Heart, MapPin, MessageCircle, PawPrint } from 'lucide-react';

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

const STATUS = {
  lost: { label: 'Perdido', icon: AlertCircle, classes: 'text-coral' },
  found: { label: 'Encontrado', icon: CheckCircle2, classes: 'text-moss' },
  adoption: { label: 'Adopción', icon: Heart, classes: 'text-sky' },
} as const;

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
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="bg-white rounded-tag stitched-border overflow-hidden md:flex">
          <div className="md:w-1/2 h-80 bg-ink/5 animate-pulse" />
          <div className="p-8 md:w-1/2 space-y-3">
            <div className="h-4 w-24 bg-ink/10 rounded animate-pulse" />
            <div className="h-7 w-48 bg-ink/10 rounded animate-pulse" />
            <div className="h-4 w-full bg-ink/10 rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-ink/10 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4">
        <div className="bg-white rounded-tag stitched-border p-12 text-center">
          <PawPrint className="h-10 w-10 mx-auto text-ink/20 mb-3" />
          <p className="text-ink/60 text-lg">Mascota no encontrada</p>
        </div>
      </div>
    );
  }

  const mainImage = pet.images.find((img) => img.isMain)?.imageUrl ?? pet.images[0]?.imageUrl;
  const statusInfo = STATUS[pet.status as keyof typeof STATUS];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="bg-white rounded-tag stitched-border overflow-hidden">
        <div className="md:flex">
          {/* Imagen */}
          <div className="md:flex-shrink-0 md:w-1/2 bg-ink/5">
            {mainImage ? (
              <img
                src={mainImage}
                alt={`Imagen de ${pet.type}`}
                className="w-full h-80 object-cover md:h-full"
              />
            ) : (
              <div className="w-full h-80 md:h-full flex items-center justify-center text-ink/20">
                <PawPrint className="h-16 w-16" />
              </div>
            )}
          </div>

          {/* Detalles */}
          <div className="p-8 md:w-1/2">
            {statusInfo && (
              <div className={`flex items-center gap-1.5 uppercase tracking-wide text-sm font-semibold mb-1 ${statusInfo.classes}`}>
                <statusInfo.icon className="h-4 w-4" />
                {statusInfo.label}
              </div>
            )}
            <h1 className="font-display block mt-1 text-2xl leading-tight font-semibold text-ink">
              {pet.type === 'dog' ? 'Perro' : pet.type === 'cat' ? 'Gato' : pet.type === 'bird' ? 'Ave' : 'Mascota'}{' '}
              {pet.gender === 'male' ? 'Macho' : 'Hembra'}
            </h1>
            <p className="mt-2 text-ink/70 font-medium">
              Color: {pet.primaryColor} · Tamaño: {pet.size}
            </p>

            <div className="mt-4">
              <h2 className="text-ink font-semibold">Descripción</h2>
              <p className="mt-2 text-ink/70">{pet.description || 'Sin descripción adicional.'}</p>
            </div>

            {(pet.location?.district || pet.location?.address) && (
              <div className="mt-4 flex items-start gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 mt-1 text-ink/40" />
                <div>
                  <h2 className="text-ink font-semibold">Ubicación aproximada</h2>
                  <p className="mt-1 text-ink/70">
                    {pet.location?.district} {pet.location?.address && `- ${pet.location.address}`}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-ink/10 pt-4">
              <h2 className="text-ink font-semibold text-lg">Contacto del Reportante</h2>
              <p className="text-ink/70 mt-2">
                <strong className="text-ink">Nombre:</strong> {pet.user.name}
              </p>
              {pet.user.phone && (
                <p className="text-ink/70">
                  <strong className="text-ink">Teléfono:</strong> {pet.user.phone}
                </p>
              )}
              <p className="text-ink/70">
                <strong className="text-ink">Email:</strong> {pet.user.email}
              </p>
            </div>

            <div className="mt-8">
              <button
                onClick={handleRequestInfo}
                className="flex items-center justify-center gap-2 bg-marigold text-ink font-semibold py-2 px-4 rounded-tag hover:bg-marigold/90 w-full transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Solicitar más información
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
