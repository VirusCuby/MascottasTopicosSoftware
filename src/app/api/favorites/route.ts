import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/favorites
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const favorites = await prisma.favorite.findMany({
      where: { userId: payload.id },
      include: {
        pet: {
          include: {
            images: true,
            location: true,
            user: { select: { name: true, phone: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Extract just the pets array
    const data = favorites.map(fav => fav.pet);
    return successResponse(data);
  } catch (error) {
    console.error('Get favorites error:', error);
    return errorResponse('Failed to fetch favorites', 500);
  }
}

// POST /api/favorites
export async function POST(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { petId } = await request.json();

    if (!petId) {
      return errorResponse('petId is required', 400);
    }

    // Validar que la mascota existe
    const pet = await prisma.pet.findUnique({
      where: { id: parseInt(petId) },
      include: { user: true },
    });

    if (!pet) {
      return errorResponse('Pet not found', 404);
    }

    // Verificar si ya existe
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_petId: {
          userId: payload.id,
          petId: parseInt(petId),
        },
      },
    });

    if (existing) {
      return errorResponse('Already in favorites', 400);
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId: payload.id,
        petId: parseInt(petId),
      },
      include: { pet: true },
    });

    // Notificar al propietario
    await prisma.notification.create({
      data: {
        userId: pet.userId,
        type: 'favorite_pet',
        title: 'Tu mascota fue agregada a favoritos',
        message: `Tu ${pet.type} fue marcado como favorito por un usuario`,
        petId: pet.id,
      },
    });

    return successResponse({ message: 'Added to favorites', favorite }, 201);
  } catch (error) {
    console.error('Create favorite error:', error);
    return errorResponse('Failed to add to favorites', 500);
  }
}

// DELETE /api/favorites/[id]
export async function DELETE(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const petId = request.nextUrl.pathname.split('/').pop();

    if (!petId) {
      return errorResponse('petId is required', 400);
    }

    const favorite = await prisma.favorite.deleteMany({
      where: {
        userId: payload.id,
        petId: parseInt(petId),
      },
    });

    if (favorite.count === 0) {
      return errorResponse('Favorite not found', 404);
    }

    return successResponse({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Delete favorite error:', error);
    return errorResponse('Failed to remove from favorites', 500);
  }
}
