import type { i18n as I18nInstance } from 'i18next';
import { surveyQuestionConfigSchema } from '@/schemas/question.schema';
import type { QuestionAnswer } from '@/types/answer';
import type {
  ProductionSurveyDefinition,
  QuestionCondition,
  SurveyQuestionConfig,
  SurveySectionConfig,
} from '@/types/question';
import type { SurveyLanguage } from '@/types/survey';
import {
  isValidContactValue,
  normalizeQuestionAnswer,
  type NormalizeOptions,
} from '@/utils/answerNormalization';

/**
 * Generates a unique client-side response identifier once per session.
 * Never derived from participant PII or timestamps alone.
 */
export function generateResponseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Evaluates a declarative QuestionCondition against current survey answers.
 */
export function evaluateCondition(
  condition: QuestionCondition | undefined,
  answers: Record<string, QuestionAnswer>,
): boolean {
  if (!condition) return true;

  const source = answers[condition.sourceQuestionId];

  switch (condition.operator) {
    case 'equals': {
      if (!source || Array.isArray(source.value)) return false;
      if (Array.isArray(condition.value)) {
        return typeof source.value === 'string' && condition.value.includes(source.value);
      }
      return source.value === condition.value;
    }

    case 'not_equals': {
      if (!source || Array.isArray(source.value)) return true;
      if (Array.isArray(condition.value)) {
        return typeof source.value === 'string' ? !condition.value.includes(source.value) : true;
      }
      return source.value !== condition.value;
    }

    case 'includes': {
      if (!source || !Array.isArray(source.value)) return false;
      const selected = source.value;
      if (Array.isArray(condition.value)) {
        return condition.value.some((val) => selected.includes(val));
      }
      return typeof condition.value === 'string' && selected.includes(condition.value);
    }

    case 'not_includes': {
      if (!source || !Array.isArray(source.value)) return true;
      const selected = source.value;
      if (Array.isArray(condition.value)) {
        return !condition.value.some((val) => selected.includes(val));
      }
      return typeof condition.value === 'string' ? !selected.includes(condition.value) : true;
    }

    case 'min_selections': {
      if (!source || !Array.isArray(source.value)) return false;
      const min = typeof condition.value === 'number' ? condition.value : 1;
      return source.value.length >= min;
    }
  }
}

/**
 * Returns the ordered list of visible questions based on current answers.
 */
export function getVisibleQuestions(
  definition: ProductionSurveyDefinition,
  answers: Record<string, QuestionAnswer>,
): SurveyQuestionConfig[] {
  const visible: SurveyQuestionConfig[] = [];

  for (const section of definition.sections) {
    for (const qId of section.questionIds) {
      const question = definition.questions[qId];
      if (!question) continue;
      if (evaluateCondition(question.condition, answers)) {
        visible.push(question);
      }
    }
  }

  return visible;
}

/**
 * Returns eligible section IDs that have at least one currently visible question.
 */
export function getEligibleSectionIds(
  definition: ProductionSurveyDefinition,
  answers: Record<string, QuestionAnswer>,
): string[] {
  const visibleIds = new Set(getVisibleQuestions(definition, answers).map((q) => q.id));
  return definition.sections
    .filter((sec) => sec.questionIds.some((qId) => visibleIds.has(qId)))
    .map((sec) => sec.id);
}

export type SurveyStepItem =
  | { kind: 'transition'; id: string; section: SurveySectionConfig }
  | { kind: 'question'; id: string; section: SurveySectionConfig; question: SurveyQuestionConfig };

/**
 * Builds the linear sequence of section transitions and visible questions.
 */
export function getSurveySteps(
  definition: ProductionSurveyDefinition,
  answers: Record<string, QuestionAnswer>,
): SurveyStepItem[] {
  const steps: SurveyStepItem[] = [];

  for (const section of definition.sections) {
    const sectionQuestions = section.questionIds
      .map((qId) => definition.questions[qId])
      .filter((q): q is SurveyQuestionConfig => q !== undefined)
      .filter((q) => evaluateCondition(q.condition, answers));

    if (sectionQuestions.length === 0) continue;

    if (section.transitionStatementKey) {
      steps.push({
        kind: 'transition',
        id: `transition:${section.id}`,
        section,
      });
    }

    for (const question of sectionQuestions) {
      steps.push({
        kind: 'question',
        id: question.id,
        section,
        question,
      });
    }
  }

  return steps;
}

/**
 * Computes derived answers from current responses without duplicating stored state.
 * When `needs_desired_improvements` has exactly 1 non-exclusive selection,
 * `needs_primary_priority` is derived automatically and marked `derived: true`.
 */
export function getDerivedAnswers(
  answers: Record<string, QuestionAnswer>,
  definition?: ProductionSurveyDefinition,
): Record<string, QuestionAnswer> {
  const derived: Record<string, QuestionAnswer> = {};
  const improvements = answers.needs_desired_improvements;

  if (improvements?.type === 'multiple-choice') {
    const exclusiveIds = new Set<string>();
    const impQ = definition?.questions.needs_desired_improvements;
    if (impQ && 'options' in impQ) {
      for (const opt of impQ.options) {
        if (opt.exclusive) exclusiveIds.add(opt.id);
      }
    }
    const eligibleChoices = improvements.value.filter((id) => !exclusiveIds.has(id));
    if (eligibleChoices.length === 1) {
      const soleChoice = eligibleChoices[0];
      if (soleChoice) {
        derived.needs_primary_priority = {
          questionId: 'needs_primary_priority',
          type: 'dynamic-choice',
          value: soleChoice,
          derived: true,
        };
      }
    }
  }

  return derived;
}

export interface ReconcileInput {
  answers: Record<string, QuestionAnswer>;
  currentSurveyStepId: string | null;
  navigationHistory: string[];
  skippedQuestionIds?: string[];
  followUpConsent: boolean;
  followUpConsentedAt?: string;
  normalizeOptions?: NormalizeOptions;
}

export interface ReconcileResult {
  answers: Record<string, QuestionAnswer>;
  currentSurveyStepId: string | null;
  navigationHistory: string[];
  skippedQuestionIds: string[];
  followUpConsent: boolean;
  followUpConsentedAt?: string;
  invalidatedQuestionIds: string[];
}

/**
 * Reconciles answers, dynamic choices, navigation history, and active step
 * against the authoritative survey definition.
 * - Strips unknown or malformed answers
 * - Removes answers for questions whose conditions are no longer met
 * - Invalidates dynamic-choice answers when deselected from source question
 * - Prunes navigation history and repairs orphaned currentSurveyStepId
 */
export function reconcileSurveyState(
  definition: ProductionSurveyDefinition,
  input: ReconcileInput,
): ReconcileResult {
  const invalidated = new Set<string>();
  const nextAnswers: Record<string, QuestionAnswer> = {};

  // 1. Normalize and validate every stored answer against question config
  for (const [qId, rawAns] of Object.entries(input.answers)) {
    if (rawAns.questionId !== qId) {
      invalidated.add(qId);
      continue;
    }
    const normalized = normalizeQuestionAnswer(definition, rawAns, input.normalizeOptions);
    if (!normalized) {
      invalidated.add(qId);
      continue;
    }
    nextAnswers[qId] = normalized;
  }

  // 2. Fixed-point reconciliation for conditional visibility and dynamic-choice options
  let changed = true;
  while (changed) {
    changed = false;

    for (const qId of Object.keys(nextAnswers)) {
      const question = definition.questions[qId];
      if (!question) {
        delete nextAnswers[qId];
        invalidated.add(qId);
        changed = true;
        continue;
      }

      if (!evaluateCondition(question.condition, nextAnswers)) {
        delete nextAnswers[qId];
        invalidated.add(qId);
        changed = true;
        continue;
      }

      if (question.type === 'dynamic-choice') {
        const currentAns = nextAnswers[qId];
        const sourceAns = nextAnswers[question.sourceQuestionId];
        const sourceQ = definition.questions[question.sourceQuestionId];
        const exclusiveIds = new Set(
          sourceQ && 'options' in sourceQ
            ? sourceQ.options.filter((o) => o.exclusive).map((o) => o.id)
            : [],
        );
        const allowedIds = new Set(
          sourceAns?.type === 'multiple-choice'
            ? sourceAns.value.filter((id) => !exclusiveIds.has(id))
            : [],
        );

        if (
          currentAns?.type === 'dynamic-choice' &&
          currentAns.value !== null &&
          !allowedIds.has(currentAns.value)
        ) {
          delete nextAnswers[qId];
          invalidated.add(qId);
          changed = true;
        }
      }
    }
  }

  // 3. Reconcile follow-up consent if follow-up contact consent question became ineligible
  const consentQuestion = definition.questions.followup_contact_consent;
  const isFollowUpEligible = consentQuestion
    ? evaluateCondition(consentQuestion.condition, nextAnswers)
    : true;
  const consentAns = nextAnswers.followup_contact_consent;

  const followUpConsent =
    isFollowUpEligible && consentAns?.type === 'consent'
      ? consentAns.value
      : isFollowUpEligible && !consentAns
        ? false
        : false;
  const followUpConsentedAt =
    followUpConsent && consentAns?.type === 'consent'
      ? (consentAns.consentedAt ?? input.followUpConsentedAt)
      : undefined;

  // 4. Recompute valid steps & visible questions
  const steps = getSurveySteps(definition, nextAnswers);
  const validStepIds = new Set(steps.map((s) => s.id));
  const visibleQuestionIds = new Set(steps.filter((s) => s.kind === 'question').map((s) => s.id));

  // Prune skippedQuestionIds to currently visible optional questions
  const skippedQuestionIds = (input.skippedQuestionIds ?? []).filter((qId) => {
    const q = definition.questions[qId];
    return Boolean(q && !q.required && visibleQuestionIds.has(qId));
  });

  // Prune navigation history and remove consecutive duplicates
  const navigationHistory: string[] = [];
  for (const stepId of input.navigationHistory) {
    if (validStepIds.has(stepId) && navigationHistory[navigationHistory.length - 1] !== stepId) {
      navigationHistory.push(stepId);
    }
  }

  // Repair orphaned currentSurveyStepId
  let currentSurveyStepId = input.currentSurveyStepId;
  if (currentSurveyStepId !== null && !validStepIds.has(currentSurveyStepId)) {
    const fallbackFromHistory =
      navigationHistory.length > 0 ? navigationHistory[navigationHistory.length - 1] : undefined;
    currentSurveyStepId = fallbackFromHistory ?? steps[0]?.id ?? null;
    if (
      fallbackFromHistory &&
      navigationHistory[navigationHistory.length - 1] === fallbackFromHistory
    ) {
      navigationHistory.pop();
    }
  }

  return {
    answers: nextAnswers,
    currentSurveyStepId,
    navigationHistory,
    skippedQuestionIds,
    followUpConsent,
    followUpConsentedAt,
    invalidatedQuestionIds: Array.from(invalidated),
  };
}

function isAnswerPopulated(answer: QuestionAnswer | undefined): boolean {
  if (!answer) return false;
  switch (answer.type) {
    case 'multiple-choice':
      return answer.value.length > 0;
    case 'short-text':
    case 'long-text':
      return answer.value.trim().length > 0;
    case 'consent':
      return answer.value === true;
    default:
      return answer.value !== null && answer.value !== '';
  }
}

/**
 * Calculates progress percentage from currently visible eligible questions.
 * Counts processed (answered or intentionally skipped) questions while remaining
 * stable relative to the current question index.
 */
export function calculateSurveyProgress(
  visibleQuestions: SurveyQuestionConfig[],
  currentStepId: string | null,
  answers: Record<string, QuestionAnswer>,
  skippedQuestionIds: string[] = [],
  surveyComplete = false,
): number {
  if (visibleQuestions.length === 0) return 0;
  if (surveyComplete) return 100;

  const skippedSet = new Set(skippedQuestionIds);
  const processedCount = visibleQuestions.filter(
    (q) => isAnswerPopulated(answers[q.id]) || skippedSet.has(q.id),
  ).length;

  const currentQuestionIndex = currentStepId
    ? visibleQuestions.findIndex((q) => q.id === currentStepId)
    : -1;

  const positionCount = currentQuestionIndex >= 0 ? currentQuestionIndex + 1 : 0;
  const effectiveCount = Math.max(processedCount, positionCount);

  return Math.min(100, Math.round((effectiveCount / visibleQuestions.length) * 100));
}

export interface ResearchPayload {
  responseId?: string;
  referralSource?: string;
  surveyId: string;
  surveyVersion: string;
  language: SurveyLanguage;
  researchConsent: boolean;
  consentedAt?: string;
  preferredNamePresent?: boolean;
  startedAt: string;
  completedAt: string | null;
  answers: Record<string, unknown>;
}

export interface FollowUpContactPayload {
  responseId?: string;
  contactConsent: boolean;
  followUpConsent: boolean;
  consentedAt?: string;
  contact: string;
  contactValue: string;
}

export interface ClientSubmissionPreview {
  researchResponse: ResearchPayload;
  followUpContact: FollowUpContactPayload | null;
}

export interface PayloadBuildInput {
  definition?: ProductionSurveyDefinition;
  responseId?: string;
  referralSource?: string;
  surveyId: string;
  surveyVersion: string;
  language: SurveyLanguage;
  researchConsent: boolean;
  consentedAt?: string;
  preferredNamePresent?: boolean;
  startedAt: string;
  completedAt: string | null;
  answers: Record<string, QuestionAnswer>;
  followUpConsent: boolean;
  followUpConsentedAt?: string;
}

/**
 * Builds the hardened anonymized research payload containing ONLY eligible,
 * normalized, and derived research answers. Never includes contact info or UI state.
 */
export function buildResearchPayload(params: PayloadBuildInput): ResearchPayload {
  const cleanAnswers = params.definition
    ? reconcileSurveyState(params.definition, {
        answers: params.answers,
        currentSurveyStepId: null,
        navigationHistory: [],
        followUpConsent: params.followUpConsent,
        followUpConsentedAt: params.followUpConsentedAt,
        normalizeOptions: { trimText: true },
      }).answers
    : params.answers;

  const visibleSet = params.definition
    ? new Set(getVisibleQuestions(params.definition, cleanAnswers).map((q) => q.id))
    : null;

  const derived = getDerivedAnswers(cleanAnswers, params.definition);
  const merged = { ...cleanAnswers, ...derived };

  const canonicalAnswers: Record<string, unknown> = {};

  for (const [qId, ans] of Object.entries(merged)) {
    if (qId === 'followup_contact' || qId === 'followup_contact_consent') {
      continue;
    }
    if (visibleSet && !ans.derived && !visibleSet.has(qId)) {
      continue;
    }
    if (!isAnswerPopulated(ans)) {
      continue;
    }

    if (ans.type === 'multiple-choice') {
      canonicalAnswers[qId] = ans.other ? { selected: ans.value, other: ans.other } : ans.value;
    } else if (ans.type === 'single-choice' && ans.otherText) {
      canonicalAnswers[qId] = { selected: ans.value, otherText: ans.otherText };
    } else if (ans.type === 'short-text' || ans.type === 'long-text') {
      canonicalAnswers[qId] = ans.value.trim();
    } else {
      canonicalAnswers[qId] = ans.derived ? { value: ans.value, derived: true } : ans.value;
    }
  }

  return {
    ...(params.responseId ? { responseId: params.responseId } : {}),
    ...(params.referralSource ? { referralSource: params.referralSource } : {}),
    surveyId: params.surveyId,
    surveyVersion: params.surveyVersion,
    language: params.language,
    researchConsent: params.researchConsent,
    consentedAt: params.consentedAt,
    ...(typeof params.preferredNamePresent === 'boolean'
      ? { preferredNamePresent: params.preferredNamePresent }
      : {}),
    startedAt: params.startedAt,
    completedAt: params.completedAt,
    answers: canonicalAnswers,
  };
}

/**
 * Builds the logically separated follow-up contact payload.
 * Returns null unless follow-up contact is eligible, explicitly consented, and valid.
 */
export function buildContactPayload(params: PayloadBuildInput): FollowUpContactPayload | null {
  const cleanAnswers = params.definition
    ? reconcileSurveyState(params.definition, {
        answers: params.answers,
        currentSurveyStepId: null,
        navigationHistory: [],
        followUpConsent: params.followUpConsent,
        followUpConsentedAt: params.followUpConsentedAt,
        normalizeOptions: { trimText: true },
      }).answers
    : params.answers;

  if (params.definition) {
    const contactQ = params.definition.questions.followup_contact;
    if (contactQ && !evaluateCondition(contactQ.condition, cleanAnswers)) {
      return null;
    }
  }

  const contactAns = cleanAnswers.followup_contact;
  const contactValue = contactAns?.type === 'short-text' ? contactAns.value.trim() : '';

  const consentAns = cleanAnswers.followup_contact_consent;
  const effectiveConsent = params.definition
    ? consentAns?.type === 'consent'
      ? consentAns.value
      : params.followUpConsent
    : params.followUpConsent;

  if (!effectiveConsent || contactValue.length === 0 || !isValidContactValue(contactValue)) {
    return null;
  }

  return {
    ...(params.responseId ? { responseId: params.responseId } : {}),
    contactConsent: true,
    followUpConsent: true,
    consentedAt:
      (consentAns?.type === 'consent' ? consentAns.consentedAt : undefined) ??
      params.followUpConsentedAt,
    contact: contactValue,
    contactValue,
  };
}

/**
 * Generates the combined preview of separated research and follow-up contact payloads.
 */
export function buildSubmissionPayload(params: PayloadBuildInput): ClientSubmissionPreview {
  return {
    researchResponse: buildResearchPayload(params),
    followUpContact: buildContactPayload(params),
  };
}

/**
 * Validates structural and translation integrity of a ProductionSurveyDefinition at startup.
 * Throws in development mode if structural errors are detected.
 */
export function validateSurveyDefinitionIntegrity(
  definition: ProductionSurveyDefinition,
  i18n?: I18nInstance,
): string[] {
  const issues: string[] = [];
  const sectionIds = new Set<string>();
  const referencedQuestions = new Set<string>();

  if (definition.sections.length === 0) {
    issues.push('Survey definition has no sections.');
  }

  for (const section of definition.sections) {
    if (sectionIds.has(section.id)) {
      issues.push(`Duplicate section ID: ${section.id}`);
    }
    sectionIds.add(section.id);

    for (const qId of section.questionIds) {
      if (referencedQuestions.has(qId)) {
        issues.push(`Duplicate question reference in sections: ${qId}`);
      }
      referencedQuestions.add(qId);
      if (!definition.questions[qId]) {
        issues.push(`Section ${section.id} references missing question: ${qId}`);
      }
    }
  }

  for (const [key, question] of Object.entries(definition.questions)) {
    if (key !== question.id) {
      issues.push(`Question map key "${key}" mismatches question.id "${question.id}".`);
    }
    if (!sectionIds.has(question.sectionId)) {
      issues.push(`Question ${question.id} references unknown section ${question.sectionId}.`);
    }
    const parsed = surveyQuestionConfigSchema.safeParse(question);
    if (!parsed.success) {
      issues.push(`Invalid schema for question ${question.id}.`);
    }

    if ('options' in question) {
      const optIds = new Set<string>();
      for (const opt of question.options) {
        if (optIds.has(opt.id)) {
          issues.push(`Duplicate option ID "${opt.id}" in question "${question.id}".`);
        }
        optIds.add(opt.id);
      }
    }

    if (question.condition && !definition.questions[question.condition.sourceQuestionId]) {
      issues.push(
        `Question ${question.id} condition references unknown question ${question.condition.sourceQuestionId}.`,
      );
    }

    if (question.type === 'dynamic-choice') {
      const src = definition.questions[question.sourceQuestionId];
      if (!src || src.type !== 'multiple-choice') {
        issues.push(
          `Dynamic question ${question.id} must reference a valid multiple-choice source question.`,
        );
      }
    }

    if (i18n?.isInitialized) {
      for (const lng of ['en', 'sw'] as const) {
        if (!i18n.exists(question.titleKey, { lng })) {
          issues.push(`Missing ${lng} translation for ${question.titleKey}`);
        }
      }
    }
  }

  if (issues.length > 0 && import.meta.env.DEV) {
    throw new Error(`Survey definition integrity check failed:\n${issues.join('\n')}`);
  }

  return issues;
}
