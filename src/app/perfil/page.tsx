'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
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
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    avatar: '',
    bio: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchProfile();
  }, []);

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
      setError('Error loading profile');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      const response = await apiClient.updateProfile(formData);
      if (response.data) {
        setProfile(response.data);
        setIsEditing(false);
        setSuccess('Perfil actualizado exitosamente');
      }
    } catch (err) {
      setError('Error updating profile');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('userId');
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
          <p className="text-gray-600 mt-2">Administra tu información personal</p>
        </div>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-200">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-2xl">👤</span>
              </div>
            )}
            <div className="flex-1">
              <h2 className="text-2xl font-semibold text-gray-900">
                {profile.name}
              </h2>
              <p className="text-gray-600">{profile.email}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 pb-8 border-b border-gray-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {profile._count?.pets || 0}
              </p>
              <p className="text-sm text-gray-600">Mascotas reportadas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {profile._count?.favorites || 0}
              </p>
              <p className="text-sm text-gray-600">Favoritos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {profile._count?.sentMessages || 0}
              </p>
              <p className="text-sm text-gray-600">Mensajes enviados</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {profile._count?.receivedMessages || 0}
              </p>
              <p className="text-sm text-gray-600">Mensajes recibidos</p>
            </div>
          </div>

          {/* Form */}
          {isEditing ? (
            <div className="space-y-4">
              <Input
                label="Nombre"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <Input
                label="Teléfono"
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
              <Input
                label="Avatar URL"
                type="url"
                value={formData.avatar}
                onChange={(e) =>
                  setFormData({ ...formData, avatar: e.target.value })
                }
                placeholder="https://ejemplo.com/avatar.jpg"
              />
              <Textarea
                label="Biografía"
                value={formData.bio}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
                placeholder="Cuéntanos sobre ti..."
                rows={4}
              />

              <div className="flex gap-3">
                <Button
                  onClick={handleSave}
                  isLoading={isSaving}
                  disabled={isSaving}
                >
                  Guardar cambios
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setIsEditing(false)}
                  disabled={isSaving}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono
                </label>
                <p className="text-gray-900">
                  {profile.phone || 'No especificado'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Biografía
                </label>
                <p className="text-gray-900">
                  {profile.bio || 'Sin biografía'}
                </p>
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
