/**
 * Utility para subir imágenes a Cloudinary a través del backend
 */

export async function uploadToCloudinary(file: File, token: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    // URL relativa: ver el comentario equivalente en api-client.ts
    const response = await fetch('/api/upload', {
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
