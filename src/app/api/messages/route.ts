import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/messages?conversationWith={userId}
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { searchParams } = new URL(request.url);
    const conversationWith = searchParams.get('conversationWith');

    if (!conversationWith) {
      return errorResponse('conversationWith parameter required', 400);
    }

    const otherUserId = parseInt(conversationWith);

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: payload.id, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: payload.id },
        ],
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true } },
        pet: { select: { id: true, type: true, primaryColor: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Marcar como leído
    await prisma.message.updateMany({
      where: {
        senderId: otherUserId,
        receiverId: payload.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    return successResponse({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    return errorResponse('Failed to fetch messages', 500);
  }
}

// POST /api/messages
export async function POST(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    const { receiverId, text, petId } = await request.json();

    if (!receiverId || !text) {
      return errorResponse('receiverId and text are required', 400);
    }

    // Validar que el destinatario existe
    const receiver = await prisma.user.findUnique({
      where: { id: parseInt(receiverId) },
    });

    if (!receiver) {
      return errorResponse('Receiver not found', 404);
    }

    const message = await prisma.message.create({
      data: {
        senderId: payload.id,
        receiverId: parseInt(receiverId),
        text,
        petId: petId ? parseInt(petId) : null,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true } },
        pet: true,
      },
    });

    // Crear notificación
    await prisma.notification.create({
      data: {
        userId: parseInt(receiverId),
        type: 'message',
        title: 'Nuevo mensaje',
        message: `${payload.name} te envió un mensaje`,
        petId: petId ? parseInt(petId) : null,
      },
    });

    return successResponse({ message }, 201);
  } catch (error) {
    console.error('Create message error:', error);
    return errorResponse('Failed to create message', 500);
  }
}
