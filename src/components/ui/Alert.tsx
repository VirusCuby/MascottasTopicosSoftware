import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

interface AlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
}

export default function Alert({ type, message, onClose }: AlertProps) {
  const styles = {
    success: 'bg-moss/10 border-moss/30 text-moss',
    error: 'bg-coral/10 border-coral/30 text-coral',
    warning: 'bg-marigold/10 border-marigold/40 text-marigold',
    info: 'bg-sky/10 border-sky/30 text-sky',
  };

  const icons = {
    success: CheckCircle2,
    error: XCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const Icon = icons[type];

  return (
    <div className={`border rounded-tag p-4 flex justify-between items-center ${styles[type]}`}>
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 shrink-0" />
        <p className="text-ink">{message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className="ml-4 shrink-0 hover:opacity-70" aria-label="Cerrar">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
