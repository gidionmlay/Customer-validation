import { useTranslation } from 'react-i18next';
import { SingleChoiceQuestion } from '@/components/survey/SingleChoiceQuestion/SingleChoiceQuestion';
import { EditorialLabel, Surface } from '@/components/ui';
import type { QuestionOption } from '@/types/question';
import { cn } from '@/utils/cn';

export interface FrequencyQuestionProps {
  situation: string;
  options: QuestionOption[];
  value: string | null;
  onChange: (value: string) => void;
  itemIndex?: number;
  totalItems?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Conversational, mobile-first frequency assessment question.
 * Displays a subtle contextual item counter without cramped desktop matrices.
 */
export function FrequencyQuestion({
  situation,
  options,
  value,
  onChange,
  itemIndex,
  totalItems,
  disabled = false,
  className,
}: FrequencyQuestionProps) {
  const { t } = useTranslation('common');
  const hasCounter = typeof itemIndex === 'number' && typeof totalItems === 'number';

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <Surface variant="brand" className="bg-[var(--color-surface-brand)]/35 p-4 sm:p-5">
        {hasCounter ? (
          <EditorialLabel className="mb-1.5 text-[var(--color-action-primary)]">
            {t('survey.frequencyScale.momentCounter', {
              current: itemIndex + 1,
              total: totalItems,
            })}
          </EditorialLabel>
        ) : null}
        <p className="text-body-large font-medium text-[var(--color-text-primary)]">{situation}</p>
      </Surface>

      <SingleChoiceQuestion
        options={options}
        value={value}
        onChange={(next) => onChange(next)}
        ariaLabel={situation}
        disabled={disabled}
      />
    </div>
  );
}
