import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, successResponse, errorResponse } from '@/lib/api-utils';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest): Promise<Response> {
  try {
    // Validar autenticación
    const payload = await requireAuth(request);
    if (payload instanceof Response) {
      return payload;
    }

    // Obtener el archivo
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return errorResponse('No file provided', 400);
    }

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      return errorResponse('File must be an image', 400);
    }

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return errorResponse('File size must be less than 5MB', 400);
    }

    // Convertir archivo a buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Subir a Cloudinary
    return new Promise<Response>((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'mascotas',
          resource_type: 'auto',
          public_id: `pet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            resolve(errorResponse('Error uploading to Cloudinary', 500));
          } else {
            resolve(
              successResponse({
                message: 'Image uploaded successfully',
                url: result?.secure_url,
              })
            );
          }
        }
      );

      uploadStream.end(buffer);
    });
  } catch (error) {
    console.error('Upload error:', error);
    return errorResponse(
      error instanceof Error ? error.message : 'Upload failed',
      500
    );
  }
}
