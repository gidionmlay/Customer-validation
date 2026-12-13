import { useId, type ReactNode } from 'react';
import { ContentFrame } from '@/components/layout/ContentFrame/ContentFrame';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface ModularSelectionLayoutProps {
  sectionLabel?: string;
  question: string;
  description?: string;
  /** Preferred desktop column count; automatically collapses on smaller viewports */
  columns?: 1 | 2 | 3;
  children: ReactNode;
  navigation?: ReactNode;
  className?: string;
}

const gridColumnClasses: Record<NonNullable<ModularSelectionLayoutProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
};

/**
 * Expressive card-grid layout for single and unlimited multiple-selection questions.
 */
export function ModularSelectionLayout({
  sectionLabel,
  question,
  description,
  columns = 2,
  children,
  navigation,
  className,
}: ModularSelectionLayoutProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={cn('w-full', className)}>
      <ContentFrame width="wide">
        <ContentReveal className="flex flex-col">
          {sectionLabel ? <EditorialLabel className="mb-3">{sectionLabel}</EditorialLabel> : null}

          <h1
            id={headingId}
            className="max-w-[var(--content-default)] text-question-heading text-[var(--color-text-primary)]"
          >
            {question}
          </h1>

          {description ? (
            <p className="mt-4 max-w-[var(--content-default)] text-body-large text-[var(--color-text-secondary)]">
              {description}
            </p>
          ) : null}

          <div className={cn('mt-8 grid gap-3.5 sm:gap-4', gridColumnClasses[columns])}>
            {children}
          </div>

          {navigation ? <div className="mt-8 w-full">{navigation}</div> : null}
        </ContentReveal>
      </ContentFrame>
    </section>
  );
}
