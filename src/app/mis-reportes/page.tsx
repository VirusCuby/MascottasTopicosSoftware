'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';

interface Pet {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  description?: string;
  status: 'lost' | 'found' | 'adoption';
  createdAt: string;
  location?: {
    district?: string;
    address?: string;
  };
  images: Array<{
    imageUrl: string;
    isMain: boolean;
  }>;
}

export default function MisReportesPage() {
  const router = useRouter();
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Pet> | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetchMyPets();
  }, [router]);

  const fetchMyPets = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getMyPets();
      if (response && response.pets) {
        setPets(response.pets);
      }
    } catch (err) {
      setError('Error al cargar tus reportes');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (petId: number, newStatus: 'lost' | 'found' | 'adoption') => {
    try {
      await apiClient.updatePet(petId, { status: newStatus });
      setPets(pets.map(p => p.id === petId ? { ...p, status: newStatus } : p));
      setError('');
    } catch (err) {
      setError('Error al actualizar el estado');
    }
  };

  const handleDelete = async (petId: number) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este reporte?')) return;

    try {
      await apiClient.deletePet(petId);
      setPets(pets.filter(p => p.id !== petId));
      setError('');
    } catch (err) {
      setError('Error al eliminar el reporte');
    }
  };

  const handleEditClick = (pet: Pet) => {
    setEditingId(pet.id);
    setEditFormData({ ...pet });
  };

  const handleEditChange = (field: string, value: any) => {
    setEditFormData(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleSaveEdit = async (petId: number) => {
    if (!editFormData) return;

    try {
      await apiClient.updatePet(petId, {
        description: editFormData.description,
        primaryColor: editFormData.primaryColor,
        status: editFormData.status,
      });
      setPets(pets.map(p => p.id === petId ? { ...editFormData as Pet, id: petId } : p));
      setEditingId(null);
      setEditFormData(null);
      setError('');
    } catch (err) {
      setError('Error al guardar los cambios');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData(null);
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
          <h1 className="text-3xl font-bold text-gray-900">Mis Reportes</h1>
          <p className="text-gray-600 mt-2">Gestiona los reportes de mascotas que has compartido</p>
        </div>

        {error && <Alert type="error" message={error} />}

        {pets.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg mb-4">No tienes reportes aún</p>
            <Button 
              onClick={() => router.push('/reportar')}
              className="bg-orange-600 text-white"
            >
              Crear un reporte
            </Button>
          </div>
        ) : (
          <div className="grid gap-6">
            {pets.map(pet => (
              <div key={pet.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {editingId === pet.id ? (
                  // Edit Mode
                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <img
                          src={pet.images[0]?.imageUrl || 'https://via.placeholder.com/300'}
                          alt="mascota"
                          className="w-full h-48 object-cover rounded"
                        />
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Color</label>
                          <input
                            type="text"
                            value={editFormData?.primaryColor || ''}
                            onChange={(e) => handleEditChange('primaryColor', e.target.value)}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Estado</label>
                          <select
                            value={editFormData?.status || 'lost'}
                            onChange={(e) => handleEditChange('status', e.target.value)}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          >
                            <option value="lost">Perdido</option>
                            <option value="found">Encontrado</option>
                            <option value="adoption">Adopción</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Descripción</label>
                          <textarea
                            value={editFormData?.description || ''}
                            onChange={(e) => handleEditChange('description', e.target.value)}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                            rows={3}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveEdit(pet.id)}
                            className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="flex-1 bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Display Mode
                  <div className="md:flex">
                    <div className="md:w-1/3">
                      <img
                        src={pet.images[0]?.imageUrl || 'https://via.placeholder.com/300'}
                        alt="mascota"
                        className="w-full h-48 md:h-full object-cover"
                      />
                    </div>
                    <div className="p-6 md:w-2/3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h2 className="text-xl font-bold text-gray-900">
                            {pet.type === 'dog' ? 'Perro' : 'Gato'} {pet.gender === 'male' ? 'Macho' : 'Hembra'}
                          </h2>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            pet.status === 'lost' ? 'bg-red-100 text-red-800' :
                            pet.status === 'found' ? 'bg-green-100 text-green-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {pet.status === 'lost' ? 'Perdido' : pet.status === 'found' ? 'Encontrado' : 'Adopción'}
                          </span>
                        </div>
                        <p className="text-gray-600"><strong>Color:</strong> {pet.primaryColor}</p>
                        <p className="text-gray-600"><strong>Tamaño:</strong> {pet.size}</p>
                        <p className="text-gray-600"><strong>Ubicación:</strong> {pet.location?.address || 'No especificada'}</p>
                        <p className="text-gray-600 mt-2"><strong>Descripción:</strong> {pet.description || 'Sin descripción'}</p>
                        <p className="text-gray-500 text-sm mt-2">
                          Reportado: {new Date(pet.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => handleEditClick(pet)}
                          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                          Editar
                        </button>
                        {pet.status !== 'found' && (
                          <button
                            onClick={() => handleStatusChange(pet.id, 'found')}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                          >
                            Marcar como Encontrado
                          </button>
                        )}
                        {pet.status === 'found' && (
                          <button
                            onClick={() => handleStatusChange(pet.id, 'lost')}
                            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
                          >
                            Volver a Perdido
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(pet.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
