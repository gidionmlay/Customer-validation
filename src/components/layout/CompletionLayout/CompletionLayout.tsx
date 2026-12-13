import { useId, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ContentFrame } from '@/components/layout/ContentFrame/ContentFrame';
import { ContentReveal } from '@/components/motion/ContentReveal';
import { EditorialLabel, Surface } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface CompletionLayoutProps {
  eyebrow?: string;
  heading: string;
  supportingMessage: string;
  graphic?: ReactNode;
  followUpContent?: ReactNode;
  actions?: ReactNode;
  researchAttribution?: string;
  className?: string;
}

/**
 * Calm, rewarding completion layout structure.
 * Supports personalization, follow-up participation messaging, and research branding.
 */
export function CompletionLayout({
  eyebrow = 'Thank you',
  heading,
  supportingMessage,
  graphic,
  followUpContent,
  actions,
  researchAttribution,
  className,
}: CompletionLayoutProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={cn('w-full', className)}>
      <ContentFrame width="default">
        <ContentReveal className="flex flex-col items-start">
          <div className="mb-6 flex items-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success-surface)] text-[var(--color-success-text)]">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            {graphic ? <div className="w-24">{graphic}</div> : null}
          </div>

          <EditorialLabel className="mb-2 text-[var(--color-success-text)]">
            {eyebrow}
          </EditorialLabel>

          <h1 id={headingId} className="text-heading-1 text-[var(--color-text-primary)]">
            {heading}
          </h1>

          <p className="mt-4 text-body-large text-[var(--color-text-secondary)]">
            {supportingMessage}
          </p>

          {followUpContent ? (
            <Surface variant="accent" className="mt-8 w-full p-6">
              {followUpContent}
            </Surface>
          ) : null}

          {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}

          {researchAttribution ? (
            <p className="mt-8 border-t border-[var(--color-border-subtle)] pt-4 text-caption text-[var(--color-text-muted)] w-full">
              {researchAttribution}
            </p>
          ) : null}
        </ContentReveal>
      </ContentFrame>
    </section>
  );
}
