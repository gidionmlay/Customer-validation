import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/Button/Button';

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'children' | 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
> {
  /** Required accessible label for screen readers */
  'aria-label': string;
  icon: ReactNode;
  variant?: Exclude<ButtonVariant, 'text' | 'icon'>;
  size?: ButtonSize;
  loading?: boolean;
}

export function IconButton({
  icon,
  variant = 'outline',
  size = 'md',
  loading = false,
  className,
  ...rest
}: IconButtonProps) {
  return (
    <Button
      variant={variant === 'outline' ? 'icon' : variant}
      size={size}
      loading={loading}
      className={className}
      {...rest}
    >
      <span className="inline-flex items-center justify-center" aria-hidden="true">
        {icon}
      </span>
    </Button>
  );
}
