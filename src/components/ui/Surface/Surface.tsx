import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type SurfaceVariant = 'flat' | 'elevated' | 'floating' | 'brand' | 'accent';

export interface SurfaceProps {
  children: ReactNode;
  variant?: SurfaceVariant;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'aside';
}

const variantClasses: Record<SurfaceVariant, string> = {
  flat: 'bg-[var(--color-surface-primary)] border border-[var(--color-border-subtle)] shadow-none',
  elevated:
    'bg-[var(--color-surface-elevated)] border border-[var(--color-border-default)] shadow-[var(--shadow-subtle)]',
  floating:
    'bg-[var(--color-surface-elevated)] border border-[var(--color-border-default)] shadow-[var(--shadow-floating)]',
  brand: 'bg-[var(--color-surface-brand)] border border-transparent shadow-none',
  accent: 'bg-[var(--color-surface-accent)] border border-transparent shadow-none',
};

export function Surface({
  children,
  variant = 'flat',
  className,
  as: Component = 'div',
}: SurfaceProps) {
  return (
    <Component
      className={cn('rounded-[var(--panel-radius)] p-6', variantClasses[variant], className)}
    >
      {children}
    </Component>
  );
}
