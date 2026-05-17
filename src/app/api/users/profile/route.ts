import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/users/profile
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        bio: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            pets: true,
            favorites: true,
            sentMessages: true,
            notifications: true,
          },
        },
      },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse(user);
  } catch (error) {
    console.error('Get profile error:', error);
    return errorResponse('Failed to fetch profile', 500);
  }
}

// PUT /api/users/profile
export async function PUT(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { name, phone, avatar, bio } = await request.json();

    const user = await prisma.user.update({
      where: { id: payload.id },
      data: {
        ...(name && { name }),
        ...(phone && { phone }),
        ...(avatar && { avatar }),
        ...(bio !== undefined && { bio }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatar: true,
        bio: true,
      },
    });

    return successResponse(user);
  } catch (error) {
    console.error('Update profile error:', error);
    return errorResponse('Failed to update profile', 500);
  }
}

// GET /api/users/:id (perfil público)
export async function GET_PUBLIC(request: NextRequest) {
  try {
    const userId = request.nextUrl.pathname.split('/').pop();

    if (!userId) {
      return errorResponse('User ID required', 400);
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        name: true,
        avatar: true,
        bio: true,
        createdAt: true,
        _count: {
          select: {
            pets: true,
          },
        },
      },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse({ user });
  } catch (error) {
    console.error('Get public profile error:', error);
    return errorResponse('Failed to fetch profile', 500);
  }
}
