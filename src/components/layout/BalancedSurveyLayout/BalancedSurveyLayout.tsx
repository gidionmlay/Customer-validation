import { useId, type ReactNode } from 'react';
import { ContentFrame, type ContentWidth } from '@/components/layout/ContentFrame/ContentFrame';
import { EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export type BalancedLayoutVariant = 'welcome' | 'single' | 'multiple' | 'reflective' | 'transition';

export interface BalancedSurveyLayoutProps {
  sectionLabel?: string;
  question: string;
  description?: string;
  reassurance?: string;
  children: ReactNode;
  navigation?: ReactNode;
  variant?: BalancedLayoutVariant;
  width?: ContentWidth;
  accent?: 'lavender' | 'mint' | 'none';
  className?: string;
}

const variantToWidth: Record<BalancedLayoutVariant, ContentWidth> = {
  welcome: 'default',
  single: 'default',
  multiple: 'wide',
  reflective: 'narrow',
  transition: 'default',
};

/**
 * Unified single-column editorial conversational layout for the production survey.
 * Uses typography, intentional negative space, and content-appropriate widths
 * (reflective: 640px, single/welcome: 720px, multiple-choice: 840px) within a 960px shell.
 */
export function BalancedSurveyLayout({
  sectionLabel,
  question,
  description,
  reassurance,
  children,
  navigation,
  variant = 'single',
  width,
  accent = 'lavender',
  className,
}: BalancedSurveyLayoutProps) {
  const headingId = useId();
  const resolvedWidth = width ?? variantToWidth[variant];
  const isWelcome = variant === 'welcome';

  return (
    <section aria-labelledby={headingId} className={cn('w-full', className)}>
      <ContentFrame width={resolvedWidth}>
        <div className="flex flex-col">
          {accent !== 'none' ? (
            <div
              aria-hidden="true"
              className={cn(
                'mb-4 h-1 w-10 rounded-[var(--radius-full)]',
                accent === 'mint'
                  ? 'bg-[var(--color-accent-mint)]'
                  : 'bg-[var(--color-action-primary)]/40',
              )}
            />
          ) : null}

          {sectionLabel ? (
            <EditorialLabel className="mb-3 text-[var(--color-text-secondary)]">
              {sectionLabel}
            </EditorialLabel>
          ) : null}

          <h1
            id={headingId}
            tabIndex={-1}
            className={cn(
              'focus:outline-none text-[var(--color-text-primary)]',
              isWelcome ? 'text-display-l' : 'text-question-heading',
            )}
          >
            {question}
          </h1>

          {description ? (
            <p className="mt-3 max-w-[var(--content-narrow)] text-body-large text-[var(--color-text-secondary)]">
              {description}
            </p>
          ) : null}

          <div className={cn(isWelcome ? 'mt-6' : 'mt-7')}>{children}</div>

          {reassurance ? (
            <p className="mt-4 text-body-small text-[var(--color-text-muted)]">{reassurance}</p>
          ) : null}

          {navigation ? <div className="mt-8">{navigation}</div> : null}
        </div>
      </ContentFrame>
    </section>
  );
}
