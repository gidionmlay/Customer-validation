import type { QuestionAnswer } from '@/types/answer';
import type { ProductionSurveyDefinition, SurveyQuestionConfig } from '@/types/question';

export interface NormalizeOptions {
  /**
   * When true (default), trims leading/trailing whitespace on free-text values
   * while preserving intentional internal line breaks and Unicode.
   * Set to false during live keystroke input so spaces between words are not eaten.
   */
  trimText?: boolean;
}

/**
 * Normalizes plain text without altering meaning or stripping Unicode.
 * Preserves intentional internal newlines for long-text responses.
 */
export function normalizePlainText(raw: string, allowMultiline: boolean, trim: boolean): string {
  // Normalize CRLF -> LF and strip null bytes
  let cleaned = raw.replace(/\r\n/g, '\n').replace(/\0/g, '');
  if (!allowMultiline) {
    cleaned = cleaned.replace(/\n+/g, ' ');
  }
  return trim ? cleaned.trim() : cleaned;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Supports Tanzanian local (06/07xxxxxxxx) and international (+255..., +1..., etc.) formats
const PHONE_REGEX = /^\+?[0-9][0-9\s\-()]{6,20}[0-9]$/;

/**
 * Validates a combined email-or-phone contact string when provided.
 * Empty string is considered valid because follow-up contact is optional.
 */
export function isValidContactValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return true;
  if (trimmed.includes('@')) {
    return EMAIL_REGEX.test(trimmed);
  }
  const digitCount = (trimmed.match(/\d/g) ?? []).length;
  return PHONE_REGEX.test(trimmed) && digitCount >= 7 && digitCount <= 15;
}

/**
 * Validates and normalizes a QuestionAnswer against its SurveyQuestionConfig.
 * Returns null if the question does not exist, answer type mismatches,
 * or option IDs are invalid.
 */
export function normalizeQuestionAnswer(
  definition: ProductionSurveyDefinition,
  answer: QuestionAnswer,
  options: NormalizeOptions = {},
): QuestionAnswer | null {
  const { trimText = true } = options;
  const question: SurveyQuestionConfig | undefined = definition.questions[answer.questionId];
  if (!question || question.type !== answer.type) {
    return null;
  }

  switch (question.type) {
    case 'single-choice': {
      if (answer.type !== 'single-choice') return null;
      if (answer.value === null || answer.value === '') {
        return { questionId: question.id, type: 'single-choice', value: null };
      }
      const matched = question.options.find((opt) => opt.id === answer.value);
      if (!matched) return null;

      const normalizedOther =
        matched.allowOtherText && typeof answer.otherText === 'string'
          ? normalizePlainText(answer.otherText, false, trimText)
          : undefined;

      return {
        questionId: question.id,
        type: 'single-choice',
        value: matched.id,
        ...(normalizedOther !== undefined && normalizedOther.length > 0
          ? { otherText: normalizedOther }
          : matched.allowOtherText && !trimText && normalizedOther !== undefined
            ? { otherText: normalizedOther }
            : {}),
      };
    }

    case 'frequency':
    case 'income-range': {
      if (answer.type !== question.type) return null;
      if (answer.value === null || answer.value === '') {
        return { questionId: question.id, type: question.type, value: null };
      }
      const validIds = new Set(question.options.map((opt) => opt.id));
      if (!validIds.has(answer.value)) return null;
      return {
        questionId: question.id,
        type: question.type,
        value: answer.value,
      };
    }

    case 'dynamic-choice': {
      if (answer.type !== 'dynamic-choice') return null;
      if (answer.value === null || answer.value === '') {
        return { questionId: question.id, type: 'dynamic-choice', value: null };
      }
      const sourceQ = definition.questions[question.sourceQuestionId];
      if (!sourceQ || !('options' in sourceQ)) return null;
      const validSourceIds = new Set(
        sourceQ.options.filter((opt) => !opt.exclusive).map((opt) => opt.id),
      );
      if (!validSourceIds.has(answer.value)) return null;
      return {
        questionId: question.id,
        type: 'dynamic-choice',
        value: answer.value,
      };
    }

    case 'multiple-choice': {
      if (answer.type !== 'multiple-choice') return null;
      const optionMap = new Map(question.options.map((opt) => [opt.id, opt]));
      const deduped: string[] = [];
      for (const id of answer.value) {
        if (optionMap.has(id) && !deduped.includes(id)) {
          deduped.push(id);
        }
      }

      // Enforce exclusive option rules: if an exclusive option is present, keep only the last exclusive option
      const exclusiveSelected = deduped.filter((id) => optionMap.get(id)?.exclusive);
      const finalSelected =
        exclusiveSelected.length > 0 ? [exclusiveSelected[exclusiveSelected.length - 1]!] : deduped;

      const cleanedOther: Record<string, string> = {};
      if (answer.other) {
        for (const id of finalSelected) {
          const opt = optionMap.get(id);
          const rawOther = answer.other[id];
          if (opt?.allowOtherText && typeof rawOther === 'string') {
            const norm = normalizePlainText(rawOther, false, trimText);
            if (norm.length > 0 || !trimText) {
              cleanedOther[id] = norm;
            }
          }
        }
      }

      return {
        questionId: question.id,
        type: 'multiple-choice',
        value: finalSelected,
        ...(Object.keys(cleanedOther).length > 0 ? { other: cleanedOther } : {}),
      };
    }

    case 'short-text': {
      if (answer.type !== 'short-text') return null;
      return {
        questionId: question.id,
        type: 'short-text',
        value: normalizePlainText(answer.value, false, trimText),
      };
    }

    case 'long-text': {
      if (answer.type !== 'long-text') return null;
      return {
        questionId: question.id,
        type: 'long-text',
        value: normalizePlainText(answer.value, true, trimText),
      };
    }

    case 'rating': {
      if (answer.type !== 'rating') return null;
      if (answer.value === null) {
        return { questionId: question.id, type: 'rating', value: null };
      }
      if (
        typeof answer.value !== 'number' ||
        !Number.isInteger(answer.value) ||
        answer.value < question.min ||
        answer.value > question.max
      ) {
        return null;
      }
      return {
        questionId: question.id,
        type: 'rating',
        value: answer.value,
      };
    }

    case 'consent': {
      if (answer.type !== 'consent') return null;
      return {
        questionId: question.id,
        type: 'consent',
        value: Boolean(answer.value),
        ...(answer.value && answer.consentedAt ? { consentedAt: answer.consentedAt } : {}),
      };
    }
  }
}
