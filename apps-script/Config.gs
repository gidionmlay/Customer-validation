/**
 * Authoritative configuration for the My Steward Customer Validation Survey
 * Google Apps Script Web App.
 */
const CONFIG = {
  SPREADSHEET_ID: '1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw',
  EXPECTED_WORKBOOK_TITLE: 'My Steward — Customer Validation Survey',

  SURVEY_ID: 'my-steward-financial-discovery',
  SURVEY_VERSION: '2.0.0',
  ACCEPTED_LANGUAGES: ['en', 'sw'],

  MAX_TEXT_LENGTH_SHORT: 200,
  MAX_TEXT_LENGTH_LONG: 2000,
  MAX_CONTACT_LENGTH: 120,
  MAX_SURVEY_DURATION_SECONDS: 30 * 24 * 60 * 60, // 30 days
  LOCK_TIMEOUT_MS: 20000,

  SHEETS: {
    RESPONSES: '01 Survey Responses',
    ANSWERS: '02 Survey Answers',
    CONTACTS: '03 Follow-up Contacts',
    AUDIT: '04 API Audit',
  },

  PROTECTED_ANALYSIS_TABS: [
    '05 Research Dashboard',
    '06 Segment Analysis',
    '07 Problem Analysis',
    '08 Customer Needs',
    '09 Data Quality',
    '10 Question Map',
  ],
};

const FREQUENCY_OPTIONS = [
  'never',
  'once',
  'two_to_three',
  'weekly',
  'daily_or_almost_daily',
  'not_applicable',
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
];

const QUESTION_TO_SUMMARY_COLUMN = {
  profile_age_group: 'age_group',
  profile_current_activity: 'current_activity',
  profile_location: 'location',
  profile_income_predictability: 'income_predictability',
  experience_primary_challenge: 'primary_challenge',
  experience_primary_challenge_severity: 'challenge_severity',
  needs_primary_priority: 'primary_priority',
  followup_interest: 'followup_interest',
};
