import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface SurveyShellProps {
  header?: ReactNode;
  progress?: ReactNode;
  navigation?: ReactNode;
  children: ReactNode;
  className?: string;
  mainClassName?: string;
}

/**
 * Top-level reusable application shell for the survey experience.
 * Decoupled from individual questions and specific visual layouts.
 */
export function SurveyShell({
  header,
  progress,
  navigation,
  children,
  className,
  mainClassName,
}: SurveyShellProps) {
  return (
    <div
      className={cn(
        'flex min-h-[100dvh] flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]',
        className,
      )}
    >
      {header}
      {progress}

      <main
        className={cn(
          'mx-auto flex w-full max-w-[var(--layout-balanced-max)] flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12',
          mainClassName,
        )}
      >
        {children}
        {navigation ? <div className="mt-8 w-full">{navigation}</div> : null}
      </main>
    </div>
  );
}
