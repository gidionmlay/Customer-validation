import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const variantConfig: Record<
  AlertVariant,
  { container: string; icon: typeof Info; role: 'status' | 'alert' }
> = {
  info: {
    container:
      'bg-[var(--color-selected-surface)] text-[var(--color-text-primary)] border-[var(--color-surface-brand)]',
    icon: Info,
    role: 'status',
  },
  success: {
    container:
      'bg-[var(--color-success-surface)] text-[var(--color-success-text)] border-[var(--color-success-surface)]',
    icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    container:
      'bg-[var(--color-warning-surface)] text-[var(--color-warning-text)] border-[var(--color-surface-energy)]',
    icon: AlertTriangle,
    role: 'status',
  },
  error: {
    container:
      'bg-[var(--color-error-surface)] text-[var(--color-error-text)] border-[var(--color-error-text)]/25',
    icon: AlertCircle,
    role: 'alert',
  },
};

export function Alert({ variant = 'info', title, children, className }: AlertProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div
      role={config.role}
      className={cn(
        'flex items-start gap-3 rounded-[var(--card-radius)] border p-4',
        config.container,
        className,
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <div className="min-w-0 flex-1 text-body-small">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? 'mt-0.5' : undefined}>{children}</div>
      </div>
    </div>
  );
}
