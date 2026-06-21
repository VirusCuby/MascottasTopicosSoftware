import Link from 'next/link';
import Map from '@/components/Map';
import { prisma } from '@/lib/prisma';
import Hero from '@/components/Hero';

export const revalidate = 60;

export default async function Home() {
  const [lost, found, adoption, recentPets] = await Promise.all([
    prisma.pet.count({ where: { status: 'lost' } }),
    prisma.pet.count({ where: { status: 'found' } }),
    prisma.pet.count({ where: { status: 'adoption' } }),
    prisma.pet.findMany({
      where: { location: { latitude: { not: null }, longitude: { not: null } } },
      include: { location: true, images: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);

  const mapLocations = recentPets
    .filter((pet) => pet.location?.latitude != null && pet.location?.longitude != null)
    .map((pet) => ({
      id: pet.id,
      petName: `${pet.type} - ${pet.primaryColor}`,
      type: pet.type,
      status: pet.status as 'lost' | 'found' | 'adoption',
      latitude: pet.location!.latitude as number,
      longitude: pet.location!.longitude as number,
      imageUrl: pet.images.find((img) => img.isMain)?.imageUrl ?? pet.images[0]?.imageUrl,
    }));

  return (
    <main className="flex-grow">
      <Hero stats={{ lost, found, adoption }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Reportes recientes en el mapa
              </h2>
              <p className="text-ink/60 mt-1">Descubre qué mascotas han sido reportadas cerca a ti.</p>
            </div>
            <Link href="/perdidos" className="text-sm font-medium text-marigold hover:text-marigold/80 shrink-0">
              Ver todos →
            </Link>
          </div>
          <div className="bg-white p-4 rounded-tag stitched-border relative z-0">
            {mapLocations.length > 0 ? (
              <Map locations={mapLocations} height="500px" />
            ) : (
              <p className="text-center text-ink/50 py-12">
                Aún no hay mascotas reportadas con ubicación.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
