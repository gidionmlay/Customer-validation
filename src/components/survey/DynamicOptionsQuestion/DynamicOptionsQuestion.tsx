import { useTranslation } from 'react-i18next';
import { SingleChoiceQuestion } from '@/components/survey/SingleChoiceQuestion/SingleChoiceQuestion';
import { Alert } from '@/components/ui';
import type { QuestionOption } from '@/types/question';

export interface DynamicOptionsQuestionProps {
  sourceOptions: QuestionOption[];
  selectedSourceIds: string[];
  value: string | null;
  onChange: (value: string) => void;
  ariaLabel: string;
  emptyStateMessage?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Derives single-choice options dynamically from an earlier multiple-choice answer.
 * Preserves stable option IDs and translated labels.
 */
export function DynamicOptionsQuestion({
  sourceOptions,
  selectedSourceIds,
  value,
  onChange,
  ariaLabel,
  emptyStateMessage,
  disabled = false,
  className,
}: DynamicOptionsQuestionProps) {
  const { t } = useTranslation('common');
  const selectedSet = new Set(selectedSourceIds);
  const derivedOptions = sourceOptions.filter((opt) => selectedSet.has(opt.id) && !opt.exclusive);

  if (derivedOptions.length === 0) {
    return (
      <Alert variant="info" className={className}>
        {emptyStateMessage ?? t('questions.dynamic.emptyState')}
      </Alert>
    );
  }

  return (
    <SingleChoiceQuestion
      options={derivedOptions}
      value={value}
      onChange={(next) => onChange(next)}
      ariaLabel={ariaLabel}
      disabled={disabled}
      className={className}
    />
  );
}
