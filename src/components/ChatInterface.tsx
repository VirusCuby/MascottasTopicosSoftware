'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Send, User } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import Button from './ui/Button';
import Textarea from './ui/Textarea';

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
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al montar, patrón intencional
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [conversationWith]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setIsLoading(true);
    try {
      await apiClient.sendMessage(conversationWith, newMessage.trim());
      setNewMessage('');
      await fetchMessages();
    } catch {
      toast.error('Error al enviar el mensaje');
    } finally {
      setIsLoading(false);
    }
  };

  const currentUserId = typeof window !== 'undefined'
    ? parseInt(localStorage.getItem('userId') || '0')
    : 0;

  return (
    <div className="flex flex-col h-96 bg-white stitched-border rounded-tag shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-ink/10 flex items-center gap-3">
        {senderAvatar ? (
          <img src={senderAvatar} alt={senderName} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-ink/10 flex items-center justify-center">
            <User className="h-5 w-5 text-ink/40" />
          </div>
        )}
        <div>
          <h3 className="font-semibold text-ink">{senderName}</h3>
          <p className="text-xs text-ink/50">En línea</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center text-ink/50 py-8">
            No hay mensajes aún. ¡Comienza la conversación!
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-tag ${
                  msg.senderId === currentUserId
                    ? 'bg-marigold text-ink'
                    : 'bg-ink/5 text-ink'
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                <p className="text-xs mt-1 opacity-60">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-ink/10">
        <div className="flex gap-2">
          <Textarea
            placeholder="Escribe un mensaje..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={isLoading}
            rows={2}
            className="mb-0"
          />
          <Button
            type="submit"
            isLoading={isLoading}
            disabled={isLoading || !newMessage.trim()}
            className="self-end"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
