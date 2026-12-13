import { useTranslation } from 'react-i18next';
import { ConsentQuestion } from '@/components/survey/ConsentQuestion/ConsentQuestion';
import { DynamicOptionsQuestion } from '@/components/survey/DynamicOptionsQuestion/DynamicOptionsQuestion';
import { FrequencyQuestion } from '@/components/survey/FrequencyQuestion/FrequencyQuestion';
import { IncomeRangeQuestion } from '@/components/survey/IncomeRangeQuestion/IncomeRangeQuestion';
import { LongTextQuestion } from '@/components/survey/LongTextQuestion/LongTextQuestion';
import { MultipleChoiceQuestion } from '@/components/survey/MultipleChoiceQuestion/MultipleChoiceQuestion';
import { QuestionFrame } from '@/components/survey/QuestionFrame/QuestionFrame';
import { RatingQuestion } from '@/components/survey/RatingQuestion/RatingQuestion';
import { ShortTextQuestion } from '@/components/survey/ShortTextQuestion/ShortTextQuestion';
import { SingleChoiceQuestion } from '@/components/survey/SingleChoiceQuestion/SingleChoiceQuestion';
import type { QuestionAnswer } from '@/types/answer';
import type { QuestionOption, SurveyQuestionConfig } from '@/types/question';
import { getPersonalizedCopy } from '@/utils/personalization';

function assertNever(value: never): never {
  throw new Error(`Unhandled question type: ${JSON.stringify(value)}`);
}

export interface QuestionRendererProps {
  question: SurveyQuestionConfig;
  value: QuestionAnswer | undefined;
  onChange: (answer: QuestionAnswer) => void;
  eyebrow?: string;
  preferredName?: string;
  error?: string;
  disabled?: boolean;
  headingLevel?: 'h1' | 'h2' | 'h3';
  /** Required for dynamic-choice questions to resolve selected option labels */
  sourceOptions?: QuestionOption[];
  selectedSourceIds?: string[];
  frequencyItemIndex?: number;
  frequencyTotalItems?: number;
  onSkip?: () => void;
  className?: string;
}

export function QuestionRenderer({
  question,
  value,
  onChange,
  eyebrow,
  preferredName,
  error,
  disabled = false,
  headingLevel = 'h1',
  sourceOptions = [],
  selectedSourceIds = [],
  frequencyItemIndex,
  frequencyTotalItems,
  onSkip,
  className,
}: QuestionRendererProps) {
  const { t } = useTranslation('common');

  const rawTitle = t(question.titleKey, { name: '{{name}}' });
  const title = question.supportsPersonalization
    ? getPersonalizedCopy({
        preferredName,
        named: rawTitle,
        fallback: t(`${question.titleKey}Fallback`, {
          defaultValue: rawTitle.replace(/\{\{\s*name\s*\}\},?\s*/g, ''),
        }),
      })
    : rawTitle;

  const description = question.descriptionKey ? t(question.descriptionKey) : undefined;
  const reassurance = question.reassuranceKey ? t(question.reassuranceKey) : undefined;
  const optionalLabel = question.optionalLabelKey
    ? t(question.optionalLabelKey)
    : t('questions.common.optional');

  const renderControl = () => {
    switch (question.type) {
      case 'single-choice':
        return (
          <SingleChoiceQuestion
            options={question.options}
            value={value?.type === 'single-choice' ? value.value : null}
            otherText={value?.type === 'single-choice' ? value.otherText : undefined}
            ariaLabel={title}
            columns={question.columns}
            disabled={disabled}
            onChange={(nextVal, otherText) =>
              onChange({
                questionId: question.id,
                type: 'single-choice',
                value: nextVal,
                otherText,
              })
            }
          />
        );

      case 'multiple-choice':
        return (
          <MultipleChoiceQuestion
            options={question.options}
            value={value?.type === 'multiple-choice' ? value.value : []}
            other={value?.type === 'multiple-choice' ? value.other : undefined}
            ariaLabel={title}
            columns={question.columns}
            showSelectionCount={question.showSelectionCount}
            disabled={disabled}
            onChange={(nextVal, other) =>
              onChange({
                questionId: question.id,
                type: 'multiple-choice',
                value: nextVal,
                other,
              })
            }
          />
        );

      case 'short-text':
        return (
          <ShortTextQuestion
            label={title}
            placeholder={question.placeholderKey ? t(question.placeholderKey) : undefined}
            value={value?.type === 'short-text' ? value.value : ''}
            maxLength={question.maxLength}
            required={question.required}
            disabled={disabled}
            inputMode={question.inputMode}
            inputType={question.inputType}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'short-text',
                value: nextVal,
              })
            }
          />
        );

      case 'long-text':
        return (
          <LongTextQuestion
            label={title}
            placeholder={question.placeholderKey ? t(question.placeholderKey) : undefined}
            value={value?.type === 'long-text' ? value.value : ''}
            maxLength={question.maxLength}
            showCharacterCount={question.showCharacterCount}
            autoResize={question.autoResize}
            required={question.required}
            disabled={disabled}
            onSkip={question.required ? undefined : onSkip}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'long-text',
                value: nextVal,
              })
            }
          />
        );

      case 'frequency':
        return (
          <FrequencyQuestion
            situation={t(question.situationKey)}
            options={question.options}
            value={value?.type === 'frequency' ? value.value : null}
            itemIndex={frequencyItemIndex}
            totalItems={frequencyTotalItems}
            disabled={disabled}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'frequency',
                value: nextVal,
              })
            }
          />
        );

      case 'rating':
        return (
          <RatingQuestion
            min={question.min}
            max={question.max}
            minLabel={t(question.minLabelKey)}
            maxLabel={t(question.maxLabelKey)}
            value={value?.type === 'rating' ? value.value : null}
            ariaLabel={title}
            disabled={disabled}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'rating',
                value: nextVal,
              })
            }
          />
        );

      case 'income-range':
        return (
          <IncomeRangeQuestion
            options={question.options}
            value={value?.type === 'income-range' ? value.value : null}
            ariaLabel={title}
            disabled={disabled}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'income-range',
                value: nextVal,
              })
            }
          />
        );

      case 'dynamic-choice':
        return (
          <DynamicOptionsQuestion
            sourceOptions={sourceOptions}
            selectedSourceIds={selectedSourceIds}
            value={value?.type === 'dynamic-choice' ? value.value : null}
            ariaLabel={title}
            emptyStateMessage={question.emptyStateKey ? t(question.emptyStateKey) : undefined}
            disabled={disabled}
            onChange={(nextVal) =>
              onChange({
                questionId: question.id,
                type: 'dynamic-choice',
                value: nextVal,
              })
            }
          />
        );

      case 'consent':
        return (
          <ConsentQuestion
            consentLabel={t(question.consentLabelKey)}
            checked={value?.type === 'consent' ? value.value : false}
            fullInfoTitle={question.fullInfoTitleKey ? t(question.fullInfoTitleKey) : undefined}
            fullInfoBody={question.fullInfoBodyKey ? t(question.fullInfoBodyKey) : undefined}
            disabled={disabled}
            onChange={(accepted, consentedAt) =>
              onChange({
                questionId: question.id,
                type: 'consent',
                value: accepted,
                consentedAt,
              })
            }
          />
        );

      default:
        return assertNever(question);
    }
  };

  return (
    <QuestionFrame
      eyebrow={eyebrow}
      title={title}
      description={description}
      optional={!question.required}
      optionalLabel={optionalLabel}
      reassurance={reassurance}
      error={error}
      headingLevel={headingLevel}
      className={className}
    >
      {renderControl()}
    </QuestionFrame>
  );
}
