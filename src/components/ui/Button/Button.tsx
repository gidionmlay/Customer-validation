import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PRESS_TRANSITION } from '@/config/motion';
import { Spinner } from '@/components/ui/Spinner/Spinner';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'text' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  loadingLabel?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    'bg-[var(--color-action-primary)] text-[var(--color-text-inverse)] border border-transparent',
    'hover:bg-[var(--color-action-primary-hover)] active:bg-[var(--color-action-primary-active)]',
    'disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)]',
  ].join(' '),
  secondary: [
    'bg-[var(--color-surface-brand)] text-[var(--color-text-primary)] border border-transparent',
    'hover:bg-[var(--color-selected-surface)] active:bg-[var(--color-surface-brand)]',
    'disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)]',
  ].join(' '),
  outline: [
    'bg-[var(--color-surface-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)]',
    'hover:border-[var(--color-border-interactive)] hover:bg-[var(--color-surface-secondary)]',
    'disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)] disabled:border-[var(--color-border-subtle)]',
  ].join(' '),
  ghost: [
    'bg-transparent text-[var(--color-text-primary)] border border-transparent',
    'hover:bg-[var(--color-selected-surface)]/60',
    'disabled:text-[var(--color-disabled-text)] disabled:hover:bg-transparent',
  ].join(' '),
  text: [
    'bg-transparent text-[var(--color-action-primary)] border border-transparent underline-offset-4',
    'hover:underline hover:text-[var(--color-action-primary-hover)]',
    'disabled:text-[var(--color-disabled-text)] disabled:no-underline',
  ].join(' '),
  icon: [
    'bg-[var(--color-surface-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)]',
    'hover:border-[var(--color-border-interactive)] hover:bg-[var(--color-selected-surface)]/50',
    'disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)]',
  ].join(' '),
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-sm gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-base gap-2',
  lg: 'min-h-[52px] px-6 py-3 text-base gap-2.5',
};

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] min-w-[40px] p-2',
  md: 'min-h-[44px] min-w-[44px] p-2.5',
  lg: 'min-h-[52px] min-w-[52px] p-3',
};

export function Button({
  variant = 'primary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  loading = false,
  loadingLabel = 'Loading',
  disabled = false,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileTap={isDisabled || prefersReduced ? undefined : { scale: 0.98 }}
      transition={PRESS_TRANSITION}
      onClick={isDisabled ? undefined : onClick}
      className={cn(
        'inline-flex items-center justify-center font-medium select-none',
        'rounded-[var(--btn-radius)] transition-colors duration-[var(--duration-fast)]',
        'cursor-pointer disabled:cursor-not-allowed',
        variant === 'icon' ? iconSizeClasses[size] : sizeClasses[size],
        variantClasses[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <>
          <Spinner size="sm" label={loadingLabel} />
          {children ? <span>{children}</span> : null}
        </>
      ) : (
        <>
          {leadingIcon ? (
            <span className="inline-flex shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}
          {children}
          {trailingIcon ? (
            <span className="inline-flex shrink-0" aria-hidden="true">
              {trailingIcon}
            </span>
          ) : null}
        </>
      )}
    </motion.button>
  );
}
