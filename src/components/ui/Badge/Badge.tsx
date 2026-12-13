import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'brand' | 'accent' | 'energy' | 'success' | 'error';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border-default)]',
  brand: 'bg-[var(--color-surface-brand)] text-[var(--color-text-primary)] border-transparent',
  accent: 'bg-[var(--color-surface-accent)] text-[var(--color-success-text)] border-transparent',
  energy: 'bg-[var(--color-surface-energy)] text-[var(--color-text-primary)] border-transparent',
  success: 'bg-[var(--color-success-surface)] text-[var(--color-success-text)] border-transparent',
  error: 'bg-[var(--color-error-surface)] text-[var(--color-error-text)] border-transparent',
};

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border px-3 py-1 text-caption',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
