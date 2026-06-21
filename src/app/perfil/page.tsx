'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { User } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { clearAuth } from '@/lib/auth-events';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Alert from '@/components/ui/Alert';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  _count?: {
    pets: number;
    favorites: number;
    sentMessages: number;
    receivedMessages: number;
  };
}

export default function PerfilPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    avatar: '',
    bio: '',
  });

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getProfile();
      if (response.data) {
        setProfile(response.data);
        setFormData({
          name: response.data.name,
          phone: response.data.phone || '',
          avatar: response.data.avatar || '',
          bio: response.data.bio || '',
        });
      }
    } catch (err) {
      toast.error('Error al cargar el perfil');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al montar, patrón intencional
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await apiClient.updateProfile(formData);
      if (response.data) {
        setProfile(response.data);
        setIsEditing(false);
        toast.success('Perfil actualizado exitosamente');
      }
    } catch (err) {
      toast.error('Error al actualizar el perfil');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    clearAuth();
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-marigold"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert type="error" message="No se pudo cargar el perfil" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink">Mi Perfil</h1>
          <p className="text-ink/60 mt-2">Administra tu información personal</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-tag stitched-border p-6 mb-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-6 mb-8 pb-8 border-b border-ink/10">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-marigold/15 flex items-center justify-center">
                <User className="h-8 w-8 text-marigold" />
              </div>
            )}
            <div className="flex-1">
              <h2 className="font-display text-2xl font-semibold text-ink">{profile.name}</h2>
              <p className="text-ink/60">{profile.email}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 pb-8 border-b border-ink/10">
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-marigold">
                {profile._count?.pets || 0}
              </p>
              <p className="text-sm text-ink/60">Mascotas reportadas</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-marigold">
                {profile._count?.favorites || 0}
              </p>
              <p className="text-sm text-ink/60">Favoritos</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-marigold">
                {profile._count?.sentMessages || 0}
              </p>
              <p className="text-sm text-ink/60">Mensajes enviados</p>
            </div>
            <div className="text-center">
              <p className="font-display text-2xl font-semibold text-marigold">
                {profile._count?.receivedMessages || 0}
              </p>
              <p className="text-sm text-ink/60">Mensajes recibidos</p>
            </div>
          </div>

          {/* Form */}
          {isEditing ? (
            <div className="space-y-4">
              <Input
                label="Nombre"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <Input
                label="Teléfono"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <Input
                label="Avatar URL"
                type="url"
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                placeholder="https://ejemplo.com/avatar.jpg"
              />
              <Textarea
                label="Biografía"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Cuéntanos sobre ti..."
                rows={4}
              />

              <div className="flex gap-3">
                <Button onClick={handleSave} isLoading={isSaving} disabled={isSaving}>
                  Guardar cambios
                </Button>
                <Button variant="secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
                  Teléfono
                </label>
                <p className="text-ink">{profile.phone || 'No especificado'}</p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
                  Biografía
                </label>
                <p className="text-ink">{profile.bio || 'Sin biografía'}</p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={() => setIsEditing(true)}>Editar perfil</Button>
                <Button variant="danger" onClick={handleLogout}>
                  Cerrar sesión
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
