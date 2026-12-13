import { useId, type ReactNode } from 'react';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface EditorialSplitLayoutProps {
  /** Left storytelling panel on desktop; compact editorial header on mobile */
  visualPanel: ReactNode;
  sectionLabel?: string;
  question: string;
  description?: string;
  reassurance?: string;
  children: ReactNode;
  navigation?: ReactNode;
  className?: string;
}

/**
 * Signature 40:60 optical split-screen layout for onboarding and high-impact questions.
 */
export function EditorialSplitLayout({
  visualPanel,
  sectionLabel,
  question,
  description,
  reassurance,
  children,
  navigation,
  className,
}: EditorialSplitLayoutProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'grid w-full items-center gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-14 xl:gap-20',
        className,
      )}
    >
      <div className="w-full">{visualPanel}</div>

      <ContentReveal className="flex min-w-0 flex-col">
        {sectionLabel ? <EditorialLabel className="mb-3">{sectionLabel}</EditorialLabel> : null}

        <h1 id={headingId} className="text-question-heading text-[var(--color-text-primary)]">
          {question}
        </h1>

        {description ? (
          <p className="mt-4 max-w-[var(--content-default)] text-body-large text-[var(--color-text-secondary)]">
            {description}
          </p>
        ) : null}

        <div className="mt-8 w-full max-w-[var(--content-default)]">{children}</div>

        {reassurance ? (
          <p className="mt-4 text-body-small text-[var(--color-text-muted)]">{reassurance}</p>
        ) : null}

        {navigation ? (
          <div className="mt-8 max-w-[var(--content-default)]">{navigation}</div>
        ) : null}
      </ContentReveal>
    </section>
  );
}
