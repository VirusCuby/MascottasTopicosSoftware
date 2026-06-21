import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';

// GET /api/conversations
export async function GET(request: NextRequest) {
  try {
    const payload = await requireAuth(request);
    if (payload instanceof Response) return payload;

    // Obtener todos los mensajes del usuario actual
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: payload.id },
          { receiverId: payload.id },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Agrupar por usuario único
    type Conversation = {
      userId: number;
      userName: string;
      userAvatar: string | null;
      lastMessage: string;
      lastMessageTime: Date;
      lastMessageSenderId: number;
    };
    const conversationsMap = new Map<number, Conversation>();

    messages.forEach((msg) => {
      const otherUserId = msg.senderId === payload.id ? msg.receiverId : msg.senderId;
      const otherUser = msg.senderId === payload.id ? msg.receiver : msg.sender;

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          userId: otherUserId,
          userName: otherUser.name,
          userAvatar: otherUser.avatar,
          lastMessage: msg.text,
          lastMessageTime: msg.createdAt,
          lastMessageSenderId: msg.senderId,
        });
      }
    });

    const conversations = Array.from(conversationsMap.values()).sort(
      (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );

    return successResponse({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    return errorResponse('Failed to fetch conversations', 500);
  }
}
