import { cn } from '@/utils/cn';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn('w-px self-stretch bg-[var(--color-border-subtle)]', className)}
      />
    );
  }

  return (
    <hr className={cn('w-full border-0 border-t border-[var(--color-border-subtle)]', className)} />
  );
}
