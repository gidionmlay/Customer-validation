import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface EditorialLabelProps {
  children: ReactNode;
  className?: string;
}

export function EditorialLabel({ children, className }: EditorialLabelProps) {
  return (
    <span
      className={cn('inline-block text-editorial-label text-[var(--color-text-muted)]', className)}
    >
      {children}
    </span>
  );
}
