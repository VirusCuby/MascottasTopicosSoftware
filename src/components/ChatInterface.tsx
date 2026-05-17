'use client';

import { useState, useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api-client';
import Button from './ui/Button';
import Textarea from './ui/Textarea';
import Alert from './ui/Alert';

interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  text: string;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: number;
    name: string;
    avatar?: string;
  };
}

interface ChatInterfaceProps {
  conversationWith: number;
  senderName: string;
  senderAvatar?: string;
}

export default function ChatInterface({
  conversationWith,
  senderName,
  senderAvatar,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [conversationWith]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const response = await apiClient.getMessages(conversationWith);
      if (response && response.messages) {
        setMessages(response.messages);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsLoading(true);
    setError('');
    try {
      await apiClient.sendMessage(conversationWith, newMessage.trim());
      setNewMessage('');
      await fetchMessages();
    } catch (err) {
      setError('Error sending message');
    } finally {
      setIsLoading(false);
    }
  };

  const currentUserId = typeof window !== 'undefined' 
    ? parseInt(localStorage.getItem('userId') || '0')
    : 0;

  return (
    <div className="flex flex-col h-96 bg-white border border-gray-200 rounded-lg shadow">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center gap-3">
        {senderAvatar && (
          <img
            src={senderAvatar}
            alt={senderName}
            className="w-10 h-10 rounded-full object-cover"
          />
        )}
        <div>
          <h3 className="font-semibold text-gray-900">{senderName}</h3>
          <p className="text-xs text-gray-500">En línea</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {error && <Alert type="error" message={error} />}

        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No hay mensajes aún. ¡Comienza la conversación!
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.senderId === currentUserId ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.senderId === currentUserId
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.senderId === currentUserId
                      ? 'text-orange-100'
                      : 'text-gray-500'
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <Textarea
            placeholder="Escribe un mensaje..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={isLoading}
            rows={2}
          />
          <Button
            type="submit"
            isLoading={isLoading}
            disabled={isLoading || !newMessage.trim()}
            className="self-end"
          >
            Enviar
          </Button>
        </div>
      </form>
    </div>
  );
}
