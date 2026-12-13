import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type ContentWidth = 'narrow' | 'default' | 'wide' | 'full';

export interface ContentFrameProps {
  children: ReactNode;
  width?: ContentWidth;
  className?: string;
}

const widthClasses: Record<ContentWidth, string> = {
  narrow: 'max-w-[var(--content-narrow)]',
  default: 'max-w-[var(--content-default)]',
  wide: 'max-w-[var(--content-wide)]',
  full: 'max-w-[var(--layout-max)]',
};

export function ContentFrame({ children, width = 'default', className }: ContentFrameProps) {
  return <div className={cn('mx-auto w-full', widthClasses[width], className)}>{children}</div>;
}
