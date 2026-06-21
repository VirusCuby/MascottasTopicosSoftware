import React, { useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className, id, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full px-3 py-2 bg-white border border-ink/15 rounded-tag focus:outline-none focus:ring-2 focus:ring-marigold focus:border-transparent ${
          error ? 'border-coral' : ''
        } ${className ?? ''}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1 text-sm text-coral">
          {error}
        </p>
      )}
    </div>
  );
}
