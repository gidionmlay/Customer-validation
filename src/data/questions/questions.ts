import type { QuestionOption, SurveyQuestionConfig } from '@/types/question';

const FREQUENCY_OPTIONS: QuestionOption[] = [
  { id: 'never', labelKey: 'survey.frequencyScale.never' },
  { id: 'once', labelKey: 'survey.frequencyScale.once' },
  { id: 'two_to_three', labelKey: 'survey.frequencyScale.two_to_three' },
  { id: 'weekly', labelKey: 'survey.frequencyScale.weekly' },
  { id: 'daily_or_almost_daily', labelKey: 'survey.frequencyScale.daily_or_almost_daily' },
  { id: 'not_applicable', labelKey: 'survey.frequencyScale.not_applicable' },
];

const FREQUENCY_ITEMS = [
  'lost_track_spending',
  'unplanned_purchase',
  'difficulty_saving',
  'ran_out_before_next_income',
  'difficulty_following_plan',
  'unexpected_expenses',
  'difficulty_debt_payment',
  'uncertain_financial_decision',
  'worried_financial_future',
] as const;

const frequencyQuestions: Record<string, SurveyQuestionConfig> = Object.fromEntries(
  FREQUENCY_ITEMS.map((item) => {
    const id = `experience_frequency_30d_${item}`;
    return [
      id,
      {
        id,
        sectionId: 'section_02_experience',
        type: 'frequency',
        titleKey: 'survey.questions.experience_frequency_30d.title',
        situationKey: `survey.questions.experience_frequency_30d.items.${item}`,
        required: true,
        researchDimension: `experience.frequency.${item}`,
        questionVersion: 1,
        layoutHint: 'conversational',
        options: FREQUENCY_OPTIONS,
      } satisfies SurveyQuestionConfig,
    ];
  }),
);

export const SURVEY_QUESTIONS: Record<string, SurveyQuestionConfig> = {
  profile_age_group: {
    id: 'profile_age_group',
    sectionId: 'section_01_profile',
    type: 'single-choice',
    titleKey: 'survey.questions.profile_age_group.title',
    required: true,
    researchDimension: 'demographics.age',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      { id: '18_24', labelKey: 'survey.questions.profile_age_group.options.18_24' },
      { id: '25_34', labelKey: 'survey.questions.profile_age_group.options.25_34' },
      { id: '35_44', labelKey: 'survey.questions.profile_age_group.options.35_44' },
      { id: '45_plus', labelKey: 'survey.questions.profile_age_group.options.45_plus' },
      {
        id: 'prefer_not_to_say',
        labelKey: 'survey.questions.profile_age_group.options.prefer_not_to_say',
      },
    ],
  },

  profile_current_activity: {
    id: 'profile_current_activity',
    sectionId: 'section_01_profile',
    type: 'single-choice',
    titleKey: 'survey.questions.profile_current_activity.title',
    required: true,
    researchDimension: 'demographics.activity',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      { id: 'student', labelKey: 'survey.questions.profile_current_activity.options.student' },
      { id: 'employed', labelKey: 'survey.questions.profile_current_activity.options.employed' },
      {
        id: 'freelancer',
        labelKey: 'survey.questions.profile_current_activity.options.freelancer',
      },
      {
        id: 'self_employed',
        labelKey: 'survey.questions.profile_current_activity.options.self_employed',
      },
      {
        id: 'business_owner',
        labelKey: 'survey.questions.profile_current_activity.options.business_owner',
      },
      {
        id: 'seeking_work',
        labelKey: 'survey.questions.profile_current_activity.options.seeking_work',
      },
      {
        id: 'other',
        labelKey: 'survey.questions.profile_current_activity.options.other',
        allowOtherText: true,
      },
    ],
  },

  profile_location: {
    id: 'profile_location',
    sectionId: 'section_01_profile',
    type: 'short-text',
    titleKey: 'survey.questions.profile_location.title',
    descriptionKey: 'survey.questions.profile_location.description',
    placeholderKey: 'survey.questions.profile_location.placeholder',
    required: false,
    maxLength: 100,
    researchDimension: 'demographics.location',
    questionVersion: 1,
    layoutHint: 'conversational',
  },

  profile_income_sources: {
    id: 'profile_income_sources',
    sectionId: 'section_01_profile',
    type: 'multiple-choice',
    titleKey: 'survey.questions.profile_income_sources.title',
    descriptionKey: 'survey.questions.profile_income_sources.description',
    required: true,
    columns: 2,
    researchDimension: 'profile.income_sources',
    questionVersion: 1,
    layoutHint: 'modular',
    options: [
      { id: 'salary', labelKey: 'survey.questions.profile_income_sources.options.salary' },
      {
        id: 'student_allowance',
        labelKey: 'survey.questions.profile_income_sources.options.student_allowance',
      },
      {
        id: 'family_support',
        labelKey: 'survey.questions.profile_income_sources.options.family_support',
      },
      { id: 'business', labelKey: 'survey.questions.profile_income_sources.options.business' },
      { id: 'freelance', labelKey: 'survey.questions.profile_income_sources.options.freelance' },
      {
        id: 'casual_jobs',
        labelKey: 'survey.questions.profile_income_sources.options.casual_jobs',
      },
      {
        id: 'investments',
        labelKey: 'survey.questions.profile_income_sources.options.investments',
      },
      {
        id: 'no_income',
        labelKey: 'survey.questions.profile_income_sources.options.no_income',
        exclusive: true,
      },
      {
        id: 'other',
        labelKey: 'survey.questions.profile_income_sources.options.other',
        allowOtherText: true,
      },
    ],
  },

  profile_monthly_money_range: {
    id: 'profile_monthly_money_range',
    sectionId: 'section_01_profile',
    type: 'income-range',
    titleKey: 'survey.questions.profile_monthly_money_range.title',
    descriptionKey: 'survey.questions.profile_monthly_money_range.description',
    required: false,
    researchDimension: 'profile.monthly_money_range',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'no_income',
        labelKey: 'survey.questions.profile_monthly_money_range.options.no_income',
      },
      {
        id: 'below_100k',
        labelKey: 'survey.questions.profile_monthly_money_range.options.below_100k',
      },
      {
        id: '100k_249k',
        labelKey: 'survey.questions.profile_monthly_money_range.options.100k_249k',
      },
      {
        id: '250k_499k',
        labelKey: 'survey.questions.profile_monthly_money_range.options.250k_499k',
      },
      {
        id: '500k_999k',
        labelKey: 'survey.questions.profile_monthly_money_range.options.500k_999k',
      },
      { id: '1m_1999k', labelKey: 'survey.questions.profile_monthly_money_range.options.1m_1999k' },
      { id: '2m_plus', labelKey: 'survey.questions.profile_monthly_money_range.options.2m_plus' },
      {
        id: 'prefer_not_to_say',
        labelKey: 'survey.questions.profile_monthly_money_range.options.prefer_not_to_say',
      },
    ],
  },

  profile_income_predictability: {
    id: 'profile_income_predictability',
    sectionId: 'section_01_profile',
    type: 'single-choice',
    titleKey: 'survey.questions.profile_income_predictability.title',
    required: true,
    researchDimension: 'profile.income_predictability',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'very_predictable',
        labelKey: 'survey.questions.profile_income_predictability.options.very_predictable',
      },
      {
        id: 'mostly_predictable',
        labelKey: 'survey.questions.profile_income_predictability.options.mostly_predictable',
      },
      {
        id: 'changes_sometimes',
        labelKey: 'survey.questions.profile_income_predictability.options.changes_sometimes',
      },
      {
        id: 'quite_unpredictable',
        labelKey: 'survey.questions.profile_income_predictability.options.quite_unpredictable',
      },
      {
        id: 'no_regular_income',
        labelKey: 'survey.questions.profile_income_predictability.options.no_regular_income',
      },
    ],
  },

  ...frequencyQuestions,

  experience_primary_challenge: {
    id: 'experience_primary_challenge',
    sectionId: 'section_02_experience',
    type: 'single-choice',
    titleKey: 'survey.questions.experience_primary_challenge.title',
    required: true,
    researchDimension: 'experience.primary_challenge',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'understanding_spending',
        labelKey: 'survey.questions.experience_primary_challenge.options.understanding_spending',
      },
      {
        id: 'unnecessary_spending',
        labelKey: 'survey.questions.experience_primary_challenge.options.unnecessary_spending',
      },
      {
        id: 'consistent_saving',
        labelKey: 'survey.questions.experience_primary_challenge.options.consistent_saving',
      },
      {
        id: 'insufficient_income',
        labelKey: 'survey.questions.experience_primary_challenge.options.insufficient_income',
      },
      {
        id: 'unpredictable_income',
        labelKey: 'survey.questions.experience_primary_challenge.options.unpredictable_income',
      },
      {
        id: 'unexpected_expenses',
        labelKey: 'survey.questions.experience_primary_challenge.options.unexpected_expenses',
      },
      {
        id: 'managing_debt',
        labelKey: 'survey.questions.experience_primary_challenge.options.managing_debt',
      },
      {
        id: 'financial_decisions',
        labelKey: 'survey.questions.experience_primary_challenge.options.financial_decisions',
      },
      {
        id: 'future_planning',
        labelKey: 'survey.questions.experience_primary_challenge.options.future_planning',
      },
      {
        id: 'no_major_challenge',
        labelKey: 'survey.questions.experience_primary_challenge.options.no_major_challenge',
      },
      {
        id: 'other',
        labelKey: 'survey.questions.experience_primary_challenge.options.other',
        allowOtherText: true,
      },
    ],
  },

  experience_primary_challenge_severity: {
    id: 'experience_primary_challenge_severity',
    sectionId: 'section_02_experience',
    type: 'rating',
    titleKey: 'survey.questions.experience_primary_challenge_severity.title',
    min: 1,
    max: 5,
    minLabelKey: 'survey.questions.experience_primary_challenge_severity.minLabel',
    maxLabelKey: 'survey.questions.experience_primary_challenge_severity.maxLabel',
    required: true,
    researchDimension: 'experience.severity',
    questionVersion: 1,
    layoutHint: 'conversational',
    condition: {
      sourceQuestionId: 'experience_primary_challenge',
      operator: 'not_equals',
      value: 'no_major_challenge',
    },
  },

  experience_consequences_30d: {
    id: 'experience_consequences_30d',
    sectionId: 'section_02_experience',
    type: 'multiple-choice',
    titleKey: 'survey.questions.experience_consequences_30d.title',
    descriptionKey: 'survey.questions.experience_consequences_30d.description',
    required: true,
    columns: 2,
    researchDimension: 'experience.consequences',
    questionVersion: 1,
    layoutHint: 'modular',
    options: [
      {
        id: 'could_not_save',
        labelKey: 'survey.questions.experience_consequences_30d.options.could_not_save',
      },
      {
        id: 'borrowed_money',
        labelKey: 'survey.questions.experience_consequences_30d.options.borrowed_money',
      },
      {
        id: 'delayed_payment',
        labelKey: 'survey.questions.experience_consequences_30d.options.delayed_payment',
      },
      {
        id: 'ran_out_of_money',
        labelKey: 'survey.questions.experience_consequences_30d.options.ran_out_of_money',
      },
      {
        id: 'missed_goal',
        labelKey: 'survey.questions.experience_consequences_30d.options.missed_goal',
      },
      {
        id: 'felt_stressed',
        labelKey: 'survey.questions.experience_consequences_30d.options.felt_stressed',
      },
      {
        id: 'cut_back_essentials',
        labelKey: 'survey.questions.experience_consequences_30d.options.cut_back_essentials',
      },
      {
        id: 'missed_opportunity',
        labelKey: 'survey.questions.experience_consequences_30d.options.missed_opportunity',
      },
      {
        id: 'none',
        labelKey: 'survey.questions.experience_consequences_30d.options.none',
        exclusive: true,
      },
      {
        id: 'other',
        labelKey: 'survey.questions.experience_consequences_30d.options.other',
        allowOtherText: true,
      },
    ],
  },

  experience_recent_story: {
    id: 'experience_recent_story',
    sectionId: 'section_02_experience',
    type: 'long-text',
    titleKey: 'survey.questions.experience_recent_story.title',
    descriptionKey: 'survey.questions.experience_recent_story.description',
    placeholderKey: 'survey.questions.experience_recent_story.placeholder',
    reassuranceKey: 'survey.questions.experience_recent_story.reassurance',
    required: false,
    autoResize: true,
    researchDimension: 'experience.recent_story',
    questionVersion: 1,
    layoutHint: 'written',
  },

  behaviour_tracking_methods: {
    id: 'behaviour_tracking_methods',
    sectionId: 'section_03_behaviours',
    type: 'multiple-choice',
    titleKey: 'survey.questions.behaviour_tracking_methods.title',
    descriptionKey: 'survey.questions.behaviour_tracking_methods.description',
    required: true,
    columns: 2,
    researchDimension: 'behaviour.tracking_methods',
    questionVersion: 1,
    layoutHint: 'modular',
    options: [
      { id: 'in_head', labelKey: 'survey.questions.behaviour_tracking_methods.options.in_head' },
      { id: 'notebook', labelKey: 'survey.questions.behaviour_tracking_methods.options.notebook' },
      {
        id: 'spreadsheets',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.spreadsheets',
      },
      {
        id: 'finance_app',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.finance_app',
      },
      {
        id: 'bank_mobile_statements',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.bank_mobile_statements',
      },
      {
        id: 'separate_accounts',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.separate_accounts',
      },
      {
        id: 'friends_family',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.friends_family',
      },
      {
        id: 'not_tracking',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.not_tracking',
        exclusive: true,
      },
      {
        id: 'other',
        labelKey: 'survey.questions.behaviour_tracking_methods.options.other',
        allowOtherText: true,
      },
    ],
  },

  behaviour_current_method_effectiveness: {
    id: 'behaviour_current_method_effectiveness',
    sectionId: 'section_03_behaviours',
    type: 'single-choice',
    titleKey: 'survey.questions.behaviour_current_method_effectiveness.title',
    required: true,
    researchDimension: 'behaviour.effectiveness',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'not_working',
        labelKey: 'survey.questions.behaviour_current_method_effectiveness.options.not_working',
      },
      {
        id: 'could_be_better',
        labelKey: 'survey.questions.behaviour_current_method_effectiveness.options.could_be_better',
      },
      {
        id: 'works_sometimes',
        labelKey: 'survey.questions.behaviour_current_method_effectiveness.options.works_sometimes',
      },
      {
        id: 'working_quite_well',
        labelKey:
          'survey.questions.behaviour_current_method_effectiveness.options.working_quite_well',
      },
      {
        id: 'working_really_well',
        labelKey:
          'survey.questions.behaviour_current_method_effectiveness.options.working_really_well',
      },
      {
        id: 'no_method',
        labelKey: 'survey.questions.behaviour_current_method_effectiveness.options.no_method',
      },
    ],
  },

  behaviour_method_difficulties: {
    id: 'behaviour_method_difficulties',
    sectionId: 'section_03_behaviours',
    type: 'multiple-choice',
    titleKey: 'survey.questions.behaviour_method_difficulties.title',
    descriptionKey: 'survey.questions.behaviour_method_difficulties.description',
    required: true,
    columns: 2,
    researchDimension: 'behaviour.difficulties',
    questionVersion: 1,
    layoutHint: 'modular',
    options: [
      {
        id: 'too_much_effort',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.too_much_effort',
      },
      {
        id: 'forget_to_track',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.forget_to_track',
      },
      {
        id: 'feels_complicated',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.feels_complicated',
      },
      {
        id: 'no_future_prep',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.no_future_prep',
      },
      {
        id: 'struggle_decisions',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.struggle_decisions',
      },
      {
        id: 'irregular_income_fit',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.irregular_income_fit',
      },
      {
        id: 'lack_guidance',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.lack_guidance',
      },
      {
        id: 'too_expensive',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.too_expensive',
      },
      {
        id: 'privacy_security',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.privacy_security',
      },
      {
        id: 'nothing_really',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.nothing_really',
        exclusive: true,
      },
      {
        id: 'other',
        labelKey: 'survey.questions.behaviour_method_difficulties.options.other',
        allowOtherText: true,
      },
    ],
  },

  behaviour_improvement_attempts: {
    id: 'behaviour_improvement_attempts',
    sectionId: 'section_03_behaviours',
    type: 'single-choice',
    titleKey: 'survey.questions.behaviour_improvement_attempts.title',
    required: true,
    researchDimension: 'behaviour.improvement_attempts',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'yes_consistent',
        labelKey: 'survey.questions.behaviour_improvement_attempts.options.yes_consistent',
      },
      {
        id: 'yes_struggled',
        labelKey: 'survey.questions.behaviour_improvement_attempts.options.yes_struggled',
      },
      {
        id: 'yes_stopped',
        labelKey: 'survey.questions.behaviour_improvement_attempts.options.yes_stopped',
      },
      {
        id: 'not_yet_like_to',
        labelKey: 'survey.questions.behaviour_improvement_attempts.options.not_yet_like_to',
      },
      {
        id: 'no_need',
        labelKey: 'survey.questions.behaviour_improvement_attempts.options.no_need',
      },
    ],
  },

  needs_desired_improvements: {
    id: 'needs_desired_improvements',
    sectionId: 'section_04_needs',
    type: 'multiple-choice',
    titleKey: 'survey.questions.needs_desired_improvements.title',
    descriptionKey: 'survey.questions.needs_desired_improvements.description',
    required: true,
    columns: 2,
    researchDimension: 'needs.desired_improvements',
    questionVersion: 1,
    layoutHint: 'modular',
    options: [
      {
        id: 'understand_spending',
        labelKey: 'survey.questions.needs_desired_improvements.options.understand_spending',
      },
      {
        id: 'control_spending',
        labelKey: 'survey.questions.needs_desired_improvements.options.control_spending',
      },
      {
        id: 'save_consistently',
        labelKey: 'survey.questions.needs_desired_improvements.options.save_consistently',
      },
      {
        id: 'prepare_unexpected',
        labelKey: 'survey.questions.needs_desired_improvements.options.prepare_unexpected',
      },
      {
        id: 'manage_irregular_income',
        labelKey: 'survey.questions.needs_desired_improvements.options.manage_irregular_income',
      },
      {
        id: 'reduce_debt',
        labelKey: 'survey.questions.needs_desired_improvements.options.reduce_debt',
      },
      {
        id: 'increase_income',
        labelKey: 'survey.questions.needs_desired_improvements.options.increase_income',
      },
      {
        id: 'better_decisions',
        labelKey: 'survey.questions.needs_desired_improvements.options.better_decisions',
      },
      {
        id: 'achieve_goals',
        labelKey: 'survey.questions.needs_desired_improvements.options.achieve_goals',
      },
      {
        id: 'prepare_investing',
        labelKey: 'survey.questions.needs_desired_improvements.options.prepare_investing',
      },
      {
        id: 'less_stress',
        labelKey: 'survey.questions.needs_desired_improvements.options.less_stress',
      },
      {
        id: 'other',
        labelKey: 'survey.questions.needs_desired_improvements.options.other',
        allowOtherText: true,
      },
    ],
  },

  needs_primary_priority: {
    id: 'needs_primary_priority',
    sectionId: 'section_04_needs',
    type: 'dynamic-choice',
    titleKey: 'survey.questions.needs_primary_priority.title',
    sourceQuestionId: 'needs_desired_improvements',
    required: true,
    researchDimension: 'needs.primary_priority',
    questionVersion: 1,
    layoutHint: 'conversational',
    condition: {
      sourceQuestionId: 'needs_desired_improvements',
      operator: 'min_selections',
      value: 2,
    },
  },

  needs_urgency: {
    id: 'needs_urgency',
    sectionId: 'section_04_needs',
    type: 'single-choice',
    titleKey: 'survey.questions.needs_urgency.title',
    required: true,
    researchDimension: 'needs.urgency',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      { id: 'asap', labelKey: 'survey.questions.needs_urgency.options.asap' },
      { id: 'next_month', labelKey: 'survey.questions.needs_urgency.options.next_month' },
      {
        id: 'next_three_months',
        labelKey: 'survey.questions.needs_urgency.options.next_three_months',
      },
      { id: 'next_year', labelKey: 'survey.questions.needs_urgency.options.next_year' },
      {
        id: 'not_focusing_now',
        labelKey: 'survey.questions.needs_urgency.options.not_focusing_now',
      },
    ],
  },

  needs_financial_wellbeing_meaning: {
    id: 'needs_financial_wellbeing_meaning',
    sectionId: 'section_04_needs',
    type: 'long-text',
    titleKey: 'survey.questions.needs_financial_wellbeing_meaning.title',
    placeholderKey: 'survey.questions.needs_financial_wellbeing_meaning.placeholder',
    required: false,
    autoResize: true,
    researchDimension: 'needs.wellbeing_meaning',
    questionVersion: 1,
    layoutHint: 'written',
  },

  commercial_paid_financial_support: {
    id: 'commercial_paid_financial_support',
    sectionId: 'section_05_support',
    type: 'single-choice',
    titleKey: 'survey.questions.commercial_paid_financial_support.title',
    required: true,
    researchDimension: 'commercial.paid_support',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'yes_regularly',
        labelKey: 'survey.questions.commercial_paid_financial_support.options.yes_regularly',
      },
      {
        id: 'yes_occasionally',
        labelKey: 'survey.questions.commercial_paid_financial_support.options.yes_occasionally',
      },
      {
        id: 'paid_before',
        labelKey: 'survey.questions.commercial_paid_financial_support.options.paid_before',
      },
      { id: 'no', labelKey: 'survey.questions.commercial_paid_financial_support.options.no' },
    ],
  },

  commercial_monthly_price: {
    id: 'commercial_monthly_price',
    sectionId: 'section_05_support',
    type: 'single-choice',
    titleKey: 'survey.questions.commercial_monthly_price.title',
    required: true,
    researchDimension: 'commercial.monthly_price',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      {
        id: 'prefer_free',
        labelKey: 'survey.questions.commercial_monthly_price.options.prefer_free',
      },
      {
        id: 'under_1000',
        labelKey: 'survey.questions.commercial_monthly_price.options.under_1000',
      },
      { id: '1000_2999', labelKey: 'survey.questions.commercial_monthly_price.options.1000_2999' },
      { id: '3000_4999', labelKey: 'survey.questions.commercial_monthly_price.options.3000_4999' },
      { id: '5000_9999', labelKey: 'survey.questions.commercial_monthly_price.options.5000_9999' },
      {
        id: '10000_plus',
        labelKey: 'survey.questions.commercial_monthly_price.options.10000_plus',
      },
      {
        id: 'depends_helpfulness',
        labelKey: 'survey.questions.commercial_monthly_price.options.depends_helpfulness',
      },
      {
        id: 'not_interested',
        labelKey: 'survey.questions.commercial_monthly_price.options.not_interested',
      },
    ],
  },

  followup_interest: {
    id: 'followup_interest',
    sectionId: 'section_05_support',
    type: 'single-choice',
    titleKey: 'survey.questions.followup_interest.title',
    required: true,
    researchDimension: 'followup.interest',
    questionVersion: 1,
    layoutHint: 'conversational',
    options: [
      { id: 'yes', labelKey: 'survey.questions.followup_interest.options.yes' },
      { id: 'maybe', labelKey: 'survey.questions.followup_interest.options.maybe' },
      { id: 'no', labelKey: 'survey.questions.followup_interest.options.no' },
    ],
  },

  followup_contact: {
    id: 'followup_contact',
    sectionId: 'section_05_support',
    type: 'short-text',
    titleKey: 'survey.questions.followup_contact.title',
    descriptionKey: 'survey.questions.followup_contact.description',
    placeholderKey: 'survey.questions.followup_contact.placeholder',
    required: false,
    maxLength: 120,
    researchDimension: 'followup.contact',
    questionVersion: 1,
    layoutHint: 'conversational',
    condition: {
      sourceQuestionId: 'followup_interest',
      operator: 'equals',
      value: ['yes', 'maybe'],
    },
  },

  followup_contact_consent: {
    id: 'followup_contact_consent',
    sectionId: 'section_05_support',
    type: 'consent',
    titleKey: 'survey.questions.followup_contact_consent.title',
    consentLabelKey: 'survey.questions.followup_contact_consent.label',
    consentScope: 'follow-up',
    required: false,
    researchDimension: 'followup.consent',
    questionVersion: 1,
    layoutHint: 'conversational',
    condition: {
      sourceQuestionId: 'followup_interest',
      operator: 'equals',
      value: ['yes', 'maybe'],
    },
  },
};
