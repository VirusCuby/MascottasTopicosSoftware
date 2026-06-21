import { motion, type HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'danger';
  isLoading?: boolean;
}

export default function Button({
  variant = 'primary',
  isLoading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    'px-4 py-2 rounded-tag font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-marigold text-ink hover:bg-marigold/90 focus:ring-marigold',
    secondary: 'bg-transparent text-ink border border-ink/20 hover:bg-ink/5 focus:ring-ink/30',
    danger: 'bg-coral text-white hover:bg-coral/90 focus:ring-coral',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`${baseStyles} ${variantStyles[variant]} ${className ?? ''}`}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Cargando...
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}
