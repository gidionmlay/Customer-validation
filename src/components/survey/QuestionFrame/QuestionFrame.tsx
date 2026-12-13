import { useId, type ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { FeedbackReveal } from '@/components/motion/FeedbackReveal';
import { Alert, Badge, EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface QuestionFrameProps {
  eyebrow?: string;
  title: string;
  description?: string;
  optional?: boolean;
  optionalLabel?: string;
  reassurance?: string;
  error?: string;
  headingLevel?: 'h1' | 'h2' | 'h3';
  children: ReactNode;
  className?: string;
}

export function QuestionFrame({
  eyebrow,
  title,
  description,
  optional = false,
  optionalLabel = 'Optional',
  reassurance,
  error,
  headingLevel = 'h1',
  children,
  className,
}: QuestionFrameProps) {
  const headingId = useId();
  const Heading = headingLevel;

  return (
    <section aria-labelledby={headingId} className={cn('flex w-full flex-col', className)}>
      {eyebrow || optional ? (
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          {eyebrow ? <EditorialLabel>{eyebrow}</EditorialLabel> : null}
          {optional ? <Badge variant="neutral">{optionalLabel}</Badge> : null}
        </div>
      ) : null}

      <Heading
        id={headingId}
        tabIndex={-1}
        className="text-question-heading text-[var(--color-text-primary)] focus:outline-none"
      >
        {title}
      </Heading>

      {description ? (
        <p className="mt-3 text-body-large text-[var(--color-text-secondary)]">{description}</p>
      ) : null}

      <div className="mt-6 w-full">{children}</div>

      <FeedbackReveal visible={Boolean(error)}>
        {error ? (
          <Alert variant="error" className="mt-4">
            {error}
          </Alert>
        ) : null}
      </FeedbackReveal>

      {reassurance ? (
        <p className="mt-4 flex items-center gap-2 text-body-small text-[var(--color-text-muted)]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[var(--color-success-text)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{reassurance}</span>
        </p>
      ) : null}
    </section>
  );
}
