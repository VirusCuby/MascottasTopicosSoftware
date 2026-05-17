/**
 * Geocoding usando Nominatim (OpenStreetMap)
 * API gratuita sin necesidad de tokens
 */

interface NominatimResult {
  lat: string;
  lon: string;
  address?: string;
}

export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
} | null> {
  try {
    // Agregar contexto de Perú/Trujillo si no está presente
    let searchAddress = address;
    if (!address.toLowerCase().includes('perú') && !address.toLowerCase().includes('peru')) {
      searchAddress = `${address}, Peru`;
    }

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        searchAddress
      )}&limit=1`,
      {
        headers: {
          'User-Agent': 'MascotasApp/1.0',
        },
      }
    );

    if (!response.ok) {
      console.error('Nominatim API error:', response.status);
      return null;
    }

    const results: NominatimResult[] = await response.json();

    if (results.length === 0) {
      console.warn('No coordinates found for address:', address);
      return null;
    }

    const result = results[0];
    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * Geocode múltiples direcciones en paralelo
 */
export async function geocodeAddresses(
  addresses: string[]
): Promise<Map<string, { latitude: number; longitude: number } | null>> {
  const results = new Map();

  const promises = addresses.map(async (addr) => {
    const coords = await geocodeAddress(addr);
    results.set(addr, coords);
  });

  await Promise.all(promises);
  return results;
}

/**
 * Reverse geocoding: obtener dirección desde coordenadas
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
      {
        headers: {
          'User-Agent': 'MascotasApp/1.0',
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result.address?.road || result.address?.street || result.display_name || null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
}
