import { NextRequest } from 'next/server';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { geocodeAddress, reverseGeocode } from '@/lib/geocoding';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');

    // Geocoding: dirección → coordenadas
    if (address) {
      const coords = await geocodeAddress(address);
      if (!coords) {
        return errorResponse('Could not geocode address', 404);
      }
      return successResponse({
        address,
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
    }

    // Reverse geocoding: coordenadas → dirección
    if (lat && lon) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lon);

      if (isNaN(latitude) || isNaN(longitude)) {
        return errorResponse('Invalid coordinates', 400);
      }

      const streetAddress = await reverseGeocode(latitude, longitude);
      return successResponse({
        latitude,
        longitude,
        address: streetAddress || 'Ubicación desconocida',
      });
    }

    return errorResponse('Provide either address or coordinates (lat, lon)', 400);
  } catch (error) {
    console.error('Geocoding error:', error);
    return errorResponse('Geocoding service error', 500);
  }
}
