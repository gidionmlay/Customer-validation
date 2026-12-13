import { SingleChoiceQuestion } from '@/components/survey/SingleChoiceQuestion/SingleChoiceQuestion';
import type { QuestionOption } from '@/types/question';

export interface IncomeRangeQuestionProps {
  options: QuestionOption[];
  value: string | null;
  onChange: (value: string) => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Sensitive-information single-choice variation for income ranges.
 * Neutral visual weight across all ranges and "I'd rather not say".
 */
export function IncomeRangeQuestion({
  options,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className,
}: IncomeRangeQuestionProps) {
  return (
    <SingleChoiceQuestion
      options={options}
      value={value}
      onChange={(next) => onChange(next)}
      ariaLabel={ariaLabel}
      disabled={disabled}
      className={className}
    />
  );
}
