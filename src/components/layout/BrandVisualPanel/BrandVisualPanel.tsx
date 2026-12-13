import type { ReactNode } from 'react';
import { EditorialLabel } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface BrandVisualPanelProps {
  label?: string;
  heading: string;
  supportingText?: string;
  contextualStatement?: string;
  graphic?: ReactNode;
  tone?: 'lavender' | 'mint' | 'neutral';
  className?: string;
}

const toneClasses: Record<NonNullable<BrandVisualPanelProps['tone']>, string> = {
  lavender: 'bg-[var(--color-surface-brand)]/55 border-[var(--color-surface-brand)]',
  mint: 'bg-[var(--color-surface-accent)]/55 border-[var(--color-surface-accent)]',
  neutral: 'bg-[var(--color-surface-primary)] border-[var(--color-border-default)]',
};

/**
 * Editorial storytelling panel for Split Layout.
 * Renders as a compact editorial header on mobile and a composed vertical story panel on desktop.
 */
export function BrandVisualPanel({
  label,
  heading,
  supportingText,
  contextualStatement,
  graphic,
  tone = 'lavender',
  className,
}: BrandVisualPanelProps) {
  return (
    <aside
      className={cn(
        'relative overflow-hidden rounded-[var(--panel-radius)] border p-5 sm:p-6 lg:flex lg:min-h-[460px] lg:flex-col lg:justify-between lg:p-10',
        toneClasses[tone],
        className,
      )}
    >
      {/* Subtle offset decorative shapes for Framer-inspired depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 hidden h-36 w-36 rounded-full bg-[var(--color-surface-energy)]/45 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-10 hidden h-32 w-32 rounded-full bg-[var(--color-surface-accent)]/55 lg:block"
      />

      <div className="relative z-10 flex items-center justify-between gap-4 lg:block">
        <div>
          {label ? (
            <EditorialLabel className="text-[var(--color-text-primary)]">{label}</EditorialLabel>
          ) : null}
          <h2 className="mt-1.5 text-heading-4 lg:mt-3 lg:text-heading-3 text-[var(--color-text-primary)]">
            {heading}
          </h2>
          {supportingText ? (
            <p className="mt-1.5 hidden text-body-small text-[var(--color-text-secondary)] lg:block lg:text-body">
              {supportingText}
            </p>
          ) : null}
        </div>

        {/* Compact inline graphic on mobile */}
        {graphic ? <div className="w-16 shrink-0 lg:hidden">{graphic}</div> : null}
      </div>

      {/* Rich graphic composition on desktop */}
      {graphic ? (
        <div className="relative z-10 my-8 hidden items-center justify-center lg:flex">
          <div className="w-full max-w-[260px]">{graphic}</div>
        </div>
      ) : null}

      {contextualStatement ? (
        <p className="relative z-10 mt-3 border-t border-[var(--color-text-primary)]/10 pt-3 text-caption text-[var(--color-text-secondary)] lg:mt-0 lg:pt-4 lg:text-body-small">
          {contextualStatement}
        </p>
      ) : null}
    </aside>
  );
}
