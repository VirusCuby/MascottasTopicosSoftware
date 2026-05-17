import MapLoader from '@/components/MapLoader';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex-grow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero Section */}
        <div className="text-center py-16 px-4 sm:px-6 lg:px-8 bg-white rounded-2xl shadow-sm border border-gray-100 mb-10 text-gray-800">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl mb-4">
            Juntos podemos <span className="text-orange-600">reencontrarlos</span>
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Portal centralizado para reportar mascotas perdidas y encontradas en Trujillo y alrededores. Ayúdanos a que vuelvan a casa o encuentren una nueva.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/reportar?tipo=perdido" className="rounded-full px-8 py-3 bg-orange-600 text-white font-medium hover:bg-orange-700 transition">
              Perdí mi Mascota
            </Link>
            <Link href="/reportar?tipo=encontrado" className="rounded-full px-8 py-3 bg-white text-orange-600 border-2 border-orange-600 font-medium hover:bg-orange-50 transition">
              Encontré una Mascota
            </Link>
          </div>
        </div>

        {/* Map Section */}
        <div className="mb-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Reportes Recientes en el Mapa</h2>
              <p className="text-gray-500 mt-1">Descubre qué mascotas han sido reportadas cerca a ti.</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 relative z-0">
            <MapLoader />
          </div>
        </div>

      </div>
    </main>
  );
}
