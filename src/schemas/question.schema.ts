import { z } from 'zod';

export const questionOptionSchema = z.object({
  id: z.string().min(1),
  labelKey: z.string().min(1),
  descriptionKey: z.string().optional(),
  icon: z
    .enum([
      'wallet',
      'piggy-bank',
      'trending-up',
      'compass',
      'briefcase',
      'graduation-cap',
      'heart-handshake',
      'sparkles',
      'shield',
    ])
    .optional(),
  exclusive: z.boolean().optional(),
  allowOtherText: z.boolean().optional(),
  otherPlaceholderKey: z.string().optional(),
});

const baseQuestionSchema = z.object({
  id: z.string().min(1),
  sectionId: z.string().min(1),
  titleKey: z.string().min(1),
  descriptionKey: z.string().optional(),
  required: z.boolean(),
  optionalLabelKey: z.string().optional(),
  reassuranceKey: z.string().optional(),
  researchDimension: z.string().optional(),
  questionVersion: z.number().int().positive().optional(),
  supportsPersonalization: z.boolean().optional(),
});

export const surveyQuestionConfigSchema = z.discriminatedUnion('type', [
  baseQuestionSchema.extend({
    type: z.literal('single-choice'),
    options: z.array(questionOptionSchema).min(1),
    columns: z.union([z.literal(1), z.literal(2)]).optional(),
  }),
  baseQuestionSchema.extend({
    type: z.literal('multiple-choice'),
    options: z.array(questionOptionSchema).min(1),
    columns: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    showSelectionCount: z.boolean().optional(),
  }),
  baseQuestionSchema.extend({
    type: z.literal('short-text'),
    placeholderKey: z.string().optional(),
    maxLength: z.number().int().positive().optional(),
    inputMode: z.enum(['text', 'email', 'tel', 'numeric']).optional(),
    inputType: z.enum(['text', 'email', 'tel']).optional(),
  }),
  baseQuestionSchema.extend({
    type: z.literal('long-text'),
    placeholderKey: z.string().optional(),
    maxLength: z.number().int().positive().optional(),
    showCharacterCount: z.boolean().optional(),
    autoResize: z.boolean().optional(),
  }),
  baseQuestionSchema.extend({
    type: z.literal('frequency'),
    situationKey: z.string().min(1),
    options: z.array(questionOptionSchema).min(1),
  }),
  baseQuestionSchema.extend({
    type: z.literal('rating'),
    min: z.number().int(),
    max: z.number().int(),
    minLabelKey: z.string().min(1),
    maxLabelKey: z.string().min(1),
  }),
  baseQuestionSchema.extend({
    type: z.literal('income-range'),
    options: z.array(questionOptionSchema).min(1),
  }),
  baseQuestionSchema.extend({
    type: z.literal('dynamic-choice'),
    sourceQuestionId: z.string().min(1),
    emptyStateKey: z.string().optional(),
  }),
  baseQuestionSchema.extend({
    type: z.literal('consent'),
    consentLabelKey: z.string().min(1),
    fullInfoTitleKey: z.string().optional(),
    fullInfoBodyKey: z.string().optional(),
    consentScope: z.enum(['research', 'follow-up']),
  }),
]);
