'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { apiClient } from '@/lib/api-client';
import { uploadToCloudinary } from '@/lib/cloudinary';

const PET_TYPES = [
  { label: 'Perro', value: 'dog' },
  { label: 'Gato', value: 'cat' },
  { label: 'Ave', value: 'bird' },
  { label: 'Otro', value: 'other' },
];

const PET_GENDERS = [
  { label: 'Macho', value: 'male' },
  { label: 'Hembra', value: 'female' },
];

const PET_SIZES = [
  { label: 'Pequeño', value: 'small' },
  { label: 'Mediano', value: 'medium' },
  { label: 'Grande', value: 'large' },
];

const PET_STATUS = [
  { label: 'Perdido', value: 'lost' },
  { label: 'Encontrado', value: 'found' },
  { label: 'En Adopción', value: 'adoption' },
];

const DISTRICTS = [
  { label: 'Trujillo', value: 'Trujillo' },
  { label: 'El Porvenir', value: 'El Porvenir' },
  { label: 'Víctor Larco', value: 'Victor Larco' },
  { label: 'La Esperanza', value: 'La Esperanza' },
  { label: 'Moche', value: 'Moche' },
];

export default function ReportPetForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    type: '',
    gender: '',
    size: '',
    primaryColor: '',
    description: '',
    status: '',
    district: '',
    address: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files).slice(0, 5); // Máximo 5 imágenes
    setSelectedImages(fileArray);

    // Crear previsualizaciones
    const urls = fileArray.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setPreviewUrls((prev) => {
      const newUrls = prev.filter((_, i) => i !== index);
      return newUrls;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        throw new Error('Debes iniciar sesión para reportar una mascota');
      }

      if (!formData.type || !formData.gender || !formData.size || !formData.primaryColor || !formData.status) {
        throw new Error('Por favor completa todos los campos requeridos');
      }

      if (selectedImages.length === 0) {
        throw new Error('Por favor selecciona al menos una imagen');
      }

      // Subir imágenes a Cloudinary
      setUploadingImage(true);
      const imageUrls: string[] = [];

      for (const file of selectedImages) {
        try {
          const url = await uploadToCloudinary(file, token);
          imageUrls.push(url);
        } catch (uploadErr) {
          console.error('Error subiendo imagen:', uploadErr);
          throw new Error('Error al subir una imagen. Intenta de nuevo.');
        }
      }
      setUploadingImage(false);

      // Crear mascota con URLs de imágenes
      const petData = {
        type: formData.type,
        gender: formData.gender,
        size: formData.size,
        primaryColor: formData.primaryColor,
        description: formData.description,
        status: formData.status,
        location: {
          district: formData.district,
          address: formData.address,
        },
        images: imageUrls,
      };

      const response = await apiClient.createPet(petData);
      setSuccess(true);

      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al reportar mascota');
    } finally {
      setLoading(false);
      setUploadingImage(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reportar Mascota</h1>

      {error && (
        <Alert type="error" message={error} onClose={() => setError(null)} />
      )}

      {success && (
        <Alert
          type="success"
          message="¡Mascota reportada exitosamente! Redirigiendo..."
        />
      )}

      <form onSubmit={handleSubmit} className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            name="status"
            label="Estado de la Mascota *"
            value={formData.status}
            onChange={handleChange}
            options={PET_STATUS}
            required
          />

          <Select
            name="type"
            label="Tipo de Mascota *"
            value={formData.type}
            onChange={handleChange}
            options={PET_TYPES}
            required
          />

          <Select
            name="gender"
            label="Género *"
            value={formData.gender}
            onChange={handleChange}
            options={PET_GENDERS}
            required
          />

          <Select
            name="size"
            label="Tamaño *"
            value={formData.size}
            onChange={handleChange}
            options={PET_SIZES}
            required
          />

          <Input
            type="text"
            name="primaryColor"
            label="Color Principal *"
            placeholder="Ejemplo: Marrón, Blanco, Gris"
            value={formData.primaryColor}
            onChange={handleChange}
            required
          />

          <Select
            name="district"
            label="Distrito"
            value={formData.district}
            onChange={handleChange}
            options={DISTRICTS}
          />
        </div>

        <Input
          type="text"
          name="address"
          label="Dirección Específica"
          placeholder="Jr. Principal 123"
          value={formData.address}
          onChange={handleChange}
        />

        <Textarea
          name="description"
          label="Descripción Adicional"
          placeholder="Proporciona detalles importantes: señas particulares, comportamiento, dónde fue visto por última vez, etc."
          value={formData.description}
          onChange={handleChange}
          rows={4}
        />

        {/* Sección de imágenes */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fotos de la Mascota * (Máximo 5)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-orange-500 transition">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              disabled={uploadingImage || loading}
              className="hidden"
              id="image-input"
            />
            <label htmlFor="image-input" className="cursor-pointer block">
              <div className="text-4xl mb-2">📸</div>
              <p className="text-gray-600 font-medium">Haz clic para seleccionar imágenes</p>
              <p className="text-sm text-gray-500">o arrastra y suelta</p>
            </label>
          </div>

          {/* Vista previa de imágenes */}
          {previewUrls.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">
                {previewUrls.length} imagen{previewUrls.length !== 1 ? 's' : ''} seleccionada{previewUrls.length !== 1 ? 's' : ''}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {previewUrls.map((url, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    {idx === 0 && (
                      <div className="absolute top-1 left-1 bg-orange-500 text-white text-xs px-2 py-1 rounded">
                        Principal
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <Button
            type="submit"
            variant="primary"
            isLoading={loading || uploadingImage}
            disabled={uploadingImage}
            className="flex-1 py-2"
          >
            {uploadingImage ? 'Subiendo imágenes...' : 'Reportar Mascota'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="flex-1 py-2"
            onClick={() => router.back()}
            disabled={uploadingImage || loading}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
}
