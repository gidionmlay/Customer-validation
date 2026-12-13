import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ExpandableContent } from '@/components/motion/ExpandableContent';
import { resolveQuestionIcon } from '@/components/survey/iconMap';
import { SelectionCard, TextInput } from '@/components/ui';
import type { QuestionOption } from '@/types/question';
import { cn } from '@/utils/cn';

export interface SingleChoiceQuestionProps {
  options: QuestionOption[];
  value: string | null;
  otherText?: string;
  onChange: (value: string, otherText?: string) => void;
  ariaLabel: string;
  columns?: 1 | 2;
  disabled?: boolean;
  className?: string;
}

export function SingleChoiceQuestion({
  options,
  value,
  otherText = '',
  onChange,
  ariaLabel,
  columns = 1,
  disabled = false,
  className,
}: SingleChoiceQuestionProps) {
  const { t } = useTranslation('common');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || options.length === 0) return;

    const currentIndex = options.findIndex((opt) => opt.id === value);
    let nextIndex = -1;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % options.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      nextIndex = currentIndex <= 0 ? options.length - 1 : currentIndex - 1;
    }

    if (nextIndex >= 0) {
      const nextOption = options[nextIndex];
      if (nextOption) {
        onChange(nextOption.id, nextOption.allowOtherText ? otherText : undefined);
      }
    }
  };

  const selectedOption = options.find((opt) => opt.id === value);

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className={cn('grid gap-3', columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1')}
      >
        {options.map((option) => (
          <SelectionCard
            key={option.id}
            mode="single"
            title={t(option.labelKey)}
            description={option.descriptionKey ? t(option.descriptionKey) : undefined}
            icon={resolveQuestionIcon(option.icon)}
            selected={value === option.id}
            disabled={disabled}
            onSelect={() => onChange(option.id, option.allowOtherText ? otherText : undefined)}
          />
        ))}
      </div>

      <ExpandableContent open={Boolean(selectedOption?.allowOtherText)}>
        {selectedOption?.allowOtherText ? (
          <div className="pl-2 pt-1">
            <TextInput
              label={t('questions.other.inputLabel', { option: t(selectedOption.labelKey) })}
              placeholder={
                selectedOption.otherPlaceholderKey
                  ? t(selectedOption.otherPlaceholderKey)
                  : t('questions.other.placeholder')
              }
              value={otherText}
              disabled={disabled}
              onChange={(e) => onChange(selectedOption.id, e.target.value)}
            />
          </div>
        ) : null}
      </ExpandableContent>
    </div>
  );
}
