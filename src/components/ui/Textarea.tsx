import React, { useId } from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({
  label,
  error,
  className,
  id,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold uppercase tracking-wide text-ink/60 mb-1">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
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
