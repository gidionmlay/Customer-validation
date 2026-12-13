/**
 * Preliminary TypeScript data contracts for the My Steward Financial Discovery Survey.
 * Phase 00 establishes type-safe boundaries without populating the full questionnaire
 * or implementing the complete survey engine.
 */

export type SurveyLanguage = 'en' | 'sw';

export type QuestionId = string;
export type OptionId = string;
export type SectionId = string;

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'short_text'
  | 'long_text'
  | 'frequency_assessment'
  | 'rating_scale'
  | 'dynamic_options'
  | 'conditional'
  | 'consent';

export interface QuestionOption {
  /** Stable, language-independent option identifier */
  id: OptionId;
  /** Translation key for the option label */
  labelKey: string;
  /** Optional translation key for supporting description */
  descriptionKey?: string;
  /** When true, selecting this option clears other selections (e.g., "None of these") */
  isExclusive?: boolean;
  /** When true, selecting this option reveals a follow-up text input */
  requiresOtherText?: boolean;
}

export type ConditionOperator =
  'equals' | 'not_equals' | 'includes' | 'not_includes' | 'is_answered';

export interface QuestionCondition {
  /** Source question ID whose answer determines visibility */
  sourceQuestionId: QuestionId;
  operator: ConditionOperator;
  value?: string | string[] | boolean;
}

interface BaseSurveyQuestion {
  /** Stable, language-independent question identifier */
  id: QuestionId;
  sectionId: SectionId;
  type: QuestionType;
  /** Translation key for the primary prompt */
  promptKey: string;
  /** Optional translation key for helper or editorial context */
  helperTextKey?: string;
  /** Whether the respondent must answer before proceeding */
  required: boolean;
  /** Optional visibility condition */
  condition?: QuestionCondition;
  /** Whether the prompt supports preferred-name personalization */
  supportsPersonalization?: boolean;
}

export interface SingleChoiceQuestion extends BaseSurveyQuestion {
  type: 'single_choice';
  options: QuestionOption[];
}

export interface MultipleChoiceQuestion extends BaseSurveyQuestion {
  type: 'multiple_choice';
  /** Unlimited selections by default; no arbitrary cap imposed */
  options: QuestionOption[];
}

export interface ShortTextQuestion extends BaseSurveyQuestion {
  type: 'short_text';
  placeholderKey?: string;
  maxLength?: number;
}

export interface LongTextQuestion extends BaseSurveyQuestion {
  type: 'long_text';
  placeholderKey?: string;
  maxLength?: number;
}

export interface FrequencyAssessmentQuestion extends BaseSurveyQuestion {
  type: 'frequency_assessment';
  options: QuestionOption[];
}

export interface RatingScaleQuestion extends BaseSurveyQuestion {
  type: 'rating_scale';
  min: number;
  max: number;
  minLabelKey?: string;
  maxLabelKey?: string;
}

export interface DynamicOptionsQuestion extends BaseSurveyQuestion {
  type: 'dynamic_options';
  /** Question ID whose selected options populate this question's choices */
  sourceQuestionId: QuestionId;
}

export interface ConditionalQuestion extends BaseSurveyQuestion {
  type: 'conditional';
  condition: QuestionCondition;
  options?: QuestionOption[];
}

export interface ConsentQuestion extends BaseSurveyQuestion {
  type: 'consent';
  consentScope: 'research' | 'follow_up';
}

export type SurveyQuestion =
  | SingleChoiceQuestion
  | MultipleChoiceQuestion
  | ShortTextQuestion
  | LongTextQuestion
  | FrequencyAssessmentQuestion
  | RatingScaleQuestion
  | DynamicOptionsQuestion
  | ConditionalQuestion
  | ConsentQuestion;

export interface SurveySection {
  id: SectionId;
  titleKey: string;
  descriptionKey?: string;
  questionIds: QuestionId[];
}

export interface SurveyDefinition {
  version: string;
  supportedLanguages: SurveyLanguage[];
  sections: SurveySection[];
  questions: Record<QuestionId, SurveyQuestion>;
}

export type AnswerValue = string | string[] | number | boolean | null;

export interface SurveyAnswer {
  questionId: QuestionId;
  value: AnswerValue;
  otherText?: string;
  answeredAt: string;
}

export interface SurveyConsent {
  researchConsent: boolean;
  followUpConsent: boolean;
  consentedAt?: string;
}

export type SubmissionStatus =
  'idle' | 'submitting' | 'submitted' | 'already_received' | 'retryable_error' | 'fatal_error';

export interface SurveyResponse {
  responseId: string;
  surveyVersion: string;
  language: SurveyLanguage;
  preferredName?: string;
  answers: Record<QuestionId, SurveyAnswer>;
  consent: SurveyConsent;
  startedAt: string;
  completedAt?: string;
}

export interface SurveyStateShape {
  responseId: string;
  surveyVersion: string;
  preferredName: string;
  language: SurveyLanguage;
  currentSectionId: SectionId | null;
  currentQuestionId: QuestionId | null;
  answers: Record<QuestionId, SurveyAnswer>;
  navigationHistory: QuestionId[];
  consent: SurveyConsent;
  submissionStatus: SubmissionStatus;
  startedAt: string;
  completedAt: string | null;
}
