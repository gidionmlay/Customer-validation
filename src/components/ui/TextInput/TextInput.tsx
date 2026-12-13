import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string;
  description?: string;
  error?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  hideLabel?: boolean;
}

export function TextInput({
  label,
  description,
  error,
  leadingIcon,
  trailingIcon,
  required,
  disabled,
  hideLabel = false,
  id: providedId,
  className,
  ...rest
}: TextInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className={cn(
          'text-body-small font-medium text-[var(--color-text-primary)]',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-error-text)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {description ? (
        <p id={descriptionId} className="text-body-small text-[var(--color-text-secondary)]">
          {description}
        </p>
      ) : null}

      <div className="relative flex items-center">
        {leadingIcon ? (
          <span
            className="pointer-events-none absolute left-3.5 inline-flex text-[var(--color-text-muted)]"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        ) : null}

        <input
          id={id}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            'min-h-[48px] w-full rounded-[var(--input-radius)] border bg-[var(--color-surface-primary)] px-4 py-2.5 text-body text-[var(--color-text-primary)]',
            'placeholder:text-[var(--color-text-muted)] transition-colors duration-[var(--duration-standard)]',
            'hover:border-[var(--color-border-interactive)]',
            'focus:border-[var(--color-border-interactive)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25',
            'disabled:cursor-not-allowed disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)] disabled:border-[var(--color-border-subtle)]',
            error
              ? 'border-[var(--color-error-text)] focus:border-[var(--color-error-text)] focus:ring-[var(--color-error-text)]/20'
              : 'border-[var(--color-border-default)]',
            leadingIcon ? 'pl-10' : undefined,
            trailingIcon ? 'pr-10' : undefined,
          )}
          {...rest}
        />

        {trailingIcon ? (
          <span
            className="pointer-events-none absolute right-3.5 inline-flex text-[var(--color-text-muted)]"
            aria-hidden="true"
          >
            {trailingIcon}
          </span>
        ) : null}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-body-small text-[var(--color-error-text)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
