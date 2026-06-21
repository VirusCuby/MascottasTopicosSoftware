import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// DELETE /api/favorites/:petId
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ petId: string }> }
) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { petId } = await params;
    const parsedPetId = parseInt(petId);

    if (isNaN(parsedPetId)) {
      return errorResponse('Invalid petId', 400);
    }

    const favorite = await prisma.favorite.deleteMany({
      where: {
        userId: payload.id,
        petId: parsedPetId,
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
