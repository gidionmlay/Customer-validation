import { useId, type ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ContentFrame } from '@/components/layout/ContentFrame/ContentFrame';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { Badge, EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface WrittenResponseLayoutProps {
  sectionLabel?: string;
  question: string;
  description?: string;
  optionalLabel?: string;
  reassurance?: string;
  children: ReactNode;
  navigation?: ReactNode;
  className?: string;
}

/**
 * Calm, narrow-width editorial layout for open-ended reflective responses.
 */
export function WrittenResponseLayout({
  sectionLabel,
  question,
  description,
  optionalLabel,
  reassurance,
  children,
  navigation,
  className,
}: WrittenResponseLayoutProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={cn('w-full', className)}>
      <ContentFrame width="narrow">
        <ContentReveal className="flex flex-col">
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            {sectionLabel ? <EditorialLabel>{sectionLabel}</EditorialLabel> : null}
            {optionalLabel ? <Badge variant="neutral">{optionalLabel}</Badge> : null}
          </div>

          <h1 id={headingId} className="text-question-heading text-[var(--color-text-primary)]">
            {question}
          </h1>

          {description ? (
            <p className="mt-4 text-body-large text-[var(--color-text-secondary)]">{description}</p>
          ) : null}

          <div className="mt-8 w-full">{children}</div>

          {reassurance ? (
            <div className="mt-4 flex items-center gap-2 text-body-small text-[var(--color-text-muted)]">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[var(--color-success-text)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{reassurance}</span>
            </div>
          ) : null}

          {navigation ? <div className="mt-8 w-full">{navigation}</div> : null}
        </ContentReveal>
      </ContentFrame>
    </section>
  );
}
