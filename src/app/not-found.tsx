import Link from 'next/link';
import { PawPrint } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <PawPrint className="h-10 w-10 text-ink/20 mb-4" />
      <h2 className="font-display text-2xl font-semibold text-ink mb-2">
        Esta mascota se nos escapó
      </h2>
      <p className="text-ink/60 mb-6 max-w-md">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-tag bg-marigold text-ink font-semibold hover:bg-marigold/90 transition-colors"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
