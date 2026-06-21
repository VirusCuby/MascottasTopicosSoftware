import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';
import { geocodeAddress } from '@/lib/geocoding';
import { createPetSchema, formatZodError } from '@/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const skip = parseInt(searchParams.get('skip') || '0');
    const take = parseInt(searchParams.get('take') || '10');
    const includeFound = searchParams.get('includeFound') === 'true';

    // Build filter - by default exclude "found" pets
    const where: Prisma.PetWhereInput = {};
    if (status) {
      where.status = status;
    } else if (!includeFound) {
      where.status = { not: 'found' };
    }
    if (type) where.type = type;

    const pets = await prisma.pet.findMany({
      where,
      skip,
      take,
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await prisma.pet.count({ where });

    return successResponse({
      pets,
      total,
      skip,
      take,
    });
  } catch (error) {
    console.error('Get pets error:', error);
    return errorResponse('Failed to fetch pets', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await requireAuth(request);

    if (payload instanceof Response) {
      return payload;
    }

    const parsed = createPetSchema.safeParse(await request.json());
    if (!parsed.success) {
      return errorResponse(formatZodError(parsed.error), 400);
    }
    const { type, gender, size, primaryColor, description, status, location, images } =
      parsed.data;

    // Procesar ubicación y geocoding
    let locationData: Prisma.PetCreateInput['location'] = undefined;

    if (location && location.address) {
      let latitude = location.latitude;
      let longitude = location.longitude;

      // Si no hay coordenadas, intentar geocodificarlas desde la dirección
      if (!latitude || !longitude) {
        const geocoded = await geocodeAddress(location.address);
        if (geocoded) {
          latitude = geocoded.latitude;
          longitude = geocoded.longitude;
          console.log(
            `✓ Geocoded: ${location.address} → (${latitude}, ${longitude})`
          );
        } else {
          console.warn(
            `⚠ Could not geocode address: ${location.address}`
          );
        }
      }

      // Crear ubicación si tenemos dirección y/o coordenadas
      if (latitude && longitude) {
        locationData = {
          create: {
            district: location.district,
            address: location.address,
            latitude,
            longitude,
          },
        };
      }
    }

    const pet = await prisma.pet.create({
      data: {
        type,
        gender,
        size,
        primaryColor,
        description: description || '',
        status,
        userId: payload.id,
        location: locationData,
        images: images && images.length > 0
          ? {
              create: images.map((imageUrl: string, index: number) => ({
                imageUrl,
                isMain: index === 0, // Primera imagen como principal
              })),
            }
          : undefined,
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

    return successResponse(
      {
        message: 'Pet created successfully',
        pet,
      },
      201
    );
  } catch (error) {
    console.error('Create pet error:', error);
    return errorResponse('Failed to create pet', 500);
  }
}
