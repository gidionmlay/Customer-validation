import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export function Radio({
  label,
  description,
  disabled,
  checked,
  id: providedId,
  className,
  ...rest
}: RadioProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <label
      htmlFor={id}
      className={cn(
        'group flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] p-1.5 select-none',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="radio"
          disabled={disabled}
          checked={checked}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={cn(
            'flex h-5 w-5 items-center justify-center rounded-full border transition-colors duration-[var(--duration-fast)]',
            'border-[var(--color-border-default)] bg-[var(--color-surface-primary)]',
            'group-hover:border-[var(--color-border-interactive)]',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-focus-ring)] peer-focus-visible:ring-offset-2',
            'peer-checked:border-[var(--color-selected-border)] peer-checked:bg-[var(--color-selected-surface)]',
          )}
        >
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full bg-[var(--color-action-primary)] transition-transform duration-[var(--duration-fast)]',
              checked ? 'scale-100' : 'scale-0',
            )}
          />
        </span>
      </span>

      <span className="flex flex-col">
        <span className="text-body font-medium text-[var(--color-text-primary)]">{label}</span>
        {description ? (
          <span className="text-body-small text-[var(--color-text-secondary)]">{description}</span>
        ) : null}
      </span>
    </label>
  );
}

export interface RadioGroupProps {
  legend: string;
  children: ReactNode;
  className?: string;
}

export function RadioGroup({ legend, children, className }: RadioGroupProps) {
  return (
    <fieldset className={cn('flex flex-col gap-2 border-0 p-0 m-0', className)}>
      <legend className="mb-2 text-body-small font-semibold text-[var(--color-text-primary)]">
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}
