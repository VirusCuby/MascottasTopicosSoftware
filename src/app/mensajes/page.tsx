'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { MessageCircle, User } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import ChatInterface from '@/components/ChatInterface';

interface Conversation {
  userId: number;
  userName: string;
  userAvatar?: string;
  lastMessage?: string;
  lastMessageTime?: string;
}

export default function MensajesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-marigold"></div>
        </div>
      }
    >
      <MensajesContent />
    </Suspense>
  );
}

function MensajesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>('Usuario');
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserName = async (userId: number) => {
    try {
      const response = await fetch(`/api/users/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedUserName(data.user?.name || 'Usuario');
      }
    } catch (err) {
      console.error('Error fetching user name:', err);
    }
  };

  const fetchConversations = async (isInitial = false) => {
    try {
      if (isInitial) setIsLoading(true);
      const response = await apiClient.getConversations();
      if (response && response.conversations) {
        setConversations(response.conversations);
      }
    } catch (err) {
      toast.error('Error al cargar las conversaciones');
      console.error(err);
    } finally {
      if (isInitial) setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Verificar si hay un parámetro conversationWith en la URL
    const conversationWith = searchParams.get('conversationWith');
    if (conversationWith) {
      const userId = parseInt(conversationWith);
      // Sincroniza la selección inicial desde el query param de la URL
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedUserId(userId);
      // Cargar nombre del usuario
      fetchUserName(userId);
    }

    fetchConversations(true);
    // Refresh conversations every 10 seconds (sin reactivar el spinner ni desmontar el chat)
    const interval = setInterval(() => fetchConversations(false), 10000);
    return () => clearInterval(interval);
  }, [searchParams]);

  const handleSelectUser = (userId: number, userName: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(userName);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-marigold"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink">Mis Mensajes</h1>
          <p className="text-ink/60 mt-2">Comunícate con otros usuarios sobre mascotas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Conversations List — oculto en mobile cuando hay un chat abierto, para priorizar el chat */}
          <div className={`bg-white rounded-tag stitched-border p-4 ${selectedUserId ? 'hidden md:block' : ''}`}>
            <h2 className="font-semibold text-ink mb-4">Conversaciones</h2>
            {conversations.length === 0 ? (
              <p className="text-ink/50 text-sm">No tienes conversaciones activas aún</p>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.userId}
                    onClick={() => handleSelectUser(conv.userId, conv.userName)}
                    className={`w-full text-left p-3 rounded-tag transition-colors ${
                      selectedUserId === conv.userId ? 'bg-marigold/15' : 'hover:bg-ink/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {conv.userAvatar ? (
                        <img
                          src={conv.userAvatar}
                          alt={conv.userName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-ink/10 flex items-center justify-center shrink-0">
                          <User className="h-4 w-4 text-ink/40" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ink">{conv.userName}</p>
                        <p className="text-xs text-ink/50 truncate">{conv.lastMessage}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chat Area */}
          <div className="md:col-span-2">
            {selectedUserId ? (
              <>
                <button
                  onClick={() => setSelectedUserId(null)}
                  className="md:hidden mb-3 text-sm font-medium text-ink/70 hover:text-ink"
                >
                  ← Volver a conversaciones
                </button>
                <ChatInterface
                  conversationWith={selectedUserId}
                  senderName={selectedUserName}
                  senderAvatar={conversations.find((c) => c.userId === selectedUserId)?.userAvatar}
                />
              </>
            ) : (
              <div className="bg-white rounded-tag stitched-border p-12 text-center">
                <MessageCircle className="h-10 w-10 mx-auto text-ink/20 mb-3" />
                <p className="text-ink/60 text-lg">Selecciona una conversación para empezar a chatear</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
