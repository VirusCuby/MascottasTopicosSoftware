'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { AlertCircle, Bird, Cat, CheckCircle2, Dog, Heart, MapPin, PawPrint } from 'lucide-react';
import type { PetImage, PetLocation, PetOwner } from '@/types/pet';

interface PetCardProps {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  status: string;
  description?: string | null;
  images: PetImage[];
  location?: PetLocation | null;
  user?: PetOwner;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
}

const TYPE_ICONS: Record<string, typeof Dog> = {
  dog: Dog,
  cat: Cat,
  bird: Bird,
};

const STATUS = {
  lost: { label: 'Perdido', icon: AlertCircle, classes: 'bg-coral text-white' },
  found: { label: 'Encontrado', icon: CheckCircle2, classes: 'bg-moss text-white' },
  adoption: { label: 'Adopción', icon: Heart, classes: 'bg-sky text-white' },
} as const;

export default function PetCard({
  id,
  type,
  gender,
  size,
  primaryColor,
  status,
  description,
  images,
  location,
  user,
  isFavorited,
  onToggleFavorite,
}: PetCardProps) {
  const imageUrl = images?.[0]?.imageUrl;
  const TypeIcon = TYPE_ICONS[type] ?? PawPrint;
  const statusInfo = STATUS[status as keyof typeof STATUS];

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group bg-white rounded-tag stitched-border overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative h-48 bg-ink/5 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${type} ${primaryColor}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-ink/20">
            <PawPrint className="h-16 w-16" />
          </div>
        )}

        {statusInfo && (
          <motion.span
            initial={{ rotate: -6 }}
            whileHover={{ rotate: 0 }}
            className={`absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-tag text-xs font-semibold shadow-sm ${statusInfo.classes}`}
          >
            <statusInfo.icon className="h-3.5 w-3.5" />
            {statusInfo.label}
          </motion.span>
        )}

        {onToggleFavorite && (
          <button
            onClick={onToggleFavorite}
            className={`absolute top-3 right-3 p-2 rounded-full shadow-sm transition-colors ${
              isFavorited ? 'bg-coral text-white' : 'bg-white/90 text-ink/40 hover:text-coral'
            }`}
            aria-label={isFavorited ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <TypeIcon className="h-5 w-5 text-marigold" />
          <h3 className="font-display text-lg font-semibold text-ink">{primaryColor}</h3>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3 text-sm text-ink/70">
          <div>
            <span className="font-medium text-ink/50">Género:</span> {gender === 'male' ? 'Macho' : 'Hembra'}
          </div>
          <div>
            <span className="font-medium text-ink/50">Tamaño:</span> {size}
          </div>
        </div>

        {description && (
          <p className="text-sm text-ink/70 mb-3 line-clamp-2">{description}</p>
        )}

        {location && (
          <div className="flex items-start gap-1.5 text-sm text-ink/70 mb-3">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-ink/40" />
            <div>
              <span className="font-medium">{location.district}</span>
              {location.address && <p>{location.address}</p>}
            </div>
          </div>
        )}

        {user && (
          <div className="border-t border-ink/10 pt-3 text-sm">
            <p className="text-ink/80">
              <span className="font-medium">Contacto:</span> {user.name}
            </p>
            {user.phone && <p className="text-ink/60">{user.phone}</p>}
            <p className="text-ink/60">{user.email}</p>
          </div>
        )}

        <Link
          href={`/mascotas/${id}`}
          className="mt-3 w-full inline-block text-center bg-ink text-paper py-2 rounded-tag hover:bg-ink/90 transition-colors font-medium"
        >
          Ver Detalles
        </Link>
      </div>
    </motion.div>
  );
}
