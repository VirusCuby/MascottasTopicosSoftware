'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import ChatInterface from '@/components/ChatInterface';
import Alert from '@/components/ui/Alert';

interface Conversation {
  userId: number;
  userName: string;
  userAvatar?: string;
  lastMessage?: string;
  lastMessageTime?: string;
}

export default function MensajesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>('Usuario');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
      setSelectedUserId(userId);
      // Cargar nombre del usuario
      fetchUserName(userId);
    }

    fetchConversations();
    // Refresh conversations every 10 seconds
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, [searchParams]);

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

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getConversations();
      if (response && response.conversations) {
        setConversations(response.conversations);
      }
      setIsLoading(false);
    } catch (err) {
      setError('Error loading conversations');
      console.error(err);
      setIsLoading(false);
    }
  };

  const handleSelectUser = (userId: number, userName: string) => {
    setSelectedUserId(userId);
    setSelectedUserName(userName);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mis Mensajes</h1>
          <p className="text-gray-600 mt-2">
            Comunícate con otros usuarios sobre mascotas
          </p>
        </div>

        {error && <Alert type="error" message={error} />}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Conversaciones
            </h2>
            {conversations.length === 0 ? (
              <p className="text-gray-500 text-sm">
                No tienes conversaciones activas aún
              </p>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.userId}
                    onClick={() =>
                      handleSelectUser(conv.userId, conv.userName)
                    }
                    className={`w-full text-left p-3 rounded-lg transition ${
                      selectedUserId === conv.userId
                        ? 'bg-orange-100'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {conv.userAvatar && (
                        <img
                          src={conv.userAvatar}
                          alt={conv.userName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">
                          {conv.userName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {conv.lastMessage}
                        </p>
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
              <ChatInterface
                conversationWith={selectedUserId}
                senderName={selectedUserName}
                senderAvatar={
                  conversations.find((c) => c.userId === selectedUserId)
                    ?.userAvatar
                }
              />
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500 text-lg">
                  Selecciona una conversación para empezar a chatear
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
