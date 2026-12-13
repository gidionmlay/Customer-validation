import { useId, type ReactNode } from 'react';
import { ContentFrame } from '@/components/layout/ContentFrame/ContentFrame';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface ConversationalLayoutProps {
  sectionLabel?: string;
  question: string;
  description?: string;
  sideGraphic?: ReactNode;
  children: ReactNode;
  navigation?: ReactNode;
  className?: string;
}

/**
 * Focused conversational layout for sensitive financial, frequency, and rating questions.
 */
export function ConversationalLayout({
  sectionLabel,
  question,
  description,
  sideGraphic,
  children,
  navigation,
  className,
}: ConversationalLayoutProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={cn('relative w-full', className)}>
      {sideGraphic ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 hidden w-44 -translate-y-1/2 opacity-80 xl:block"
        >
          {sideGraphic}
        </div>
      ) : null}

      <ContentFrame width="default">
        <ContentReveal className="flex flex-col">
          {sectionLabel ? <EditorialLabel className="mb-3">{sectionLabel}</EditorialLabel> : null}

          <h1 id={headingId} className="text-question-heading text-[var(--color-text-primary)]">
            {question}
          </h1>

          {description ? (
            <p className="mt-4 text-body-large text-[var(--color-text-secondary)]">{description}</p>
          ) : null}

          <div className="mt-8 w-full">{children}</div>

          {navigation ? <div className="mt-8 w-full">{navigation}</div> : null}
        </ContentReveal>
      </ContentFrame>
    </section>
  );
}
