'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Heart, ListChecks, Menu, MessageCircle, PawPrint, User, X } from 'lucide-react';
import NotificationsBell from './NotificationsBell';
import { clearAuth, onAuthChange } from '@/lib/auth-events';

const NAV_LINKS = [
  { href: '/perdidos', label: 'Perdidos' },
  { href: '/adopcion', label: 'Adopción' },
  { href: '/reportar', label: 'Reportar' },
];

const USER_LINKS = [
  { href: '/favoritos', label: 'Favoritos', icon: Heart },
  { href: '/mis-reportes', label: 'Mis Reportes', icon: ListChecks },
  { href: '/mensajes', label: 'Mensajes', icon: MessageCircle },
  { href: '/perfil', label: 'Perfil', icon: User },
];

export default function Navbar() {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromStorage = () => {
      setUserName(localStorage.getItem('userName') ?? '');
      setIsLoading(false);
    };

    // Hidrata el nombre de usuario desde localStorage tras el montaje en cliente
    syncFromStorage();

    // El Navbar vive en el layout raíz y persiste entre navegaciones, así que
    // no vuelve a montarse cuando el login/logout ocurre en otra página.
    // Este evento es cómo se entera de que debe releer localStorage.
    return onAuthChange(syncFromStorage);
  }, []);

  useEffect(() => {
    if (!isAccountOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAccountOpen]);

  const handleLogout = () => {
    // clearAuth() dispara el evento que ya escuchamos arriba y actualiza userName
    clearAuth();
    setIsAccountOpen(false);
    setIsMenuOpen(false);
    router.push('/');
  };

  return (
    <nav className="bg-paper border-b border-ink/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-1.5">
              <PawPrint className="h-6 w-6 text-marigold" />
              <span className="font-display text-xl font-semibold text-ink">Mascotas Trux</span>
            </Link>
            <div className="hidden md:flex md:space-x-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex items-center text-sm font-medium text-ink/70 hover:text-ink transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {!isLoading && userName && (
              <>
                <NotificationsBell />

                <div className="relative" ref={accountMenuRef}>
                  <button
                    onClick={() => setIsAccountOpen((open) => !open)}
                    className="flex items-center gap-2 pl-2 pr-1 py-1.5 rounded-tag hover:bg-ink/5 transition-colors"
                    aria-expanded={isAccountOpen}
                  >
                    <div className="w-7 h-7 rounded-full bg-marigold/20 flex items-center justify-center">
                      <User className="h-4 w-4 text-marigold" />
                    </div>
                    <span className="text-sm font-medium text-ink/80">{userName}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-ink/40" />
                  </button>

                  <AnimatePresence>
                    {isAccountOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 bg-white stitched-border rounded-tag shadow-lg overflow-hidden"
                      >
                        {USER_LINKS.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink/80 hover:bg-ink/5 transition-colors"
                          >
                            <link.icon className="h-4 w-4 text-ink/40" />
                            {link.label}
                          </Link>
                        ))}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-coral hover:bg-coral/5 transition-colors border-t border-ink/10"
                        >
                          Salir
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
            {!isLoading && !userName && (
              <>
                <Link href="/registro" className="text-sm font-medium text-ink/70 hover:text-ink">
                  Crear cuenta
                </Link>
                <Link href="/login" className="text-sm font-medium text-ink/70 hover:text-ink">
                  Iniciar Sesión
                </Link>
              </>
            )}
            <Link
              href="/reportar"
              className="inline-flex items-center justify-center px-4 py-2 rounded-tag text-sm font-semibold text-ink bg-marigold hover:bg-marigold/90 transition-colors"
            >
              Publicar
            </Link>
          </div>

          <button
            onClick={() => setIsMenuOpen((open) => !open)}
            className="md:hidden inline-flex items-center justify-center p-2 text-ink"
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-ink/10 bg-paper overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-sm font-medium text-ink/80"
                >
                  {link.label}
                </Link>
              ))}
              {!isLoading && userName ? (
                <>
                  <div className="pt-2 border-t border-ink/10 text-xs font-semibold uppercase tracking-wide text-ink/40">
                    Hola, {userName}
                  </div>
                  {USER_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2.5 text-sm font-medium text-ink/80"
                    >
                      <link.icon className="h-4 w-4 text-ink/40" />
                      {link.label}
                    </Link>
                  ))}
                  <button onClick={handleLogout} className="block text-sm font-medium text-coral">
                    Salir
                  </button>
                </>
              ) : (
                !isLoading && (
                  <>
                    <Link
                      href="/registro"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-sm font-medium text-ink/80"
                    >
                      Crear cuenta
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-sm font-medium text-ink/80"
                    >
                      Iniciar Sesión
                    </Link>
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
