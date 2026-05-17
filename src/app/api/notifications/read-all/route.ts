import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// POST /api/notifications/read-all
export async function POST(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    await prisma.notification.updateMany({
      where: {
        userId: payload.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    return successResponse({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications error:', error);
    return errorResponse('Failed to mark notifications', 500);
  }
}
