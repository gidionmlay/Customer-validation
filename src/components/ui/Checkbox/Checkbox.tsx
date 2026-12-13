import { useEffect, useId, useRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';
import { AnimatedCheckbox } from './AnimatedCheckbox';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  indeterminate?: boolean;
}

export function Checkbox({
  label,
  description,
  indeterminate = false,
  disabled,
  checked,
  id: providedId,
  className,
  ...rest
}: CheckboxProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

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
          ref={inputRef}
          id={id}
          type="checkbox"
          disabled={disabled}
          checked={checked}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...rest}
        />
        <AnimatedCheckbox
          checked={Boolean(checked)}
          indeterminate={indeterminate}
          disabled={disabled}
          className="peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-focus-ring)] peer-focus-visible:ring-offset-2"
        />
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
