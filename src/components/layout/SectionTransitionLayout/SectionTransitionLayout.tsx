import { useId, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { ContentFrame } from '@/components/layout/ContentFrame/ContentFrame';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { Button, EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SectionTransitionLayoutProps {
  sectionNumber?: string;
  statement: string;
  supportingLine?: string;
  /** @deprecated Illustrations are no longer rendered in production transitions. */
  graphic?: ReactNode;
  continueLabel?: string;
  onContinue?: () => void;
  navigation?: ReactNode;
  className?: string;
}

/**
 * Brief, calm editorial transition between major survey sections.
 * Uses a single-column centered composition without decorative illustrations.
 */
export function SectionTransitionLayout({
  sectionNumber,
  statement,
  supportingLine,
  continueLabel = 'Continue',
  onContinue,
  navigation,
  className,
}: SectionTransitionLayoutProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'mx-auto w-full max-w-[var(--content-default)] rounded-[var(--radius-xl)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-brand)]/35 px-6 py-10 sm:px-10 sm:py-12',
        className,
      )}
    >
      <ContentFrame width="default">
        <ContentReveal className="flex flex-col">
          <div
            aria-hidden="true"
            className="mb-4 h-1 w-10 rounded-[var(--radius-full)] bg-[var(--color-action-primary)]/45"
          />

          {sectionNumber ? (
            <EditorialLabel className="mb-3 text-[var(--color-action-primary)]">
              {sectionNumber}
            </EditorialLabel>
          ) : null}

          <h1
            id={headingId}
            tabIndex={-1}
            className="text-heading-1 text-[var(--color-text-primary)] outline-none"
          >
            {statement}
          </h1>

          {supportingLine ? (
            <p className="mt-4 max-w-[var(--content-narrow)] text-body-large text-[var(--color-text-secondary)]">
              {supportingLine}
            </p>
          ) : null}

          {navigation ? (
            <div className="mt-8">{navigation}</div>
          ) : onContinue ? (
            <div className="mt-8">
              <Button
                variant="primary"
                size="lg"
                onClick={onContinue}
                trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                {continueLabel}
              </Button>
            </div>
          ) : null}
        </ContentReveal>
      </ContentFrame>
    </section>
  );
}
