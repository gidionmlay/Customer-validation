/**
 * Server-side canonical survey catalog & payload validation.
 * Aligned 1:1 with src/data/questions/questions.ts.
 */

function DomainValidationError(message, code, statusOverride) {
  this.name = 'DomainValidationError';
  this.message = message;
  this.code = code || 'VALIDATION_ERROR';
  this.status = statusOverride || 'validation_error';
}
DomainValidationError.prototype = Object.create(Error.prototype);
DomainValidationError.prototype.constructor = DomainValidationError;

const CONTACT_ONLY_QUESTION_IDS = ['followup_contact', 'followup_contact_consent'];

function buildQuestionCatalog() {
  const catalog = {
    profile_age_group: {
      kind: 'single-choice',
      required: true,
      options: ['18_24', '25_34', '35_44', '45_plus', 'prefer_not_to_say'],
    },
    profile_current_activity: {
      kind: 'single-choice',
      required: true,
      options: [
        'student',
        'employed',
        'freelancer',
        'self_employed',
        'business_owner',
        'seeking_work',
        'other',
      ],
      otherOptions: ['other'],
    },
    profile_location: {
      kind: 'short-text',
      required: false,
      maxLength: 100,
    },
    profile_income_sources: {
      kind: 'multiple-choice',
      required: true,
      options: [
        'salary',
        'student_allowance',
        'family_support',
        'business',
        'freelance',
        'casual_jobs',
        'investments',
        'no_income',
        'other',
      ],
      exclusiveOptions: ['no_income'],
      otherOptions: ['other'],
    },
    profile_monthly_money_range: {
      kind: 'income-range',
      required: false,
      options: [
        'no_income',
        'below_100k',
        '100k_249k',
        '250k_499k',
        '500k_999k',
        '1m_1999k',
        '2m_plus',
        'prefer_not_to_say',
      ],
    },
    profile_income_predictability: {
      kind: 'single-choice',
      required: true,
      options: [
        'very_predictable',
        'mostly_predictable',
        'changes_sometimes',
        'quite_unpredictable',
        'no_regular_income',
      ],
    },
    experience_primary_challenge: {
      kind: 'single-choice',
      required: true,
      options: [
        'understanding_spending',
        'unnecessary_spending',
        'consistent_saving',
        'insufficient_income',
        'unpredictable_income',
        'unexpected_expenses',
        'managing_debt',
        'financial_decisions',
        'future_planning',
        'no_major_challenge',
        'other',
      ],
      otherOptions: ['other'],
    },
    experience_primary_challenge_severity: {
      kind: 'rating',
      required: false,
      minValue: 1,
      maxValue: 5,
    },
    experience_consequences_30d: {
      kind: 'multiple-choice',
      required: true,
      options: [
        'could_not_save',
        'borrowed_money',
        'delayed_payment',
        'ran_out_of_money',
        'missed_goal',
        'felt_stressed',
        'cut_back_essentials',
        'missed_opportunity',
        'none',
        'other',
      ],
      exclusiveOptions: ['none'],
      otherOptions: ['other'],
    },
    experience_recent_story: {
      kind: 'long-text',
      required: false,
      maxLength: CONFIG.MAX_TEXT_LENGTH_LONG,
    },
    behaviour_tracking_methods: {
      kind: 'multiple-choice',
      required: true,
      options: [
        'in_head',
        'notebook',
        'spreadsheets',
        'finance_app',
        'bank_mobile_statements',
        'separate_accounts',
        'friends_family',
        'not_tracking',
        'other',
      ],
      exclusiveOptions: ['not_tracking'],
      otherOptions: ['other'],
    },
    behaviour_current_method_effectiveness: {
      kind: 'single-choice',
      required: true,
      options: [
        'not_working',
        'could_be_better',
        'works_sometimes',
        'working_quite_well',
        'working_really_well',
        'no_method',
      ],
    },
    behaviour_method_difficulties: {
      kind: 'multiple-choice',
      required: true,
      options: [
        'too_much_effort',
        'forget_to_track',
        'feels_complicated',
        'no_future_prep',
        'struggle_decisions',
        'irregular_income_fit',
        'lack_guidance',
        'too_expensive',
        'privacy_security',
        'nothing_really',
        'other',
      ],
      exclusiveOptions: ['nothing_really'],
      otherOptions: ['other'],
    },
    behaviour_improvement_attempts: {
      kind: 'single-choice',
      required: true,
      options: ['yes_consistent', 'yes_struggled', 'yes_stopped', 'not_yet_like_to', 'no_need'],
    },
    needs_desired_improvements: {
      kind: 'multiple-choice',
      required: true,
      options: [
        'understand_spending',
        'control_spending',
        'save_consistently',
        'prepare_unexpected',
        'manage_irregular_income',
        'reduce_debt',
        'increase_income',
        'better_decisions',
        'achieve_goals',
        'prepare_investing',
        'less_stress',
        'other',
      ],
      otherOptions: ['other'],
    },
    needs_primary_priority: {
      kind: 'dynamic-choice',
      required: false,
      sourceQuestionId: 'needs_desired_improvements',
    },
    needs_urgency: {
      kind: 'single-choice',
      required: true,
      options: ['asap', 'next_month', 'next_three_months', 'next_year', 'not_focusing_now'],
    },
    needs_financial_wellbeing_meaning: {
      kind: 'long-text',
      required: false,
      maxLength: CONFIG.MAX_TEXT_LENGTH_LONG,
    },
    commercial_paid_financial_support: {
      kind: 'single-choice',
      required: true,
      options: ['yes_regularly', 'yes_occasionally', 'paid_before', 'no'],
    },
    commercial_monthly_price: {
      kind: 'single-choice',
      required: true,
      options: [
        'prefer_free',
        'under_1000',
        '1000_2999',
        '3000_4999',
        '5000_9999',
        '10000_plus',
        'depends_helpfulness',
        'not_interested',
      ],
    },
    followup_interest: {
      kind: 'single-choice',
      required: true,
      options: ['yes', 'maybe', 'no'],
    },
  };

  for (let i = 0; i < FREQUENCY_ITEMS.length; i += 1) {
    const id = 'experience_frequency_30d_' + FREQUENCY_ITEMS[i];
    catalog[id] = {
      kind: 'frequency',
      required: true,
      options: FREQUENCY_OPTIONS,
    };
  }

  return catalog;
}

const SURVEY_QUESTION_CATALOG = buildQuestionCatalog();

function parseIsoDate(raw, fieldName) {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new DomainValidationError(
      'Missing or invalid timestamp: ' + fieldName,
      'INVALID_TIMESTAMPS',
    );
  }
  const date = new Date(raw);
  if (isNaN(date.getTime())) {
    throw new DomainValidationError('Malformed timestamp: ' + fieldName, 'INVALID_TIMESTAMPS');
  }
  return date;
}

function validateSingleAnswer(qId, spec, raw) {
  if (spec.kind === 'single-choice') {
    let selected = null;
    const otherTexts = {};
    if (typeof raw === 'string') {
      selected = raw;
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      selected = raw.selected;
      if (typeof selected !== 'string') {
        throw new DomainValidationError('Invalid selected option for ' + qId);
      }
      if (raw.otherText !== undefined && raw.otherText !== null) {
        if (!spec.otherOptions || spec.otherOptions.indexOf(selected) === -1) {
          throw new DomainValidationError('Other text is not allowed for option ' + selected);
        }
        const cleaned = normalizePlainText(raw.otherText, CONFIG.MAX_TEXT_LENGTH_SHORT);
        if (cleaned) otherTexts[selected] = cleaned;
      }
    } else {
      throw new DomainValidationError('Invalid answer format for ' + qId);
    }

    if (spec.options.indexOf(selected) === -1) {
      throw new DomainValidationError('Invalid option ' + selected + ' for ' + qId);
    }
    return {
      questionId: qId,
      answerType: spec.kind,
      values: [selected],
      otherTexts: otherTexts,
      derived: false,
    };
  }

  if (spec.kind === 'multiple-choice') {
    let rawSelected = null;
    let rawOther = {};
    if (Array.isArray(raw)) {
      rawSelected = raw;
    } else if (raw && typeof raw === 'object') {
      rawSelected = raw.selected;
      if (raw.other && typeof raw.other === 'object' && !Array.isArray(raw.other)) {
        rawOther = raw.other;
      }
    } else {
      throw new DomainValidationError('Invalid multiple-choice format for ' + qId);
    }

    if (!Array.isArray(rawSelected)) {
      throw new DomainValidationError('Multiple-choice selections must be an array for ' + qId);
    }

    const deduped = [];
    const seen = {};
    for (let i = 0; i < rawSelected.length; i += 1) {
      const optId = rawSelected[i];
      if (typeof optId !== 'string' || spec.options.indexOf(optId) === -1) {
        throw new DomainValidationError('Invalid option for ' + qId);
      }
      if (!seen[optId]) {
        seen[optId] = true;
        deduped.push(optId);
      }
    }

    if (deduped.length === 0) {
      throw new DomainValidationError('At least one option must be selected for ' + qId);
    }

    const exclusiveList = spec.exclusiveOptions || [];
    if (deduped.length > 1) {
      for (let i = 0; i < deduped.length; i += 1) {
        if (exclusiveList.indexOf(deduped[i]) !== -1) {
          throw new DomainValidationError(
            'Exclusive option cannot be combined with other selections in ' + qId,
          );
        }
      }
    }

    const otherTexts = {};
    const allowedOther = spec.otherOptions || [];
    const otherKeys = Object.keys(rawOther);
    for (let i = 0; i < otherKeys.length; i += 1) {
      const optId = otherKeys[i];
      if (!seen[optId] || allowedOther.indexOf(optId) === -1) {
        throw new DomainValidationError(
          'Other text is not allowed for option ' + optId + ' in ' + qId,
        );
      }
      const cleaned = normalizePlainText(rawOther[optId], CONFIG.MAX_TEXT_LENGTH_SHORT);
      if (cleaned) otherTexts[optId] = cleaned;
    }

    return {
      questionId: qId,
      answerType: spec.kind,
      values: deduped,
      otherTexts: otherTexts,
      derived: false,
    };
  }

  if (spec.kind === 'short-text' || spec.kind === 'long-text') {
    const cleaned = normalizePlainText(raw, spec.maxLength);
    return {
      questionId: qId,
      answerType: spec.kind,
      values: cleaned ? [cleaned] : [],
      otherTexts: {},
      derived: false,
    };
  }

  if (spec.kind === 'frequency' || spec.kind === 'income-range') {
    if (typeof raw !== 'string' || spec.options.indexOf(raw) === -1) {
      throw new DomainValidationError('Invalid option for ' + qId);
    }
    return {
      questionId: qId,
      answerType: spec.kind,
      values: [raw],
      otherTexts: {},
      derived: false,
    };
  }

  if (spec.kind === 'rating') {
    if (typeof raw !== 'number' || Math.floor(raw) !== raw) {
      throw new DomainValidationError('Integer rating expected for ' + qId);
    }
    if (raw < spec.minValue || raw > spec.maxValue) {
      throw new DomainValidationError('Rating out of range for ' + qId);
    }
    return {
      questionId: qId,
      answerType: spec.kind,
      values: [String(raw)],
      otherTexts: {},
      derived: false,
    };
  }

  if (spec.kind === 'dynamic-choice') {
    let val = null;
    let derived = false;
    if (typeof raw === 'string') {
      val = raw;
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      if (typeof raw.value !== 'string') {
        throw new DomainValidationError('Invalid dynamic-choice value for ' + qId);
      }
      val = raw.value;
      derived = Boolean(raw.derived);
    } else {
      throw new DomainValidationError('Invalid dynamic-choice format for ' + qId);
    }
    return {
      questionId: qId,
      answerType: spec.kind,
      values: [val],
      otherTexts: {},
      derived: derived,
    };
  }

  throw new DomainValidationError('Unsupported question type for ' + qId);
}

function validateSurveySubmission(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new DomainValidationError('Invalid submission payload.');
  }
  if (!isValidUuid(payload.responseId)) {
    throw new DomainValidationError('Invalid responseId UUID.', 'INVALID_RESPONSE_ID');
  }
  const referralSource = payload.referralSource === undefined ? 'direct' : payload.referralSource;
  if (['student', 'steward-companion', 'direct'].indexOf(referralSource) === -1) {
    throw new DomainValidationError('Invalid referral source.', 'INVALID_REFERRAL_SOURCE');
  }
  if (payload.surveyId !== CONFIG.SURVEY_ID) {
    throw new DomainValidationError('Unknown survey identifier.', 'INVALID_SURVEY_ID');
  }
  if (payload.surveyVersion !== CONFIG.SURVEY_VERSION) {
    throw new DomainValidationError('Unsupported survey version.', 'UNSUPPORTED_SURVEY_VERSION');
  }
  if (CONFIG.ACCEPTED_LANGUAGES.indexOf(payload.language) === -1) {
    throw new DomainValidationError('Unsupported survey language.', 'INVALID_LANGUAGE');
  }
  if (payload.researchConsent !== true) {
    throw new DomainValidationError(
      'Research consent is required before submitting.',
      'CONSENT_REQUIRED',
      'consent_required',
    );
  }

  const startedAt = parseIsoDate(payload.startedAt, 'startedAt');
  const completedAt = parseIsoDate(payload.completedAt, 'completedAt');
  if (completedAt.getTime() < startedAt.getTime()) {
    throw new DomainValidationError(
      'Completion timestamp cannot precede start timestamp.',
      'INVALID_TIMESTAMPS',
    );
  }
  const durationSeconds = Math.floor((completedAt.getTime() - startedAt.getTime()) / 1000);
  if (durationSeconds > CONFIG.MAX_SURVEY_DURATION_SECONDS) {
    throw new DomainValidationError(
      'Survey duration is outside the acceptable range.',
      'INVALID_TIMESTAMPS',
    );
  }

  if (!payload.answers || typeof payload.answers !== 'object' || Array.isArray(payload.answers)) {
    throw new DomainValidationError('Answers object is required.');
  }

  const normalized = {};
  const answerKeys = Object.keys(payload.answers);
  for (let i = 0; i < answerKeys.length; i += 1) {
    const qId = answerKeys[i];
    if (CONTACT_ONLY_QUESTION_IDS.indexOf(qId) !== -1) {
      throw new DomainValidationError(
        'Contact details must be submitted through submit_followup.',
        'CONTACT_DATA_NOT_ALLOWED',
      );
    }
    const spec = SURVEY_QUESTION_CATALOG[qId];
    if (!spec) {
      throw new DomainValidationError('Unknown question identifier: ' + qId, 'UNKNOWN_QUESTION_ID');
    }
    const ans = validateSingleAnswer(qId, spec, payload.answers[qId]);
    if (ans.values.length > 0) {
      normalized[qId] = ans;
    }
  }

  const catalogKeys = Object.keys(SURVEY_QUESTION_CATALOG);
  for (let i = 0; i < catalogKeys.length; i += 1) {
    const qId = catalogKeys[i];
    if (SURVEY_QUESTION_CATALOG[qId].required && !normalized[qId]) {
      throw new DomainValidationError(
        'Missing required answer for ' + qId,
        'MISSING_REQUIRED_ANSWER',
      );
    }
  }

  // Conditional consistency: primary challenge severity
  const primaryChallenge = normalized.experience_primary_challenge.values[0];
  const hasSeverity = Boolean(normalized.experience_primary_challenge_severity);
  if (primaryChallenge === 'no_major_challenge' && hasSeverity) {
    throw new DomainValidationError(
      'Challenge severity must not be provided when no major challenge is selected.',
      'CONDITIONAL_INCONSISTENCY',
    );
  }
  if (primaryChallenge !== 'no_major_challenge' && !hasSeverity) {
    throw new DomainValidationError(
      'Challenge severity is required when a primary challenge is selected.',
      'MISSING_REQUIRED_ANSWER',
    );
  }

  // Dynamic priority validation & single-selection derivation
  const desired = normalized.needs_desired_improvements.values;
  const priorityAns = normalized.needs_primary_priority;
  if (desired.length === 1) {
    if (priorityAns) {
      if (priorityAns.values[0] !== desired[0]) {
        throw new DomainValidationError(
          'Primary priority must match the single selected improvement.',
          'CONDITIONAL_INCONSISTENCY',
        );
      }
    } else {
      normalized.needs_primary_priority = {
        questionId: 'needs_primary_priority',
        answerType: 'dynamic-choice',
        values: [desired[0]],
        otherTexts: {},
        derived: true,
      };
    }
  } else if (desired.length >= 2) {
    if (!priorityAns) {
      throw new DomainValidationError(
        'Primary priority is required when multiple improvements are selected.',
        'MISSING_REQUIRED_ANSWER',
      );
    }
    if (desired.indexOf(priorityAns.values[0]) === -1) {
      throw new DomainValidationError(
        'Primary priority must be one of the selected improvements.',
        'INVALID_DYNAMIC_OPTION',
      );
    }
  }

  return {
    responseId: payload.responseId.trim(),
    referralSource: referralSource,
    surveyId: payload.surveyId,
    surveyVersion: payload.surveyVersion,
    language: payload.language,
    researchConsent: true,
    consentedAt: payload.consentedAt
      ? parseIsoDate(payload.consentedAt, 'consentedAt').toISOString()
      : '',
    preferredNamePresent: Boolean(payload.preferredNamePresent),
    startedAt: startedAt.toISOString(),
    completedAt: completedAt.toISOString(),
    durationSeconds: durationSeconds,
    answers: normalized,
  };
}

function validateFollowUpSubmission(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new DomainValidationError('Invalid follow-up payload.');
  }
  if (!isValidUuid(payload.responseId)) {
    throw new DomainValidationError('Invalid responseId UUID.', 'INVALID_RESPONSE_ID');
  }
  const hasConsent = payload.contactConsent === true || payload.consent === true;
  if (!hasConsent) {
    throw new DomainValidationError(
      'Explicit follow-up consent is required to store contact details.',
      'FOLLOWUP_CONSENT_REQUIRED',
      'consent_required',
    );
  }
  const cleanedContact = normalizePlainText(payload.contact, CONFIG.MAX_CONTACT_LENGTH);
  if (!isValidContact(cleanedContact)) {
    throw new DomainValidationError(
      'Please provide a valid email address or phone number.',
      'INVALID_CONTACT',
    );
  }

  return {
    responseId: payload.responseId.trim(),
    contact: cleanedContact,
    contactType: classifyContact(cleanedContact),
    contactConsent: true,
    consentedAt: payload.consentedAt
      ? parseIsoDate(payload.consentedAt, 'consentedAt').toISOString()
      : '',
  };
}
