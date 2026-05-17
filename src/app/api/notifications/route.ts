import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/notifications
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    const where: any = { userId: payload.id };
    if (unreadOnly) where.isRead = false;

    const notifications = await prisma.notification.findMany({
      where,
      include: {
        pet: {
          select: {
            id: true,
            type: true,
            primaryColor: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId: payload.id, isRead: false },
    });

    return successResponse(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    return errorResponse('Failed to fetch notifications', 500);
  }
}
