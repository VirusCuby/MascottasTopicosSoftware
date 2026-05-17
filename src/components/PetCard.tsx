'use client';

interface PetCardProps {
  id: number;
  type: string;
  gender: string;
  size: string;
  primaryColor: string;
  status: string;
  description?: string;
  images: any[];
  location?: any;
  user?: any;
}

export default function PetCard({
  id,
  type,
  gender,
  size,
  primaryColor,
  status,
  description,
  images,
  location,
  user,
}: PetCardProps) {
  const imageUrl = images?.[0]?.imageUrl || 'https://via.placeholder.com/300x200?text=Mascota';
  
  const statusColors = {
    lost: 'bg-red-100 text-red-800',
    found: 'bg-green-100 text-green-800',
    adoption: 'bg-blue-100 text-blue-800',
  };

  const statusLabels = {
    lost: '🔴 Perdido',
    found: '🟢 Encontrado',
    adoption: '💙 Adopción',
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        <img
          src={imageUrl}
          alt={`${type} ${primaryColor}`}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Mascota';
          }}
        />
        <span className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
          {statusLabels[status as keyof typeof statusLabels]}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">
            {type === 'dog' ? '🐕' : type === 'cat' ? '🐈' : '🐾'} {primaryColor}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3 text-sm text-gray-600">
          <div>
            <span className="font-medium">Género:</span> {gender === 'male' ? 'Macho' : 'Hembra'}
          </div>
          <div>
            <span className="font-medium">Tamaño:</span> {size}
          </div>
        </div>

        {description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{description}</p>
        )}

        {location && (
          <div className="text-sm text-gray-600 mb-3">
            <span className="font-medium">📍 {location.district}</span>
            {location.address && <p>{location.address}</p>}
          </div>
        )}

        {user && (
          <div className="border-t pt-3 text-sm">
            <p className="text-gray-700">
              <span className="font-medium">Contacto:</span> {user.name}
            </p>
            {user.phone && <p className="text-gray-600">{user.phone}</p>}
            <p className="text-gray-600">{user.email}</p>
          </div>
        )}

        <a
          href={`/mascotas/${id}`}
          className="mt-3 w-full inline-block text-center bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors font-medium"
        >
          Ver Detalles
        </a>
      </div>
    </div>
  );
}
