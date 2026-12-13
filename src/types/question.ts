export type QuestionType =
  | 'single-choice'
  | 'multiple-choice'
  | 'short-text'
  | 'long-text'
  | 'frequency'
  | 'rating'
  | 'income-range'
  | 'dynamic-choice'
  | 'consent';

export type QuestionIconName =
  | 'wallet'
  | 'piggy-bank'
  | 'trending-up'
  | 'compass'
  | 'briefcase'
  | 'graduation-cap'
  | 'heart-handshake'
  | 'sparkles'
  | 'shield';

export interface QuestionOption {
  /** Stable, language-independent option identifier */
  id: string;
  /** Translation key for the option label */
  labelKey: string;
  /** Optional translation key for supporting description */
  descriptionKey?: string;
  /** Optional icon identifier resolved by the presentation layer */
  icon?: QuestionIconName;
  /** When true, selecting this option clears all other selections */
  exclusive?: boolean;
  /** When true, selecting this option reveals an associated text input */
  allowOtherText?: boolean;
  /** Translation key for the "Other" text input placeholder */
  otherPlaceholderKey?: string;
}

export type ConditionOperator =
  'equals' | 'not_equals' | 'includes' | 'not_includes' | 'min_selections';

export interface QuestionCondition {
  sourceQuestionId: string;
  operator: ConditionOperator;
  value: string | string[] | number;
}

export type QuestionLayoutHint = 'conversational' | 'modular' | 'written' | 'split';

export interface BaseQuestion {
  id: string;
  sectionId: string;
  type: QuestionType;
  titleKey: string;
  descriptionKey?: string;
  required: boolean;
  optionalLabelKey?: string;
  reassuranceKey?: string;
  researchDimension?: string;
  questionVersion?: number;
  supportsPersonalization?: boolean;
  condition?: QuestionCondition;
  layoutHint?: QuestionLayoutHint;
}

export interface SingleChoiceQuestionConfig extends BaseQuestion {
  type: 'single-choice';
  options: QuestionOption[];
  columns?: 1 | 2;
}

export interface MultipleChoiceQuestionConfig extends BaseQuestion {
  type: 'multiple-choice';
  options: QuestionOption[];
  columns?: 1 | 2 | 3;
  showSelectionCount?: boolean;
}

export interface ShortTextQuestionConfig extends BaseQuestion {
  type: 'short-text';
  placeholderKey?: string;
  maxLength?: number;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  inputType?: 'text' | 'email' | 'tel';
}

export interface LongTextQuestionConfig extends BaseQuestion {
  type: 'long-text';
  placeholderKey?: string;
  maxLength?: number;
  showCharacterCount?: boolean;
  autoResize?: boolean;
}

export interface FrequencyQuestionConfig extends BaseQuestion {
  type: 'frequency';
  /** Translation key for the situation being assessed */
  situationKey: string;
  options: QuestionOption[];
}

export interface RatingQuestionConfig extends BaseQuestion {
  type: 'rating';
  min: number;
  max: number;
  minLabelKey: string;
  maxLabelKey: string;
}

export interface IncomeRangeQuestionConfig extends BaseQuestion {
  type: 'income-range';
  options: QuestionOption[];
}

export interface DynamicChoiceQuestionConfig extends BaseQuestion {
  type: 'dynamic-choice';
  /** ID of the earlier multiple-choice question whose selections populate this question */
  sourceQuestionId: string;
  emptyStateKey?: string;
}

export interface ConsentQuestionConfig extends BaseQuestion {
  type: 'consent';
  consentLabelKey: string;
  fullInfoTitleKey?: string;
  fullInfoBodyKey?: string;
  consentScope: 'research' | 'follow-up';
}

export type SurveyQuestionConfig =
  | SingleChoiceQuestionConfig
  | MultipleChoiceQuestionConfig
  | ShortTextQuestionConfig
  | LongTextQuestionConfig
  | FrequencyQuestionConfig
  | RatingQuestionConfig
  | IncomeRangeQuestionConfig
  | DynamicChoiceQuestionConfig
  | ConsentQuestionConfig;

export interface SurveySectionConfig {
  id: string;
  order: number;
  titleKey: string;
  transitionNumberKey?: string;
  transitionStatementKey?: string;
  transitionSupportingKey?: string;
  transitionSupportsPersonalization?: boolean;
  graphic?: 'journey' | 'balance' | 'growth' | 'connection';
  questionIds: string[];
}

export interface ProductionSurveyDefinition {
  id: string;
  version: string;
  schemaVersion: string;
  contentVersion: string;
  sections: SurveySectionConfig[];
  questions: Record<string, SurveyQuestionConfig>;
}
