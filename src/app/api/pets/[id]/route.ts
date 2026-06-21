import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';
import { updatePetSchema, formatZodError } from '@/lib/validation';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const petId = parseInt(id);

    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        images: true,
        location: true,
        adoptionProfile: true,
      },
    });

    if (!pet) {
      return errorResponse('Pet not found', 404);
    }

    return successResponse({ pet });
  } catch (error) {
    console.error('Get pet error:', error);
    return errorResponse('Failed to fetch pet', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await requireAuth(request);

    if (payload instanceof Response) {
      return payload;
    }

    const { id } = await params;
    const petId = parseInt(id);

    // Check if pet exists and belongs to user
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    });

    if (!pet) {
      return errorResponse('Pet not found', 404);
    }

    if (pet.userId !== payload.id && payload.role !== 'admin') {
      return errorResponse('You do not have permission to update this pet', 403);
    }

    const parsed = updatePetSchema.safeParse(await request.json());
    if (!parsed.success) {
      return errorResponse(formatZodError(parsed.error), 400);
    }
    const { type, gender, size, primaryColor, description, status, location } =
      parsed.data;

    const updatedPet = await prisma.pet.update({
      where: { id: petId },
      data: {
        ...(type && { type }),
        ...(gender && { gender }),
        ...(size && { size }),
        ...(primaryColor && { primaryColor }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(location && {
          location: {
            upsert: {
              create: {
                district: location.district,
                address: location.address,
                latitude: location.latitude,
                longitude: location.longitude,
              },
              update: {
                district: location.district,
                address: location.address,
                latitude: location.latitude,
                longitude: location.longitude,
              },
            },
          },
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        images: true,
        location: true,
      },
    });

    return successResponse({
      message: 'Pet updated successfully',
      pet: updatedPet,
    });
  } catch (error) {
    console.error('Update pet error:', error);
    return errorResponse('Failed to update pet', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await requireAuth(request);

    if (payload instanceof Response) {
      return payload;
    }

    const { id } = await params;
    const petId = parseInt(id);

    // Check if pet exists and belongs to user
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
    });

    if (!pet) {
      return errorResponse('Pet not found', 404);
    }

    if (pet.userId !== payload.id && payload.role !== 'admin') {
      return errorResponse('You do not have permission to delete this pet', 403);
    }

    // Delete related records
    await prisma.petImage.deleteMany({
      where: { petId },
    });

    await prisma.adoptionProfile.deleteMany({
      where: { petId },
    });

    await prisma.location.deleteMany({
      where: { petId },
    });

    await prisma.pet.delete({
      where: { id: petId },
    });

    return successResponse({
      message: 'Pet deleted successfully',
    });
  } catch (error) {
    console.error('Delete pet error:', error);
    return errorResponse('Failed to delete pet', 500);
  }
}
