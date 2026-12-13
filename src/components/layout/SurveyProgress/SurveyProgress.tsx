import { LinearProgress, SegmentedProgress, type ProgressSegment } from '@/components/ui';
import { cn } from '@/utils/cn';

export interface SurveyProgressProps {
  /** Global progress percentage (0 - 100) */
  globalProgress: number;
  currentSectionNumber?: number;
  totalSections?: number;
  sectionTitle?: string;
  segments?: ProgressSegment[];
  currentSegmentIndex?: number;
  className?: string;
}

export function SurveyProgress({
  globalProgress,
  currentSectionNumber,
  totalSections,
  sectionTitle,
  segments,
  currentSegmentIndex = 0,
  className,
}: SurveyProgressProps) {
  const hasSectionMeta =
    typeof currentSectionNumber === 'number' && typeof totalSections === 'number';

  return (
    <div className={cn('w-full', className)}>
      <div className="mx-auto flex max-w-[var(--layout-max)] flex-col gap-2.5 px-4 pt-3 sm:px-8 lg:px-12">
        {hasSectionMeta || sectionTitle ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-caption">
            <div className="flex items-center gap-2">
              {hasSectionMeta ? (
                <span className="font-semibold text-[var(--color-text-primary)]">
                  Section {currentSectionNumber} of {totalSections}
                </span>
              ) : null}
              {sectionTitle ? (
                <span className="text-[var(--color-text-secondary)]">{sectionTitle}</span>
              ) : null}
            </div>
            <span className="tabular-nums text-[var(--color-text-muted)]">
              {Math.round(globalProgress)}%
            </span>
          </div>
        ) : null}

        <LinearProgress value={globalProgress} label="Survey progress" />

        {segments && segments.length > 0 ? (
          <SegmentedProgress
            segments={segments}
            currentIndex={currentSegmentIndex}
            className="pt-1"
          />
        ) : null}
      </div>
    </div>
  );
}
