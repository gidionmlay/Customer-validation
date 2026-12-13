import { Check, X } from 'lucide-react';
import { IconButton, LanguageToggle } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SurveyHeaderProps {
  brandName?: string;
  sectionContext?: string;
  savedStatusText?: string;
  onExit?: () => void;
  exitLabel?: string;
  showLanguageToggle?: boolean;
  stickyOnMobile?: boolean;
  className?: string;
}

export function SurveyHeader({
  brandName = 'my steward.',
  sectionContext,
  savedStatusText,
  onExit,
  exitLabel = 'Exit survey',
  showLanguageToggle = true,
  stickyOnMobile = true,
  className,
}: SurveyHeaderProps) {
  return (
    <header
      className={cn(
        'w-full border-b border-[var(--color-border-subtle)]/80 bg-[var(--color-bg-page)]/95 backdrop-blur-sm',
        stickyOnMobile ? 'sticky top-0 z-20 lg:static' : '',
        className,
      )}
    >
      <div className="mx-auto flex max-w-[var(--layout-max)] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-12 lg:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="text-body-large font-semibold tracking-tight text-[var(--color-text-primary)]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {brandName}
          </span>
          {sectionContext ? (
            <span className="hidden truncate border-l border-[var(--color-border-default)] pl-3 text-caption text-[var(--color-text-muted)] sm:inline-block">
              {sectionContext}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {savedStatusText ? (
            <span className="hidden items-center gap-1 text-caption text-[var(--color-text-muted)] md:inline-flex">
              <Check
                className="h-3.5 w-3.5 text-[var(--color-success-text)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{savedStatusText}</span>
            </span>
          ) : null}
          {showLanguageToggle ? <LanguageToggle /> : null}
          {onExit ? (
            <IconButton
              aria-label={exitLabel}
              variant="ghost"
              size="sm"
              onClick={onExit}
              icon={<X className="h-5 w-5" strokeWidth={1.5} />}
            />
          ) : null}
        </div>
      </div>
    </header>
  );
}
