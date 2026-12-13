import { useId, useRef, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  description?: string;
  error?: string;
  showCharacterCount?: boolean;
  minHeight?: number;
  autoResize?: boolean;
}

export function Textarea({
  label,
  description,
  error,
  showCharacterCount = false,
  minHeight = 128,
  autoResize = false,
  required,
  disabled,
  maxLength,
  value,
  defaultValue,
  onChange,
  id: providedId,
  className,
  style,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  const currentLength =
    typeof value === 'string'
      ? value.length
      : typeof defaultValue === 'string'
        ? defaultValue.length
        : 0;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (autoResize && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(minHeight, textareaRef.current.scrollHeight)}px`;
    }
    onChange?.(event);
  };

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-body-small font-medium text-[var(--color-text-primary)]">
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

      <textarea
        ref={textareaRef}
        id={id}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        style={{ minHeight: `${minHeight}px`, ...style }}
        className={cn(
          'w-full rounded-[var(--input-radius)] border bg-[var(--color-surface-primary)] px-4 py-3 text-body text-[var(--color-text-primary)]',
          'placeholder:text-[var(--color-text-muted)] transition-colors duration-[var(--duration-standard)] resize-y',
          'hover:border-[var(--color-border-interactive)]',
          'focus:border-[var(--color-border-interactive)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]/25',
          'disabled:cursor-not-allowed disabled:bg-[var(--color-disabled-surface)] disabled:text-[var(--color-disabled-text)] disabled:border-[var(--color-border-subtle)]',
          error
            ? 'border-[var(--color-error-text)] focus:border-[var(--color-error-text)] focus:ring-[var(--color-error-text)]/20'
            : 'border-[var(--color-border-default)]',
        )}
        {...rest}
      />

      <div className="flex items-start justify-between gap-4">
        {error ? (
          <p id={errorId} role="alert" className="text-body-small text-[var(--color-error-text)]">
            {error}
          </p>
        ) : (
          <span />
        )}

        {showCharacterCount ? (
          <span className="text-caption text-[var(--color-text-muted)] tabular-nums">
            {maxLength ? `${currentLength} / ${maxLength}` : `${currentLength}`}
          </span>
        ) : null}
      </div>
    </div>
  );
}
