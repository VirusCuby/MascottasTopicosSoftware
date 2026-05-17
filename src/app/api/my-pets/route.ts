import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/my-pets
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const pets = await prisma.pet.findMany({
      where: { userId: payload.id },
      include: {
        location: true,
        images: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse({ pets });
  } catch (error) {
    console.error('Get my pets error:', error);
    return errorResponse('Failed to fetch my pets', 500);
  }
}
