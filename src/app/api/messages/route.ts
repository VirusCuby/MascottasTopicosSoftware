import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';
import { createMessageSchema, formatZodError } from '@/lib/validation';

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

    const parsed = createMessageSchema.safeParse(await request.json());
    if (!parsed.success) {
      return errorResponse(formatZodError(parsed.error), 400);
    }
    const { receiverId, text, petId } = parsed.data;

    // Validar que el destinatario existe
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      return errorResponse('Receiver not found', 404);
    }

    const message = await prisma.message.create({
      data: {
        senderId: payload.id,
        receiverId,
        text,
        petId: petId ?? null,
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
        userId: receiverId,
        type: 'message',
        title: 'Nuevo mensaje',
        message: `${payload.name} te envió un mensaje`,
        petId: petId ?? null,
      },
    });

    return successResponse({ message }, 201);
  } catch (error) {
    console.error('Create message error:', error);
    return errorResponse('Failed to create message', 500);
  }
}
