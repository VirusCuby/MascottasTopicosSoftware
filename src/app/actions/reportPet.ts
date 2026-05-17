'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { v2 as cloudinary } from 'cloudinary';
import { getSession } from '@/lib/session';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function createPetReport(formData: FormData) {
  try {
    // 1. Verificar Sesión
    const session = await getSession();
    if (!session || !session.userId) {
      throw new Error('Debes iniciar sesión para reportar una mascota');
    }

    const userId = session.userId as string;

    // 2. Extraer datos del formulario
    const status = formData.get('status') as string; // 'lost' o 'found'
    const type = formData.get('type') as string;
    const gender = formData.get('gender') as string;
    const size = formData.get('size') as string;
    const primaryColor = formData.get('primaryColor') as string;
    const district = formData.get('district') as string;
    const address = formData.get('address') as string;
    const description = formData.get('description') as string;
    
    // 3. Manejo de Imagen con Cloudinary
    let imageUrl = 'https://res.cloudinary.com/demo/image/upload/c_scale,w_400/mascotas_ejemplo.jpg'; // URl Default si no hay foto

    const file = formData.get('image') as File | null;

    if (
      file && 
      file.size > 0 && 
      process.env.CLOUDINARY_CLOUD_NAME && 
      process.env.CLOUDINARY_CLOUD_NAME !== 'pega-tu-cloud-name-aqui'
    ) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Data = buffer.toString('base64');
      
      const fileUri = `data:${file.type};base64,${base64Data}`;
      
      // Upload al servidor de Cloudinary
      try {
        const uploadResponse = await cloudinary.uploader.upload(fileUri, {
          folder: 'mascotas_trux',
        });
        imageUrl = uploadResponse.secure_url;
      } catch (cloudinaryError: any) {
        console.error('Error de Cloudinary:', cloudinaryError);
        throw new Error('Error al subir la imagen a Cloudinary. Verifica tus credenciales.');
      }
    }

    // 4. Coordenadas aproximadas por distrito (Trujillo)
    let lat = -8.109;
    let lng = -79.021;
    if (district === 'El Porvenir') { lat = -8.082; lng = -79.001; }
    else if (district === 'Victor Larco') { lat = -8.133; lng = -79.043; }

    // 5. Crear el reporte en Prisma
    await prisma.pet.create({
      data: {
        userId: parseInt(userId),
        status,
        type,
        gender,
        size,
        primaryColor,
        description,
        location: {
          create: {
            district,
            address,
            latitude: lat,
            longitude: lng,
          },
        },
        images: {
          create: {
            imageUrl,
            isMain: true,
          },
        },
      },
    });
  } catch (error) {
    console.error('Error al crear el reporte:', error);
    // Throw error so client can catch and show alert
    throw new Error(error instanceof Error ? error.message : 'Error desconocido al registrar la mascota');
  }

  // 6. Refrescar cachés y redirigir
  revalidatePath('/');
  revalidatePath('/perdidos');
  return { success: true };
}