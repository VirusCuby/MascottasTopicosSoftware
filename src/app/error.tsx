'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <AlertTriangle className="h-10 w-10 text-coral mb-4" />
      <h2 className="font-display text-2xl font-semibold text-ink mb-2">Algo salió mal</h2>
      <p className="text-ink/60 mb-6 max-w-md">
        No pudimos cargar esta página. Intenta de nuevo en unos segundos.
      </p>
      <button
        onClick={reset}
        className="px-5 py-2.5 rounded-tag bg-marigold text-ink font-semibold hover:bg-marigold/90 transition-colors"
      >
        Intentar de nuevo
      </button>
    </div>
  );
}
