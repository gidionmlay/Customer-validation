import { create } from 'zustand';
import { appConfig } from '@/config/env';
import i18n from '@/config/i18n';
import { surveyDefinition } from '@/data/questions';
import { validateQuestionAnswer } from '@/schemas/answer.schema';
import {
  SurveyApiError,
  submitFollowUpContact,
  submitSurveyResponse,
  type ApiRequestOptions,
} from '@/services/api';
import type { QuestionAnswer } from '@/types/answer';
import type { SubmissionStatus, SurveyLanguage, SurveyStateShape } from '@/types/survey';
import { normalizeQuestionAnswer } from '@/utils/answerNormalization';
import { sanitizePreferredName } from '@/utils/name';
import { getReferralSource, type ReferralSource } from '@/utils/referralSource';
import {
  clearPersistedSession,
  loadPersistedSession,
  savePersistedSession,
  type PersistedSurveyState,
  type PersistenceStatus,
} from '@/utils/persistence';
import {
  buildContactPayload,
  buildResearchPayload,
  generateResponseId,
  getSurveySteps,
  getVisibleQuestions,
  reconcileSurveyState,
} from '@/utils/surveyEngine';

export type OnboardingStep = 'welcome' | 'language' | 'privacy' | 'name' | 'ready';

export const ONBOARDING_STEPS: OnboardingStep[] = [
  'welcome',
  'language',
  'privacy',
  'name',
  'ready',
];

export type DevSeedScenario = 'student' | 'freelancer' | 'kiswahili';

export interface SurveyStore extends Omit<SurveyStateShape, 'answers'> {
  surveyId: string;
  referralSource: ReferralSource;
  onboardingStep: OnboardingStep;
  onboardingComplete: boolean;
  surveyComplete: boolean;
  isReviewingCompleted: boolean;
  surveyAnswers: Record<string, QuestionAnswer>;
  currentSurveyStepId: string | null;
  skippedQuestionIds: string[];
  invalidatedQuestionIds: string[];
  followUpConsent: boolean;
  followUpConsentedAt?: string;
  submissionErrorCode: string | null;
  submittedAt: string | null;
  followUpSubmissionStatus: SubmissionStatus;
  followUpErrorCode: string | null;
  lastUpdatedAt: string;
  persistenceStatus: PersistenceStatus;
  hasHydrated: boolean;
  resumePromptOpen: boolean;
  restoredAnnouncement: boolean;
  hydrateSession: () => void;
  dismissResumePrompt: () => void;
  setLanguage: (language: SurveyLanguage) => void;
  setPreferredName: (name: string) => void;
  setResearchConsent: (accepted: boolean) => void;
  setOnboardingStep: (step: OnboardingStep) => void;
  completeOnboarding: () => void;
  setSurveyAnswer: (
    questionId: string,
    answer: QuestionAnswer,
    options?: { trimText?: boolean },
  ) => void;
  commitSurveyAnswer: (questionId: string) => void;
  markQuestionSkipped: (questionId: string) => void;
  setCurrentSurveyStepId: (stepId: string | null) => void;
  pushSurveyHistory: (stepId: string) => void;
  popSurveyHistory: () => string | undefined;
  setFollowUpConsent: (accepted: boolean, consentedAt?: string) => void;
  completeSurvey: () => boolean;
  submitCompletedSurvey: (options?: ApiRequestOptions) => Promise<boolean>;
  retryFollowUpSubmission: (options?: ApiRequestOptions) => Promise<boolean>;
  reviewCompletedSurvey: () => void;
  resetOnboarding: () => void;
  seedScenario: (scenario: DevSeedScenario) => void;
}

function resolveStepPointers(stepId: string | null): {
  currentSectionId: string | null;
  currentQuestionId: string | null;
} {
  if (!stepId) {
    return { currentSectionId: null, currentQuestionId: null };
  }
  if (stepId.startsWith('transition:')) {
    return { currentSectionId: stepId.slice('transition:'.length), currentQuestionId: null };
  }
  const q = surveyDefinition.questions[stepId];
  return {
    currentSectionId: q?.sectionId ?? null,
    currentQuestionId: q?.id ?? null,
  };
}

function extractPersistedSlice(state: {
  surveyId: string;
  surveyVersion: string;
  responseId: string;
  referralSource: ReferralSource;
  language: SurveyLanguage;
  preferredName: string;
  consent: { researchConsent: boolean; consentedAt?: string };
  followUpConsent: boolean;
  followUpConsentedAt?: string;
  onboardingStep: OnboardingStep;
  onboardingComplete: boolean;
  surveyComplete: boolean;
  currentSurveyStepId: string | null;
  navigationHistory: string[];
  skippedQuestionIds: string[];
  surveyAnswers: Record<string, QuestionAnswer>;
  startedAt: string;
  lastUpdatedAt: string;
  completedAt: string | null;
  submissionStatus: SubmissionStatus;
  submittedAt: string | null;
  followUpSubmissionStatus: SubmissionStatus;
}): PersistedSurveyState {
  return {
    surveyId: state.surveyId,
    surveyVersion: state.surveyVersion,
    responseId: state.responseId,
    referralSource: state.referralSource,
    language: state.language,
    preferredName: state.preferredName,
    researchConsent: state.consent.researchConsent,
    consentedAt: state.consent.consentedAt,
    followUpConsent: state.followUpConsent,
    followUpConsentedAt: state.followUpConsentedAt,
    onboardingStep: state.onboardingStep,
    onboardingComplete: state.onboardingComplete,
    surveyComplete: state.surveyComplete,
    currentSurveyStepId: state.currentSurveyStepId,
    navigationHistory: state.navigationHistory,
    skippedQuestionIds: state.skippedQuestionIds,
    answers: state.surveyAnswers,
    startedAt: state.startedAt,
    lastUpdatedAt: state.lastUpdatedAt,
    completedAt: state.completedAt,
    submissionStatus: state.submissionStatus === 'submitting' ? 'idle' : state.submissionStatus,
    submittedAt: state.submittedAt,
    followUpSubmissionStatus:
      state.followUpSubmissionStatus === 'submitting' ? 'idle' : state.followUpSubmissionStatus,
  };
}

const createInitialState = () => {
  const now = new Date().toISOString();
  return {
    surveyId: surveyDefinition.id,
    responseId: generateResponseId(),
    referralSource: getReferralSource(),
    surveyVersion: appConfig.surveyVersion,
    preferredName: '',
    language: appConfig.defaultLanguage,
    currentSectionId: null as string | null,
    currentQuestionId: null as string | null,
    navigationHistory: [] as string[],
    skippedQuestionIds: [] as string[],
    invalidatedQuestionIds: [] as string[],
    consent: {
      researchConsent: false,
      followUpConsent: false,
      consentedAt: undefined as string | undefined,
    },
    submissionStatus: 'idle' as SubmissionStatus,
    submissionErrorCode: null as string | null,
    submittedAt: null as string | null,
    followUpSubmissionStatus: 'idle' as SubmissionStatus,
    followUpErrorCode: null as string | null,
    startedAt: now,
    lastUpdatedAt: now,
    completedAt: null as string | null,
    onboardingStep: 'welcome' as OnboardingStep,
    onboardingComplete: false,
    surveyComplete: false,
    isReviewingCompleted: false,
    surveyAnswers: {} as Record<string, QuestionAnswer>,
    currentSurveyStepId: null as string | null,
    followUpConsent: false,
    followUpConsentedAt: undefined as string | undefined,
    persistenceStatus: 'ready' as PersistenceStatus,
    hasHydrated: false,
    resumePromptOpen: false,
    restoredAnnouncement: false,
  };
};

export const useSurveyStore = create<SurveyStore>((set, get) => {
  const persistCurrent = () => {
    const current = get();
    if (current.persistenceStatus === 'corrupted') return;
    const saved = savePersistedSession(extractPersistedSlice(current));
    if (saved && current.persistenceStatus !== 'saved') {
      set({ persistenceStatus: 'saved' });
    }
  };

  return {
    ...createInitialState(),

    hydrateSession: () => {
      const outcome = loadPersistedSession(surveyDefinition, appConfig.surveyVersion);

      if (outcome.status === 'empty') {
        set({ persistenceStatus: 'ready', hasHydrated: true, resumePromptOpen: false });
        persistCurrent();
        return;
      }

      if (outcome.status === 'corrupted') {
        set({
          persistenceStatus: 'corrupted',
          hasHydrated: true,
          resumePromptOpen: false,
        });
        return;
      }

      const restored = outcome.state;
      const pointers = resolveStepPointers(restored.currentSurveyStepId);
      void i18n.changeLanguage(restored.language);

      set({
        surveyId: restored.surveyId,
        surveyVersion: restored.surveyVersion,
        responseId: restored.responseId,
        referralSource: restored.referralSource,
        language: restored.language,
        preferredName: restored.preferredName,
        consent: {
          researchConsent: restored.researchConsent,
          followUpConsent: restored.followUpConsent,
          consentedAt: restored.consentedAt,
        },
        followUpConsent: restored.followUpConsent,
        followUpConsentedAt: restored.followUpConsentedAt,
        onboardingStep: restored.onboardingStep,
        onboardingComplete: restored.onboardingComplete,
        surveyComplete: restored.surveyComplete,
        isReviewingCompleted: false,
        currentSurveyStepId: restored.currentSurveyStepId,
        currentSectionId: pointers.currentSectionId,
        currentQuestionId: pointers.currentQuestionId,
        navigationHistory: restored.navigationHistory,
        skippedQuestionIds: restored.skippedQuestionIds,
        invalidatedQuestionIds: outcome.invalidatedQuestionIds,
        surveyAnswers: restored.answers,
        startedAt: restored.startedAt,
        lastUpdatedAt: restored.lastUpdatedAt,
        completedAt: restored.completedAt,
        submissionStatus: restored.submissionStatus,
        submittedAt: restored.submittedAt,
        followUpSubmissionStatus: restored.followUpSubmissionStatus,
        persistenceStatus: 'saved',
        hasHydrated: true,
        resumePromptOpen:
          outcome.hasMeaningfulProgress &&
          !(
            restored.surveyComplete &&
            (restored.submissionStatus === 'submitted' ||
              restored.submissionStatus === 'already_received')
          ),
        restoredAnnouncement: false,
      });
    },

    dismissResumePrompt: () =>
      set({
        resumePromptOpen: false,
        restoredAnnouncement: true,
      }),

    setLanguage: (language) => {
      set({ language, lastUpdatedAt: new Date().toISOString() });
      persistCurrent();
    },

    setPreferredName: (rawName) => {
      const preferredName = sanitizePreferredName(rawName);
      set({ preferredName, lastUpdatedAt: new Date().toISOString() });
      persistCurrent();
    },

    setResearchConsent: (accepted) => {
      const now = new Date().toISOString();
      set((state) => ({
        consent: {
          ...state.consent,
          researchConsent: accepted,
          consentedAt: accepted ? (state.consent.consentedAt ?? now) : undefined,
        },
        lastUpdatedAt: now,
      }));
      persistCurrent();
    },

    setOnboardingStep: (onboardingStep) => {
      set({ onboardingStep, lastUpdatedAt: new Date().toISOString() });
      persistCurrent();
    },

    completeOnboarding: () => {
      set({ onboardingComplete: true, lastUpdatedAt: new Date().toISOString() });
      persistCurrent();
    },

    setSurveyAnswer: (questionId, answer, options) => {
      const trimText = options?.trimText ?? false;
      const normalized = normalizeQuestionAnswer(surveyDefinition, answer, { trimText });
      if (!normalized) {
        if (import.meta.env.DEV) {
          console.warn(`[My Steward] Rejected invalid answer for "${questionId}".`, answer);
        }
        return;
      }

      const state = get();
      const prevExisting = state.surveyAnswers[questionId];
      const hasChanged = JSON.stringify(prevExisting) !== JSON.stringify(normalized);

      const candidateAnswers = {
        ...state.surveyAnswers,
        [questionId]: normalized,
      };

      const reconciled = reconcileSurveyState(surveyDefinition, {
        answers: candidateAnswers,
        currentSurveyStepId: state.currentSurveyStepId,
        navigationHistory: state.navigationHistory,
        skippedQuestionIds: state.skippedQuestionIds.filter((id) => id !== questionId),
        followUpConsent:
          questionId === 'followup_contact_consent' && normalized.type === 'consent'
            ? normalized.value
            : state.followUpConsent,
        followUpConsentedAt:
          questionId === 'followup_contact_consent' && normalized.type === 'consent'
            ? normalized.consentedAt
            : state.followUpConsentedAt,
        normalizeOptions: { trimText },
      });

      const pointers = resolveStepPointers(reconciled.currentSurveyStepId);
      const now = new Date().toISOString();

      // Section 30: If a completed participant changes an answer, return to incomplete status
      const shouldResetCompletion =
        (state.surveyComplete || state.isReviewingCompleted) && hasChanged;

      set({
        surveyAnswers: reconciled.answers,
        currentSurveyStepId: reconciled.currentSurveyStepId,
        currentSectionId: pointers.currentSectionId,
        currentQuestionId: pointers.currentQuestionId,
        navigationHistory: reconciled.navigationHistory,
        skippedQuestionIds: reconciled.skippedQuestionIds,
        followUpConsent: reconciled.followUpConsent,
        followUpConsentedAt: reconciled.followUpConsentedAt,
        consent: {
          ...state.consent,
          followUpConsent: reconciled.followUpConsent,
        },
        invalidatedQuestionIds: Array.from(
          new Set([...state.invalidatedQuestionIds, ...reconciled.invalidatedQuestionIds]),
        ),
        ...(shouldResetCompletion
          ? {
              surveyComplete: false,
              completedAt: null,
              isReviewingCompleted: false,
            }
          : {}),
        lastUpdatedAt: now,
      });

      persistCurrent();
    },

    commitSurveyAnswer: (questionId) => {
      const existing = get().surveyAnswers[questionId];
      if (!existing) return;
      get().setSurveyAnswer(questionId, existing, { trimText: true });
    },

    markQuestionSkipped: (questionId) => {
      const q = surveyDefinition.questions[questionId];
      if (!q || q.required) return;
      const state = get();
      if (state.skippedQuestionIds.includes(questionId)) return;

      set({
        skippedQuestionIds: [...state.skippedQuestionIds, questionId],
        lastUpdatedAt: new Date().toISOString(),
      });
      persistCurrent();
    },

    setCurrentSurveyStepId: (currentSurveyStepId) => {
      const pointers = resolveStepPointers(currentSurveyStepId);
      set({
        currentSurveyStepId,
        currentSectionId: pointers.currentSectionId,
        currentQuestionId: pointers.currentQuestionId,
        lastUpdatedAt: new Date().toISOString(),
      });
      persistCurrent();
    },

    pushSurveyHistory: (stepId) => {
      set((state) => {
        if (state.navigationHistory[state.navigationHistory.length - 1] === stepId) {
          return state;
        }
        return {
          navigationHistory: [...state.navigationHistory, stepId],
          lastUpdatedAt: new Date().toISOString(),
        };
      });
      persistCurrent();
    },

    popSurveyHistory: () => {
      const state = get();
      const steps = getSurveySteps(surveyDefinition, state.surveyAnswers);
      const validIds = new Set(steps.map((s) => s.id));
      const cleanHistory = state.navigationHistory.filter((id) => validIds.has(id));

      if (cleanHistory.length === 0) return undefined;
      const prev = cleanHistory[cleanHistory.length - 1];
      set({
        navigationHistory: cleanHistory.slice(0, -1),
        lastUpdatedAt: new Date().toISOString(),
      });
      persistCurrent();
      return prev;
    },

    setFollowUpConsent: (accepted, consentedAt) => {
      const now = new Date().toISOString();
      set((state) => ({
        followUpConsent: accepted,
        followUpConsentedAt: accepted ? (consentedAt ?? now) : undefined,
        consent: {
          ...state.consent,
          followUpConsent: accepted,
        },
        lastUpdatedAt: now,
      }));
      persistCurrent();
    },

    completeSurvey: () => {
      const state = get();
      const reconciled = reconcileSurveyState(surveyDefinition, {
        answers: state.surveyAnswers,
        currentSurveyStepId: state.currentSurveyStepId,
        navigationHistory: state.navigationHistory,
        skippedQuestionIds: state.skippedQuestionIds,
        followUpConsent: state.followUpConsent,
        followUpConsentedAt: state.followUpConsentedAt,
        normalizeOptions: { trimText: true },
      });

      const visibleQuestions = getVisibleQuestions(surveyDefinition, reconciled.answers);
      const t = i18n.getFixedT(state.language, 'common');

      for (const question of visibleQuestions) {
        const validation = validateQuestionAnswer(question, reconciled.answers[question.id], t);
        if (!validation.valid) {
          const pointers = resolveStepPointers(question.id);
          set({
            surveyAnswers: reconciled.answers,
            currentSurveyStepId: question.id,
            currentSectionId: pointers.currentSectionId,
            currentQuestionId: pointers.currentQuestionId,
            surveyComplete: false,
            completedAt: null,
          });
          persistCurrent();
          return false;
        }
      }

      const now = new Date().toISOString();
      set({
        surveyAnswers: reconciled.answers,
        navigationHistory: reconciled.navigationHistory,
        skippedQuestionIds: reconciled.skippedQuestionIds,
        followUpConsent: reconciled.followUpConsent,
        followUpConsentedAt: reconciled.followUpConsentedAt,
        surveyComplete: true,
        isReviewingCompleted: false,
        completedAt: state.completedAt ?? now,
        lastUpdatedAt: now,
      });
      persistCurrent();
      return true;
    },

    submitCompletedSurvey: async (options) => {
      const current = get();
      if (!current.surveyComplete) {
        const ok = current.completeSurvey();
        if (!ok) return false;
      }

      const state = get();
      if (state.submissionStatus === 'submitting') {
        return false;
      }

      set({
        submissionStatus: 'submitting',
        submissionErrorCode: null,
      });

      const payloadInput = {
        definition: surveyDefinition,
        responseId: state.responseId,
        referralSource: state.referralSource,
        surveyId: state.surveyId,
        surveyVersion: state.surveyVersion,
        language: state.language,
        researchConsent: state.consent.researchConsent,
        consentedAt: state.consent.consentedAt,
        preferredNamePresent: state.preferredName.trim().length > 0,
        startedAt: state.startedAt,
        completedAt: state.completedAt ?? new Date().toISOString(),
        answers: state.surveyAnswers,
        followUpConsent: state.followUpConsent,
        followUpConsentedAt: state.followUpConsentedAt,
      };

      const researchPayload = buildResearchPayload(payloadInput);

      try {
        const ack = await submitSurveyResponse(researchPayload, options);
        set({
          submissionStatus: ack.status === 'already_received' ? 'already_received' : 'submitted',
          submittedAt: ack.receivedAt,
          submissionErrorCode: null,
        });
        persistCurrent();
      } catch (err) {
        if (err instanceof SurveyApiError) {
          set({
            submissionStatus: err.retryable ? 'retryable_error' : 'fatal_error',
            submissionErrorCode: err.code,
          });
        } else {
          set({
            submissionStatus: 'retryable_error',
            submissionErrorCode: 'UNKNOWN_SUBMISSION_ERROR',
          });
        }
        persistCurrent();
        return false;
      }

      // Research response succeeded; submit follow-up contact separately if eligible & consented.
      const contactPayload = buildContactPayload(payloadInput);
      if (contactPayload && contactPayload.responseId) {
        await get().retryFollowUpSubmission(options);
      }

      return true;
    },

    retryFollowUpSubmission: async (options) => {
      const state = get();
      if (state.followUpSubmissionStatus === 'submitting') {
        return false;
      }

      const contactPayload = buildContactPayload({
        definition: surveyDefinition,
        responseId: state.responseId,
        surveyId: state.surveyId,
        surveyVersion: state.surveyVersion,
        language: state.language,
        researchConsent: state.consent.researchConsent,
        consentedAt: state.consent.consentedAt,
        preferredNamePresent: state.preferredName.trim().length > 0,
        startedAt: state.startedAt,
        completedAt: state.completedAt ?? new Date().toISOString(),
        answers: state.surveyAnswers,
        followUpConsent: state.followUpConsent,
        followUpConsentedAt: state.followUpConsentedAt,
      });

      if (!contactPayload) {
        set({ followUpSubmissionStatus: 'idle', followUpErrorCode: null });
        return true;
      }

      set({
        followUpSubmissionStatus: 'submitting',
        followUpErrorCode: null,
      });

      try {
        const ack = await submitFollowUpContact(
          {
            responseId: contactPayload.responseId ?? state.responseId,
            consent: true,
            consentedAt: contactPayload.consentedAt,
            contact: contactPayload.contact,
          },
          options,
        );
        set({
          followUpSubmissionStatus:
            ack.status === 'already_received' ? 'already_received' : 'submitted',
          followUpErrorCode: null,
        });
        persistCurrent();
        return true;
      } catch (err) {
        if (err instanceof SurveyApiError) {
          set({
            followUpSubmissionStatus: err.retryable ? 'retryable_error' : 'fatal_error',
            followUpErrorCode: err.code,
          });
        } else {
          set({
            followUpSubmissionStatus: 'retryable_error',
            followUpErrorCode: 'UNKNOWN_FOLLOWUP_ERROR',
          });
        }
        persistCurrent();
        return false;
      }
    },

    reviewCompletedSurvey: () => {
      const state = get();
      const steps = getSurveySteps(surveyDefinition, state.surveyAnswers);
      const lastStep = steps[steps.length - 1];
      const targetId = lastStep?.id ?? state.currentSurveyStepId;
      const pointers = resolveStepPointers(targetId);

      set({
        isReviewingCompleted: true,
        currentSurveyStepId: targetId,
        currentSectionId: pointers.currentSectionId,
        currentQuestionId: pointers.currentQuestionId,
      });
    },

    resetOnboarding: () => {
      clearPersistedSession();
      const fresh = createInitialState();
      void i18n.changeLanguage(fresh.language);
      set({ ...fresh, hasHydrated: true });
    },

    seedScenario: (scenario) => {
      const base = createInitialState();
      const now = new Date().toISOString();

      const language: SurveyLanguage = scenario === 'kiswahili' ? 'sw' : 'en';
      const preferredName =
        scenario === 'student' ? 'Amina' : scenario === 'kiswahili' ? 'Baraka' : '';

      const commonFreq = Object.fromEntries(
        [
          'lost_track_spending',
          'unplanned_purchase',
          'difficulty_saving',
          'ran_out_before_next_income',
          'difficulty_following_plan',
          'unexpected_expenses',
          'difficulty_debt_payment',
          'uncertain_financial_decision',
          'worried_financial_future',
        ].map((item) => [
          `experience_frequency_30d_${item}`,
          {
            questionId: `experience_frequency_30d_${item}`,
            type: 'frequency' as const,
            value: scenario === 'freelancer' ? 'weekly' : 'two_to_three',
          },
        ]),
      );

      const answers: Record<string, QuestionAnswer> = {
        profile_age_group: {
          questionId: 'profile_age_group',
          type: 'single-choice',
          value: scenario === 'student' ? '18_24' : '25_34',
        },
        profile_current_activity: {
          questionId: 'profile_current_activity',
          type: 'single-choice',
          value: scenario === 'student' ? 'student' : 'freelancer',
        },
        profile_income_sources: {
          questionId: 'profile_income_sources',
          type: 'multiple-choice',
          value: scenario === 'student' ? ['student_allowance', 'family_support'] : ['freelance'],
        },
        profile_income_predictability: {
          questionId: 'profile_income_predictability',
          type: 'single-choice',
          value: scenario === 'freelancer' ? 'quite_unpredictable' : 'changes_sometimes',
        },
        ...commonFreq,
        experience_primary_challenge: {
          questionId: 'experience_primary_challenge',
          type: 'single-choice',
          value: scenario === 'freelancer' ? 'unpredictable_income' : 'consistent_saving',
        },
        experience_primary_challenge_severity: {
          questionId: 'experience_primary_challenge_severity',
          type: 'rating',
          value: 4,
        },
        experience_consequences_30d: {
          questionId: 'experience_consequences_30d',
          type: 'multiple-choice',
          value: ['could_not_save', 'felt_stressed'],
        },
        behaviour_tracking_methods: {
          questionId: 'behaviour_tracking_methods',
          type: 'multiple-choice',
          value: ['in_head'],
        },
        behaviour_current_method_effectiveness: {
          questionId: 'behaviour_current_method_effectiveness',
          type: 'single-choice',
          value: 'works_sometimes',
        },
        behaviour_method_difficulties: {
          questionId: 'behaviour_method_difficulties',
          type: 'multiple-choice',
          value: ['forget_to_track'],
        },
        behaviour_improvement_attempts: {
          questionId: 'behaviour_improvement_attempts',
          type: 'single-choice',
          value: 'yes_struggled',
        },
        needs_desired_improvements: {
          questionId: 'needs_desired_improvements',
          type: 'multiple-choice',
          value:
            scenario === 'freelancer'
              ? ['manage_irregular_income']
              : ['save_consistently', 'understand_spending'],
        },
      };

      const targetStep = scenario === 'freelancer' ? 'needs_urgency' : 'needs_primary_priority';
      const pointers = resolveStepPointers(targetStep);

      void i18n.changeLanguage(language);

      set({
        ...base,
        language,
        preferredName,
        consent: {
          researchConsent: true,
          followUpConsent: false,
          consentedAt: now,
        },
        onboardingStep: 'ready',
        onboardingComplete: true,
        surveyAnswers: answers,
        currentSurveyStepId: targetStep,
        currentSectionId: pointers.currentSectionId,
        currentQuestionId: pointers.currentQuestionId,
        persistenceStatus: 'saved',
        resumePromptOpen: false,
        lastUpdatedAt: now,
      });

      persistCurrent();
    },
  };
});
