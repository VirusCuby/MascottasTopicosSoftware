/**
 * Utility para subir imágenes a Cloudinary a través del backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function uploadToCloudinary(file: File, token: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Error al subir imagen');
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Error desconocido al subir imagen'
    );
  }
}
