import type { TFunction } from 'i18next';
import { z } from 'zod';
import type { QuestionAnswer } from '@/types/answer';
import type { SurveyQuestionConfig } from '@/types/question';
import { isValidContactValue } from '@/utils/answerNormalization';

export interface ValidationResult {
  valid: boolean;
  errorMessage?: string;
}

type TranslateFn = TFunction<'common'>;

function validateOtherTexts(
  selectedIds: string[],
  otherMap: Record<string, string> | undefined,
  options: Array<{ id: string; allowOtherText?: boolean }>,
  t: TranslateFn,
): string | undefined {
  for (const option of options) {
    if (option.allowOtherText && selectedIds.includes(option.id)) {
      const text = otherMap?.[option.id]?.trim() ?? '';
      if (text.length === 0) {
        return t('questions.validation.otherRequired');
      }
    }
  }
  return undefined;
}

/**
 * Configuration-driven Zod validation for any SurveyQuestionConfig.
 * Returns calm, human-centered translated error messages.
 */
export function validateQuestionAnswer(
  question: SurveyQuestionConfig,
  answer: QuestionAnswer | undefined,
  t: TranslateFn,
): ValidationResult {
  switch (question.type) {
    case 'single-choice':
    case 'frequency':
    case 'income-range':
    case 'dynamic-choice': {
      const val =
        answer &&
        (answer.type === 'single-choice' ||
          answer.type === 'frequency' ||
          answer.type === 'income-range' ||
          answer.type === 'dynamic-choice')
          ? answer.value
          : null;

      if (question.required) {
        const schema = z.string().min(1, t('questions.validation.chooseOne'));
        const parsed = schema.safeParse(val ?? '');
        if (!parsed.success) {
          return {
            valid: false,
            errorMessage: parsed.error.issues[0]?.message ?? t('questions.validation.chooseOne'),
          };
        }
      }

      if (question.type === 'single-choice' && answer?.type === 'single-choice' && val) {
        const selectedOption = question.options.find((opt) => opt.id === val);
        if (selectedOption?.allowOtherText && !answer.otherText?.trim()) {
          return { valid: false, errorMessage: t('questions.validation.otherRequired') };
        }
      }

      return { valid: true };
    }

    case 'multiple-choice': {
      const selected = answer?.type === 'multiple-choice' ? answer.value : [];
      if (question.required) {
        const schema = z.array(z.string()).min(1, t('questions.validation.chooseAtLeastOne'));
        const parsed = schema.safeParse(selected);
        if (!parsed.success) {
          return {
            valid: false,
            errorMessage:
              parsed.error.issues[0]?.message ?? t('questions.validation.chooseAtLeastOne'),
          };
        }
      }

      const otherError = validateOtherTexts(
        selected,
        answer?.type === 'multiple-choice' ? answer.other : undefined,
        question.options,
        t,
      );
      if (otherError) {
        return { valid: false, errorMessage: otherError };
      }

      return { valid: true };
    }

    case 'short-text':
    case 'long-text': {
      const raw =
        answer && (answer.type === 'short-text' || answer.type === 'long-text') ? answer.value : '';
      const trimmed = raw.trim();

      if (question.required && trimmed.length === 0) {
        return { valid: false, errorMessage: t('questions.validation.textRequired') };
      }

      if (question.maxLength && raw.length > question.maxLength) {
        return {
          valid: false,
          errorMessage: t('questions.validation.maxLength', { max: question.maxLength }),
        };
      }

      if (
        (question.id === 'followup_contact' || question.researchDimension === 'followup.contact') &&
        trimmed.length > 0 &&
        !isValidContactValue(trimmed)
      ) {
        return {
          valid: false,
          errorMessage: t('questions.validation.contactInvalid'),
        };
      }

      return { valid: true };
    }

    case 'rating': {
      const val = answer?.type === 'rating' ? answer.value : null;
      if (question.required && val === null) {
        return { valid: false, errorMessage: t('questions.validation.ratingRequired') };
      }
      if (val !== null) {
        const schema = z.number().int().min(question.min).max(question.max);
        if (!schema.safeParse(val).success) {
          return { valid: false, errorMessage: t('questions.validation.ratingRequired') };
        }
      }
      return { valid: true };
    }

    case 'consent': {
      const accepted = answer?.type === 'consent' ? answer.value : false;
      if (question.required && !accepted) {
        return { valid: false, errorMessage: t('questions.validation.consentRequired') };
      }
      return { valid: true };
    }
  }
}
