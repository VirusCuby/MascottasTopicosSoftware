import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);

    if (payload instanceof Response) {
      return payload;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
      },
    });

    if (!user) {
      return successResponse({ user: null });
    }

    return successResponse({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    return successResponse({ user: null });
  }
}
