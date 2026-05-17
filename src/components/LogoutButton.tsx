'use client';

import { useRouter } from 'next/navigation';
import { logoutUser } from '@/app/actions/auth';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.push('/');
    router.refresh();
  };

  return (
    <button 
      onClick={handleLogout}
      className="hidden sm:inline-flex text-gray-500 hover:text-red-600 font-medium text-sm"
    >
      Salir
    </button>
  );
}