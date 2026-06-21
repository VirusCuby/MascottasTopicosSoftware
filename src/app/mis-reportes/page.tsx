'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AlertCircle, CheckCircle2, PawPrint, Pencil, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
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

const STATUS_BADGE = {
  lost: 'bg-coral text-white',
  found: 'bg-moss text-white',
  adoption: 'bg-sky text-white',
};

const STATUS_LABEL = { lost: 'Perdido', found: 'Encontrado', adoption: 'Adopción' };

export default function MisReportesPage() {
  const router = useRouter();
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Pet> | null>(null);

  const fetchMyPets = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getMyPets();
      if (response && response.pets) {
        setPets(response.pets);
      }
    } catch (err) {
      toast.error('Error al cargar tus reportes');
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
    fetchMyPets();
  }, [router]);

  const handleStatusChange = async (petId: number, newStatus: 'lost' | 'found' | 'adoption') => {
    try {
      await apiClient.updatePet(petId, { status: newStatus });
      setPets(pets.map((p) => (p.id === petId ? { ...p, status: newStatus } : p)));
    } catch (err) {
      toast.error('Error al actualizar el estado');
      console.error(err);
    }
  };

  const deletePet = async (petId: number) => {
    try {
      await apiClient.deletePet(petId);
      setPets((prev) => prev.filter((p) => p.id !== petId));
      toast.success('Reporte eliminado');
    } catch (err) {
      toast.error('Error al eliminar el reporte');
      console.error(err);
    }
  };

  const handleDelete = (petId: number) => {
    toast('¿Eliminar este reporte?', {
      description: 'Esta acción no se puede deshacer.',
      action: {
        label: 'Eliminar',
        onClick: () => deletePet(petId),
      },
      cancel: { label: 'Cancelar', onClick: () => {} },
    });
  };

  const handleEditClick = (pet: Pet) => {
    setEditingId(pet.id);
    setEditFormData({ ...pet });
  };

  const handleEditChange = (field: keyof Pet, value: string) => {
    setEditFormData((prev) => (prev ? ({ ...prev, [field]: value } as Partial<Pet>) : null));
  };

  const handleSaveEdit = async (petId: number) => {
    if (!editFormData) return;

    try {
      await apiClient.updatePet(petId, {
        description: editFormData.description,
        primaryColor: editFormData.primaryColor,
        status: editFormData.status,
      });
      setPets(pets.map((p) => (p.id === petId ? ({ ...editFormData, id: petId } as Pet) : p)));
      setEditingId(null);
      setEditFormData(null);
    } catch (err) {
      toast.error('Error al guardar los cambios');
      console.error(err);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData(null);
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
          <h1 className="font-display text-3xl font-semibold text-ink">Mis Reportes</h1>
          <p className="text-ink/60 mt-2">Gestiona los reportes de mascotas que has compartido</p>
        </div>

        {pets.length === 0 ? (
          <div className="bg-white rounded-tag stitched-border p-16 text-center">
            <PawPrint className="h-10 w-10 mx-auto text-ink/20 mb-3" />
            <p className="text-ink/60 text-lg mb-4">No tienes reportes aún</p>
            <Button onClick={() => router.push('/reportar')}>Crear un reporte</Button>
          </div>
        ) : (
          <div className="grid gap-6">
            {pets.map((pet) => (
              <div key={pet.id} className="bg-white rounded-tag stitched-border overflow-hidden">
                {editingId === pet.id ? (
                  // Edit Mode
                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        {pet.images[0]?.imageUrl ? (
                          <img
                            src={pet.images[0].imageUrl}
                            alt="mascota"
                            className="w-full h-48 object-cover rounded-tag"
                          />
                        ) : (
                          <div className="w-full h-48 rounded-tag bg-ink/5 flex items-center justify-center">
                            <PawPrint className="h-10 w-10 text-ink/20" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
                            Color
                          </label>
                          <input
                            type="text"
                            value={editFormData?.primaryColor || ''}
                            onChange={(e) => handleEditChange('primaryColor', e.target.value)}
                            className="mt-1 w-full px-3 py-2 bg-white border border-ink/15 rounded-tag focus:outline-none focus:ring-2 focus:ring-marigold"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
                            Estado
                          </label>
                          <select
                            value={editFormData?.status || 'lost'}
                            onChange={(e) => handleEditChange('status', e.target.value)}
                            className="mt-1 w-full px-3 py-2 bg-white border border-ink/15 rounded-tag focus:outline-none focus:ring-2 focus:ring-marigold"
                          >
                            <option value="lost">Perdido</option>
                            <option value="found">Encontrado</option>
                            <option value="adoption">Adopción</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
                            Descripción
                          </label>
                          <textarea
                            value={editFormData?.description || ''}
                            onChange={(e) => handleEditChange('description', e.target.value)}
                            className="mt-1 w-full px-3 py-2 bg-white border border-ink/15 rounded-tag focus:outline-none focus:ring-2 focus:ring-marigold"
                            rows={3}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={() => handleSaveEdit(pet.id)} className="flex-1">
                            Guardar
                          </Button>
                          <Button variant="secondary" onClick={handleCancelEdit} className="flex-1">
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Display Mode
                  <div className="md:flex">
                    <div className="md:w-1/3 bg-ink/5">
                      {pet.images[0]?.imageUrl ? (
                        <img
                          src={pet.images[0].imageUrl}
                          alt="mascota"
                          className="w-full h-48 md:h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-48 md:h-full flex items-center justify-center">
                          <PawPrint className="h-10 w-10 text-ink/20" />
                        </div>
                      )}
                    </div>
                    <div className="p-6 md:w-2/3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-2 gap-2">
                          <h2 className="font-display text-xl font-semibold text-ink">
                            {pet.type === 'dog' ? 'Perro' : pet.type === 'cat' ? 'Gato' : 'Mascota'}{' '}
                            {pet.gender === 'male' ? 'Macho' : 'Hembra'}
                          </h2>
                          <span
                            className={`px-3 py-1 rounded-tag text-sm font-semibold shrink-0 ${STATUS_BADGE[pet.status]}`}
                          >
                            {STATUS_LABEL[pet.status]}
                          </span>
                        </div>
                        <p className="text-ink/70">
                          <strong className="text-ink">Color:</strong> {pet.primaryColor}
                        </p>
                        <p className="text-ink/70">
                          <strong className="text-ink">Tamaño:</strong> {pet.size}
                        </p>
                        <p className="text-ink/70">
                          <strong className="text-ink">Ubicación:</strong>{' '}
                          {pet.location?.address || 'No especificada'}
                        </p>
                        <p className="text-ink/70 mt-2">
                          <strong className="text-ink">Descripción:</strong>{' '}
                          {pet.description || 'Sin descripción'}
                        </p>
                        <p className="text-ink/40 text-sm mt-2">
                          Reportado: {new Date(pet.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => handleEditClick(pet)}
                          className="flex items-center gap-1.5 bg-ink text-paper px-4 py-2 rounded-tag hover:bg-ink/90 transition-colors text-sm font-medium"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        {pet.status !== 'found' ? (
                          <button
                            onClick={() => handleStatusChange(pet.id, 'found')}
                            className="flex items-center gap-1.5 bg-moss text-white px-4 py-2 rounded-tag hover:bg-moss/90 transition-colors text-sm font-medium"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Marcar como Encontrado
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(pet.id, 'lost')}
                            className="flex items-center gap-1.5 bg-marigold text-ink px-4 py-2 rounded-tag hover:bg-marigold/90 transition-colors text-sm font-medium"
                          >
                            <AlertCircle className="h-3.5 w-3.5" />
                            Volver a Perdido
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(pet.id)}
                          className="flex items-center gap-1.5 bg-coral text-white px-4 py-2 rounded-tag hover:bg-coral/90 transition-colors text-sm font-medium"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
