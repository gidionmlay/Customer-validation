import { useTranslation } from 'react-i18next';
import { ExpandableContent } from '@/components/motion/ExpandableContent';
import { resolveQuestionIcon } from '@/components/survey/iconMap';
import { SelectionCard, TextInput } from '@/components/ui';
import type { QuestionOption } from '@/types/question';
import { cn } from '@/utils/cn';

export interface MultipleChoiceQuestionProps {
  options: QuestionOption[];
  value: string[];
  other?: Record<string, string>;
  onChange: (value: string[], other?: Record<string, string>) => void;
  ariaLabel: string;
  columns?: 1 | 2 | 3;
  showSelectionCount?: boolean;
  disabled?: boolean;
  className?: string;
}

const gridCols: Record<NonNullable<MultipleChoiceQuestionProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
};

/**
 * Unlimited multiple-choice question component.
 * Supports mutually exclusive options and associated "Other" text inputs.
 */
export function MultipleChoiceQuestion({
  options,
  value,
  other = {},
  onChange,
  ariaLabel,
  columns = 1,
  showSelectionCount = false,
  disabled = false,
  className,
}: MultipleChoiceQuestionProps) {
  const { t } = useTranslation('common');

  const handleToggle = (option: QuestionOption) => {
    if (disabled) return;

    const isSelected = value.includes(option.id);

    if (isSelected) {
      const nextValue = value.filter((id) => id !== option.id);
      const nextOther = { ...other };
      delete nextOther[option.id];
      onChange(nextValue, Object.keys(nextOther).length > 0 ? nextOther : undefined);
      return;
    }

    if (option.exclusive) {
      // Exclusive option clears all conflicting selections
      onChange([option.id], undefined);
      return;
    }

    // Selecting a normal option clears any previously selected exclusive options
    const exclusiveIds = new Set(options.filter((o) => o.exclusive).map((o) => o.id));
    const withoutExclusive = value.filter((id) => !exclusiveIds.has(id));
    onChange([...withoutExclusive, option.id], Object.keys(other).length > 0 ? other : undefined);
  };

  const handleOtherTextChange = (optionId: string, text: string) => {
    onChange(value, { ...other, [optionId]: text });
  };

  const activeOtherOptions = options.filter((opt) => opt.allowOtherText && value.includes(opt.id));

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {showSelectionCount ? (
        <p className="text-caption text-[var(--color-text-muted)]">
          {t('questions.multiple.selectedCount', { count: value.length })}
        </p>
      ) : null}

      <div role="group" aria-label={ariaLabel} className={cn('grid gap-3', gridCols[columns])}>
        {options.map((option) => (
          <SelectionCard
            key={option.id}
            mode="multiple"
            title={t(option.labelKey)}
            description={option.descriptionKey ? t(option.descriptionKey) : undefined}
            icon={resolveQuestionIcon(option.icon)}
            selected={value.includes(option.id)}
            disabled={disabled}
            onSelect={() => handleToggle(option)}
          />
        ))}
      </div>

      <ExpandableContent open={activeOtherOptions.length > 0}>
        {activeOtherOptions.map((option) => (
          <div key={`${option.id}-other`} className="pl-2 pt-1">
            <TextInput
              label={t('questions.other.inputLabel', { option: t(option.labelKey) })}
              placeholder={
                option.otherPlaceholderKey
                  ? t(option.otherPlaceholderKey)
                  : t('questions.other.placeholder')
              }
              value={other[option.id] ?? ''}
              disabled={disabled}
              onChange={(e) => handleOtherTextChange(option.id, e.target.value)}
            />
          </div>
        ))}
      </ExpandableContent>
    </div>
  );
}
