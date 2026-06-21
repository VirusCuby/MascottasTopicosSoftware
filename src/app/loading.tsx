import { PawPrint } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
      <PawPrint className="h-8 w-8 text-marigold animate-bounce" />
      <p className="text-ink/50 text-sm">Cargando...</p>
    </div>
  );
}
