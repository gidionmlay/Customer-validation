import { z } from 'zod';
import type { QuestionAnswer } from '@/types/answer';
import type { ProductionSurveyDefinition } from '@/types/question';
import type { SurveyLanguage } from '@/types/survey';
import { sanitizePreferredName } from '@/utils/name';
import { reconcileSurveyState } from '@/utils/surveyEngine';

export const PERSISTENCE_VERSION = 1;
export const SESSION_STORAGE_KEY = 'my_steward_survey_session_v1';

export type PersistenceStatus = 'hydrating' | 'ready' | 'saved' | 'corrupted';

export type SurveySessionPhase =
  'idle' | 'onboarding' | 'in_progress' | 'completed' | 'invalid_session';

const persistedAnswerSchema: z.ZodType<QuestionAnswer> = z.discriminatedUnion('type', [
  z.object({
    questionId: z.string().min(1),
    type: z.literal('single-choice'),
    value: z.string().nullable(),
    otherText: z.string().optional(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('multiple-choice'),
    value: z.array(z.string()),
    other: z.record(z.string(), z.string()).optional(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('short-text'),
    value: z.string(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('long-text'),
    value: z.string(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('frequency'),
    value: z.string().nullable(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('rating'),
    value: z.number().int().nullable(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('income-range'),
    value: z.string().nullable(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('dynamic-choice'),
    value: z.string().nullable(),
  }),
  z.object({
    questionId: z.string().min(1),
    type: z.literal('consent'),
    value: z.boolean(),
    consentedAt: z.string().optional(),
  }),
]);

export const persistedStateSchema = z.object({
  surveyId: z.string().min(1),
  surveyVersion: z.string().min(1),
  responseId: z.string().min(1),
  referralSource: z.enum(['student', 'steward-companion', 'direct']).optional().default('direct'),
  language: z.enum(['en', 'sw']),
  preferredName: z.string().max(60),
  researchConsent: z.boolean(),
  consentedAt: z.string().optional(),
  followUpConsent: z.boolean(),
  followUpConsentedAt: z.string().optional(),
  onboardingStep: z.enum(['welcome', 'language', 'privacy', 'name', 'ready']),
  onboardingComplete: z.boolean(),
  surveyComplete: z.boolean(),
  currentSurveyStepId: z.string().nullable(),
  navigationHistory: z.array(z.string()),
  skippedQuestionIds: z.array(z.string()).optional().default([]),
  answers: z.record(z.string(), persistedAnswerSchema),
  startedAt: z.string().min(1),
  lastUpdatedAt: z.string().min(1),
  completedAt: z.string().nullable(),
  submissionStatus: z
    .enum(['idle', 'submitting', 'submitted', 'already_received', 'retryable_error', 'fatal_error'])
    .optional()
    .default('idle'),
  submittedAt: z.string().nullable().optional().default(null),
  followUpSubmissionStatus: z
    .enum(['idle', 'submitting', 'submitted', 'already_received', 'retryable_error', 'fatal_error'])
    .optional()
    .default('idle'),
});

export type PersistedSurveyState = z.infer<typeof persistedStateSchema>;

export const persistedEnvelopeSchema = z.object({
  persistenceVersion: z.number().int(),
  surveyVersion: z.string().min(1),
  state: persistedStateSchema,
});

export type PersistedEnvelope = z.infer<typeof persistedEnvelopeSchema>;

export type HydrationOutcome =
  | { status: 'empty' }
  | { status: 'corrupted'; reason: string }
  | {
      status: 'restored';
      state: PersistedSurveyState;
      invalidatedQuestionIds: string[];
      hasMeaningfulProgress: boolean;
    };

function getSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Determines whether restored state represents meaningful incomplete progress
 * that should offer the calm "Welcome back" resume prompt.
 */
export function hasMeaningfulIncompleteProgress(state: {
  surveyComplete: boolean;
  onboardingComplete: boolean;
  onboardingStep: string;
  researchConsent: boolean;
  preferredName: string;
  answers: Record<string, QuestionAnswer>;
}): boolean {
  if (state.surveyComplete) return false;
  if (Object.keys(state.answers).length > 0) return true;
  if (state.onboardingComplete) return true;
  if (state.researchConsent) return true;
  if (state.preferredName.trim().length > 0) return true;
  return state.onboardingStep !== 'welcome';
}

/**
 * Determines whether substantial survey progress exists (requiring confirmation before clearing).
 */
export function hasSubstantialProgress(state: {
  onboardingComplete: boolean;
  answers: Record<string, QuestionAnswer>;
}): boolean {
  return state.onboardingComplete || Object.keys(state.answers).length > 0;
}

/**
 * Loads, validates, and reconciles persisted survey session state from sessionStorage.
 * Never trusts storage contents blindly.
 */
export function loadPersistedSession(
  definition: ProductionSurveyDefinition,
  expectedSurveyVersion: string,
  storageOverride?: Storage | null,
): HydrationOutcome {
  const storage = storageOverride !== undefined ? storageOverride : getSessionStorage();
  if (!storage) return { status: 'empty' };

  let raw: string | null;
  try {
    raw = storage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return { status: 'empty' };
  }

  if (!raw) {
    return { status: 'empty' };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    if (import.meta.env.DEV) {
      console.warn('[My Steward] Corrupted JSON in sessionStorage.');
    }
    return { status: 'corrupted', reason: 'malformed_json' };
  }

  // Check top-level version fields before full state parse so version mismatches are categorized cleanly
  if (
    typeof parsedJson !== 'object' ||
    parsedJson === null ||
    !('persistenceVersion' in parsedJson) ||
    !('surveyVersion' in parsedJson)
  ) {
    return { status: 'corrupted', reason: 'invalid_envelope' };
  }

  const envelopeCandidate = parsedJson as {
    persistenceVersion?: unknown;
    surveyVersion?: unknown;
    state?: unknown;
  };

  if (envelopeCandidate.persistenceVersion !== PERSISTENCE_VERSION) {
    if (import.meta.env.DEV) {
      console.warn('[My Steward] Incompatible persistenceVersion in sessionStorage.');
    }
    return { status: 'corrupted', reason: 'incompatible_persistence_version' };
  }

  if (envelopeCandidate.surveyVersion !== expectedSurveyVersion) {
    if (import.meta.env.DEV) {
      console.warn('[My Steward] Incompatible surveyVersion in sessionStorage.');
    }
    return { status: 'corrupted', reason: 'incompatible_survey_version' };
  }

  // Step 6: Remove unknown question IDs while preserving schema validation on known questions
  const unknownQuestionIds: string[] = [];
  if (
    typeof envelopeCandidate.state === 'object' &&
    envelopeCandidate.state !== null &&
    'answers' in envelopeCandidate.state &&
    typeof (envelopeCandidate.state as { answers?: unknown }).answers === 'object' &&
    (envelopeCandidate.state as { answers?: unknown }).answers !== null &&
    !Array.isArray((envelopeCandidate.state as { answers?: unknown }).answers)
  ) {
    const rawAnswers = (envelopeCandidate.state as { answers: Record<string, unknown> }).answers;
    const knownAnswers: Record<string, unknown> = {};
    for (const [qId, val] of Object.entries(rawAnswers)) {
      if (definition.questions[qId]) {
        knownAnswers[qId] = val;
      } else {
        unknownQuestionIds.push(qId);
      }
    }
    envelopeCandidate.state = {
      ...(envelopeCandidate.state as Record<string, unknown>),
      answers: knownAnswers,
    };
  }

  const validated = persistedEnvelopeSchema.safeParse(envelopeCandidate);
  if (!validated.success) {
    if (import.meta.env.DEV) {
      console.warn('[My Steward] Persisted session failed schema validation.', validated.error);
    }
    return { status: 'corrupted', reason: 'invalid_schema' };
  }

  const rawState = validated.data.state;
  if (rawState.surveyId !== definition.id || rawState.surveyVersion !== expectedSurveyVersion) {
    return { status: 'corrupted', reason: 'incompatible_survey_metadata' };
  }

  const reconciled = reconcileSurveyState(definition, {
    answers: rawState.answers,
    currentSurveyStepId: rawState.currentSurveyStepId,
    navigationHistory: rawState.navigationHistory,
    skippedQuestionIds: rawState.skippedQuestionIds,
    followUpConsent: rawState.followUpConsent,
    followUpConsentedAt: rawState.followUpConsentedAt,
    normalizeOptions: { trimText: true },
  });

  const restoredState: PersistedSurveyState = {
    ...rawState,
    preferredName: sanitizePreferredName(rawState.preferredName),
    answers: reconciled.answers,
    currentSurveyStepId: reconciled.currentSurveyStepId,
    navigationHistory: reconciled.navigationHistory,
    skippedQuestionIds: reconciled.skippedQuestionIds,
    followUpConsent: reconciled.followUpConsent,
    followUpConsentedAt: reconciled.followUpConsentedAt,
  };

  return {
    status: 'restored',
    state: restoredState,
    invalidatedQuestionIds: [...unknownQuestionIds, ...reconciled.invalidatedQuestionIds],
    hasMeaningfulProgress: hasMeaningfulIncompleteProgress({
      surveyComplete: restoredState.surveyComplete,
      onboardingComplete: restoredState.onboardingComplete,
      onboardingStep: restoredState.onboardingStep,
      researchConsent: restoredState.researchConsent,
      preferredName: restoredState.preferredName,
      answers: restoredState.answers,
    }),
  };
}

/**
 * Persists only the minimal necessary session state to sessionStorage.
 */
export function savePersistedSession(
  state: PersistedSurveyState,
  storageOverride?: Storage | null,
): boolean {
  const storage = storageOverride !== undefined ? storageOverride : getSessionStorage();
  if (!storage) return false;

  const envelope: PersistedEnvelope = {
    persistenceVersion: PERSISTENCE_VERSION,
    surveyVersion: state.surveyVersion,
    state,
  };

  try {
    storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears the persisted survey session from sessionStorage.
 */
export function clearPersistedSession(storageOverride?: Storage | null): void {
  const storage = storageOverride !== undefined ? storageOverride : getSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Derives the explicit high-level survey session phase.
 */
export function deriveSessionPhase(params: {
  persistenceStatus: PersistenceStatus;
  surveyComplete: boolean;
  onboardingComplete: boolean;
  onboardingStep: string;
  researchConsent: boolean;
  preferredName: string;
  language: SurveyLanguage;
}): SurveySessionPhase {
  if (params.persistenceStatus === 'corrupted') return 'invalid_session';
  if (params.surveyComplete) return 'completed';
  if (params.onboardingComplete) return 'in_progress';
  if (
    params.onboardingStep !== 'welcome' ||
    params.researchConsent ||
    params.preferredName.trim().length > 0
  ) {
    return 'onboarding';
  }
  return 'idle';
}
