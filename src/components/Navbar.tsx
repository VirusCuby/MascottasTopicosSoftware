'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NotificationsBell from './NotificationsBell';

export default function Navbar() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const storedName = localStorage.getItem('userName');
    if (storedName) {
      setUserName(storedName);
    }
    setIsLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    router.push('/');
  };

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center">
              <span className="text-orange-500 text-2xl font-bold">Mascotas Trux</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link href="/perdidos" className="border-transparent text-gray-700 hover:border-orange-500 hover:text-orange-500 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
                Perdidos
              </Link>
              <Link href="/adopcion" className="border-transparent text-gray-700 hover:border-orange-500 hover:text-orange-500 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
                Adopción
              </Link>
              <Link href="/reportar" className="border-transparent text-gray-700 hover:border-orange-500 hover:text-orange-500 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
                Reportar
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {!isLoading && userName && (
              <>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  Hola, {userName}
                </span>
                <NotificationsBell />
                <Link href="/favoritos" className="text-gray-700 hover:text-orange-500 text-sm font-medium transition-colors">
                  Favoritos
                </Link>
                <Link href="/mis-reportes" className="text-gray-700 hover:text-orange-500 text-sm font-medium transition-colors">
                  Mis Reportes
                </Link>
                <Link href="/mensajes" className="text-gray-700 hover:text-orange-500 text-sm font-medium transition-colors">
                  Mensajes
                </Link>
                <Link href="/perfil" className="text-gray-700 hover:text-orange-500 text-sm font-medium transition-colors">
                  Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-orange-500 text-sm font-medium transition-colors"
                >
                  Salir
                </button>
              </>
            )}
            {!isLoading && !userName && (
              <Link href="/login" className="hidden sm:inline-flex text-gray-600 hover:text-gray-900 font-medium text-sm">
                Iniciar Sesión
              </Link>
            )}
            <Link href="/reportar" className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 transition-colors">
              Publicar
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}