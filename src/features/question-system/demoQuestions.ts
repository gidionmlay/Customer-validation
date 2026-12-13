import type {
  ConsentQuestionConfig,
  DynamicChoiceQuestionConfig,
  FrequencyQuestionConfig,
  IncomeRangeQuestionConfig,
  LongTextQuestionConfig,
  MultipleChoiceQuestionConfig,
  RatingQuestionConfig,
  ShortTextQuestionConfig,
  SingleChoiceQuestionConfig,
} from '@/types/question';

export const DEMO_PREDICTABILITY_QUESTION: SingleChoiceQuestionConfig = {
  id: 'demo_predictability',
  sectionId: 'demo',
  type: 'single-choice',
  titleKey: 'questions.demo.predictability.title',
  descriptionKey: 'questions.demo.predictability.desc',
  required: true,
  options: [
    { id: 'very_predictable', labelKey: 'questions.demo.predictability.very' },
    { id: 'mostly_predictable', labelKey: 'questions.demo.predictability.mostly' },
    { id: 'changes_sometimes', labelKey: 'questions.demo.predictability.changes' },
    { id: 'quite_unpredictable', labelKey: 'questions.demo.predictability.unpredictable' },
    { id: 'no_regular_income', labelKey: 'questions.demo.predictability.none' },
  ],
};

export const DEMO_INCOME_SOURCE_QUESTION: MultipleChoiceQuestionConfig = {
  id: 'demo_income_source',
  sectionId: 'demo',
  type: 'multiple-choice',
  titleKey: 'questions.demo.incomeSource.title',
  descriptionKey: 'questions.demo.incomeSource.desc',
  required: true,
  columns: 2,
  showSelectionCount: true,
  options: [
    { id: 'salary', labelKey: 'questions.demo.incomeSource.salary', icon: 'briefcase' },
    { id: 'business', labelKey: 'questions.demo.incomeSource.business', icon: 'wallet' },
    { id: 'freelance', labelKey: 'questions.demo.incomeSource.freelance', icon: 'trending-up' },
    {
      id: 'family_support',
      labelKey: 'questions.demo.incomeSource.family',
      icon: 'heart-handshake',
    },
    {
      id: 'student_allowance',
      labelKey: 'questions.demo.incomeSource.allowance',
      icon: 'graduation-cap',
    },
    {
      id: 'other_source',
      labelKey: 'questions.demo.incomeSource.other',
      allowOtherText: true,
    },
    {
      id: 'no_income',
      labelKey: 'questions.demo.incomeSource.noIncome',
      exclusive: true,
    },
  ],
};

export const DEMO_LOCATION_QUESTION: ShortTextQuestionConfig = {
  id: 'demo_location',
  sectionId: 'demo',
  type: 'short-text',
  titleKey: 'questions.demo.location.title',
  descriptionKey: 'questions.demo.location.desc',
  placeholderKey: 'questions.demo.location.placeholder',
  required: false,
  maxLength: 100,
};

export const DEMO_REFLECTION_QUESTION: LongTextQuestionConfig = {
  id: 'demo_reflection',
  sectionId: 'demo',
  type: 'long-text',
  titleKey: 'questions.demo.reflection.title',
  descriptionKey: 'questions.demo.reflection.desc',
  placeholderKey: 'questions.demo.reflection.placeholder',
  reassuranceKey: 'questions.demo.reflection.reassurance',
  required: false,
  autoResize: true,
};

export const DEMO_FREQUENCY_QUESTION: FrequencyQuestionConfig = {
  id: 'demo_frequency',
  sectionId: 'demo',
  type: 'frequency',
  titleKey: 'questions.demo.frequency.title',
  situationKey: 'questions.demo.frequency.situation',
  required: true,
  options: [
    { id: 'never', labelKey: 'questions.frequencyScale.never' },
    { id: 'once', labelKey: 'questions.frequencyScale.once' },
    { id: 'two_three_times', labelKey: 'questions.frequencyScale.two_three_times' },
    { id: 'weekly', labelKey: 'questions.frequencyScale.weekly' },
    { id: 'daily_almost_daily', labelKey: 'questions.frequencyScale.daily_almost_daily' },
    { id: 'not_applicable', labelKey: 'questions.frequencyScale.not_applicable' },
  ],
};

export const DEMO_RATING_QUESTION: RatingQuestionConfig = {
  id: 'demo_rating',
  sectionId: 'demo',
  type: 'rating',
  titleKey: 'questions.demo.rating.title',
  min: 1,
  max: 5,
  minLabelKey: 'questions.demo.rating.minLabel',
  maxLabelKey: 'questions.demo.rating.maxLabel',
  required: true,
};

export const DEMO_INCOME_RANGE_QUESTION: IncomeRangeQuestionConfig = {
  id: 'demo_income_range',
  sectionId: 'demo',
  type: 'income-range',
  titleKey: 'questions.demo.incomeRange.title',
  descriptionKey: 'questions.demo.incomeRange.desc',
  reassuranceKey: 'questions.demo.incomeRange.reassurance',
  required: false,
  options: [
    { id: 'no_income', labelKey: 'questions.demo.incomeRange.no_income' },
    { id: 'below_100k', labelKey: 'questions.demo.incomeRange.below_100k' },
    { id: '100k_249k', labelKey: 'questions.demo.incomeRange.100k_249k' },
    { id: '250k_499k', labelKey: 'questions.demo.incomeRange.250k_499k' },
    { id: '500k_999k', labelKey: 'questions.demo.incomeRange.500k_999k' },
    { id: '1m_1999k', labelKey: 'questions.demo.incomeRange.1m_1999k' },
    { id: '2m_plus', labelKey: 'questions.demo.incomeRange.2m_plus' },
    { id: 'prefer_not', labelKey: 'questions.demo.incomeRange.prefer_not' },
  ],
};

export const DEMO_GOALS_QUESTION: MultipleChoiceQuestionConfig = {
  id: 'demo_goals',
  sectionId: 'demo',
  type: 'multiple-choice',
  titleKey: 'questions.demo.goals.title',
  required: true,
  columns: 2,
  options: [
    { id: 'saving_consistently', labelKey: 'questions.demo.goals.savings', icon: 'piggy-bank' },
    { id: 'understanding_spending', labelKey: 'questions.demo.goals.spending', icon: 'wallet' },
    { id: 'planning_ahead', labelKey: 'questions.demo.goals.planning', icon: 'trending-up' },
    { id: 'reducing_stress', labelKey: 'questions.demo.goals.stress', icon: 'compass' },
  ],
};

export const DEMO_PRIORITY_QUESTION: DynamicChoiceQuestionConfig = {
  id: 'demo_priority',
  sectionId: 'demo',
  type: 'dynamic-choice',
  titleKey: 'questions.demo.priority.title',
  sourceQuestionId: 'demo_goals',
  required: true,
  supportsPersonalization: true,
};

export const DEMO_FOLLOWUP_CONSENT_QUESTION: ConsentQuestionConfig = {
  id: 'demo_followup_consent',
  sectionId: 'demo',
  type: 'consent',
  titleKey: 'questions.demo.followUpConsent.title',
  descriptionKey: 'questions.demo.followUpConsent.desc',
  consentLabelKey: 'questions.demo.followUpConsent.label',
  consentScope: 'follow-up',
  required: false,
};
