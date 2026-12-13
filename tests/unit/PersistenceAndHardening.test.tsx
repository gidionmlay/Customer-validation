import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { AppProviders } from '@/app/providers/AppProviders';
import { AppErrorBoundary } from '@/components/error/AppErrorBoundary';
import i18n from '@/config/i18n';
import { surveyDefinition } from '@/data/questions';
import { useSurveyStore } from '@/stores/surveyStore';
import { isValidContactValue, normalizeQuestionAnswer } from '@/utils/answerNormalization';
import {
  loadPersistedSession,
  PERSISTENCE_VERSION,
  SESSION_STORAGE_KEY,
} from '@/utils/persistence';
import { buildContactPayload, buildResearchPayload, getDerivedAnswers } from '@/utils/surveyEngine';

beforeEach(async () => {
  window.sessionStorage.clear();
  useSurveyStore.getState().resetOnboarding();
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});

describe('Phase 06 Survey Intelligence, Persistence & State Hardening', () => {
  it('persists and restores answers, language, step, consent, name, and responseId across refresh', () => {
    const store = useSurveyStore.getState();
    const initialResponseId = store.responseId;
    expect(initialResponseId).toMatch(/^[0-9a-f-]{36}$/i);

    store.setLanguage('sw');
    store.setResearchConsent(true);
    store.setPreferredName('  Amina  ');
    store.completeOnboarding();
    store.setSurveyAnswer('profile_age_group', {
      questionId: 'profile_age_group',
      type: 'single-choice',
      value: '25_34',
    });
    store.setCurrentSurveyStepId('profile_current_activity');

    const rawStored = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    expect(rawStored).toBeTruthy();

    // Simulate memory wipe on browser refresh while keeping sessionStorage
    useSurveyStore.setState({
      preferredName: '',
      language: 'en',
      onboardingComplete: false,
      surveyAnswers: {},
      currentSurveyStepId: null,
    });

    useSurveyStore.getState().hydrateSession();
    const restored = useSurveyStore.getState();

    expect(restored.responseId).toBe(initialResponseId);
    expect(restored.language).toBe('sw');
    expect(restored.preferredName).toBe('Amina');
    expect(restored.consent.researchConsent).toBe(true);
    expect(restored.onboardingComplete).toBe(true);
    expect(restored.currentSurveyStepId).toBe('profile_current_activity');
    expect(restored.surveyAnswers.profile_age_group?.value).toBe('25_34');
    expect(restored.resumePromptOpen).toBe(true);
  });

  it('handles malformed JSON, invalid schema, incompatible versions, and strips unknown question IDs', async () => {
    const user = userEvent.setup();

    // 1. Malformed JSON
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, '{not-valid-json');
    expect(loadPersistedSession(surveyDefinition, '2.0.0')).toEqual({
      status: 'corrupted',
      reason: 'malformed_json',
    });

    // Render App on corrupted storage -> shows calm recovery screen without crashing
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );
    expect(
      screen.getByRole('heading', { name: /Couldn’t restore your previous progress/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(
      screen.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeInTheDocument();

    // 2. Incompatible persistence version
    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ persistenceVersion: 999, surveyVersion: '2.0.0', state: {} }),
    );
    expect(loadPersistedSession(surveyDefinition, '2.0.0')).toEqual({
      status: 'corrupted',
      reason: 'incompatible_persistence_version',
    });

    // 3. Incompatible survey version
    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        persistenceVersion: PERSISTENCE_VERSION,
        surveyVersion: '0.1.0',
        state: {},
      }),
    );
    expect(loadPersistedSession(surveyDefinition, '2.0.0')).toEqual({
      status: 'corrupted',
      reason: 'incompatible_survey_version',
    });

    // 4. Invalid answer schema on known question
    useSurveyStore.getState().resetOnboarding();
    useSurveyStore.getState().setSurveyAnswer('profile_age_group', {
      questionId: 'profile_age_group',
      type: 'single-choice',
      value: '18_24',
    });
    const validEnvelope = JSON.parse(window.sessionStorage.getItem(SESSION_STORAGE_KEY)!);
    validEnvelope.state.answers.profile_age_group = { broken: true };
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(validEnvelope));
    expect(loadPersistedSession(surveyDefinition, '2.0.0')).toEqual({
      status: 'corrupted',
      reason: 'invalid_schema',
    });

    // 5. Unknown question ID is stripped while preserving valid answers
    useSurveyStore.getState().resetOnboarding();
    useSurveyStore.getState().setSurveyAnswer('profile_age_group', {
      questionId: 'profile_age_group',
      type: 'single-choice',
      value: '18_24',
    });
    const envWithUnknown = JSON.parse(window.sessionStorage.getItem(SESSION_STORAGE_KEY)!);
    envWithUnknown.state.answers.legacy_removed_question = {
      questionId: 'legacy_removed_question',
      type: 'short-text',
      value: 'old',
    };
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(envWithUnknown));
    const outcome = loadPersistedSession(surveyDefinition, '2.0.0');
    expect(outcome.status).toBe('restored');
    if (outcome.status === 'restored') {
      expect(outcome.state.answers.legacy_removed_question).toBeUndefined();
      expect(outcome.state.answers.profile_age_group?.value).toBe('18_24');
      expect(outcome.invalidatedQuestionIds).toContain('legacy_removed_question');
    }
  });

  it('reconciles conditional hidden answers, dynamic priorities, derived values, and navigation history', () => {
    const store = useSurveyStore.getState();

    // Conditional follow-up contact reconciliation
    store.setSurveyAnswer('followup_interest', {
      questionId: 'followup_interest',
      type: 'single-choice',
      value: 'yes',
    });
    store.setSurveyAnswer('followup_contact', {
      questionId: 'followup_contact',
      type: 'short-text',
      value: 'amina@example.com',
    });
    store.setSurveyAnswer('followup_contact_consent', {
      questionId: 'followup_contact_consent',
      type: 'consent',
      value: true,
      consentedAt: '2026-12-13T10:00:00.000Z',
    });
    store.pushSurveyHistory('followup_contact');
    store.setCurrentSurveyStepId('followup_contact_consent');

    expect(useSurveyStore.getState().surveyAnswers.followup_contact).toBeDefined();
    expect(useSurveyStore.getState().followUpConsent).toBe(true);

    // Changing followup_interest -> 'no' removes hidden contact answers, resets followUpConsent, and repairs step/history
    store.setSurveyAnswer('followup_interest', {
      questionId: 'followup_interest',
      type: 'single-choice',
      value: 'no',
    });

    const afterBranch = useSurveyStore.getState();
    expect(afterBranch.surveyAnswers.followup_contact).toBeUndefined();
    expect(afterBranch.surveyAnswers.followup_contact_consent).toBeUndefined();
    expect(afterBranch.followUpConsent).toBe(false);
    expect(afterBranch.navigationHistory).not.toContain('followup_contact');
    expect(afterBranch.currentSurveyStepId).not.toBe('followup_contact_consent');

    // Dynamic priority invalidation & single-option derivation
    store.setSurveyAnswer('needs_desired_improvements', {
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: ['save_consistently', 'understand_spending', 'reduce_debt'],
    });
    store.setSurveyAnswer('needs_primary_priority', {
      questionId: 'needs_primary_priority',
      type: 'dynamic-choice',
      value: 'reduce_debt',
    });
    expect(useSurveyStore.getState().surveyAnswers.needs_primary_priority?.value).toBe(
      'reduce_debt',
    );

    // Deselect chosen priority ('reduce_debt') while 2 options remain -> priority cleared
    store.setSurveyAnswer('needs_desired_improvements', {
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: ['save_consistently', 'understand_spending'],
    });
    expect(useSurveyStore.getState().surveyAnswers.needs_primary_priority).toBeUndefined();

    // Reduce to 1 option -> derived automatically
    store.setSurveyAnswer('needs_desired_improvements', {
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: ['save_consistently'],
    });
    const derived = getDerivedAnswers(useSurveyStore.getState().surveyAnswers, surveyDefinition);
    expect(derived.needs_primary_priority).toEqual({
      questionId: 'needs_primary_priority',
      type: 'dynamic-choice',
      value: 'save_consistently',
      derived: true,
    });
  });

  it('persists completion, resets completion when edited, and builds strictly separated payloads', () => {
    const store = useSurveyStore.getState();
    store.seedScenario('freelancer');

    // Answer final 3 required questions in Section 05 to complete
    store.setSurveyAnswer('needs_urgency', {
      questionId: 'needs_urgency',
      type: 'single-choice',
      value: 'asap',
    });
    store.setSurveyAnswer('commercial_paid_financial_support', {
      questionId: 'commercial_paid_financial_support',
      type: 'single-choice',
      value: 'no',
    });
    store.setSurveyAnswer('commercial_monthly_price', {
      questionId: 'commercial_monthly_price',
      type: 'single-choice',
      value: '1000_2999',
    });
    store.setSurveyAnswer('followup_interest', {
      questionId: 'followup_interest',
      type: 'single-choice',
      value: 'yes',
    });
    store.setSurveyAnswer('followup_contact', {
      questionId: 'followup_contact',
      type: 'short-text',
      value: '  +255 712 345 678  ',
    });
    store.setSurveyAnswer('followup_contact_consent', {
      questionId: 'followup_contact_consent',
      type: 'consent',
      value: true,
      consentedAt: '2026-12-13T10:15:00.000Z',
    });

    const completedOk = store.completeSurvey();
    expect(completedOk).toBe(true);
    expect(useSurveyStore.getState().surveyComplete).toBe(true);
    expect(useSurveyStore.getState().completedAt).toBeTruthy();

    // Hydrating completed survey preserves completion without opening incomplete resume modal
    useSurveyStore.getState().hydrateSession();
    expect(useSurveyStore.getState().surveyComplete).toBe(true);
    expect(useSurveyStore.getState().resumePromptOpen).toBe(false);

    const s = useSurveyStore.getState();
    const research = buildResearchPayload({
      definition: surveyDefinition,
      responseId: s.responseId,
      surveyId: s.surveyId,
      surveyVersion: s.surveyVersion,
      language: s.language,
      researchConsent: s.consent.researchConsent,
      consentedAt: s.consent.consentedAt,
      startedAt: s.startedAt,
      completedAt: s.completedAt,
      answers: s.surveyAnswers,
      followUpConsent: s.followUpConsent,
      followUpConsentedAt: s.followUpConsentedAt,
    });
    const contact = buildContactPayload({
      definition: surveyDefinition,
      responseId: s.responseId,
      surveyId: s.surveyId,
      surveyVersion: s.surveyVersion,
      language: s.language,
      researchConsent: s.consent.researchConsent,
      consentedAt: s.consent.consentedAt,
      startedAt: s.startedAt,
      completedAt: s.completedAt,
      answers: s.surveyAnswers,
      followUpConsent: s.followUpConsent,
      followUpConsentedAt: s.followUpConsentedAt,
    });

    expect(research.answers.followup_contact).toBeUndefined();
    expect(research.answers.needs_primary_priority).toEqual({
      value: 'manage_irregular_income',
      derived: true,
    });
    expect(contact?.contact).toBe('+255 712 345 678');
    expect(contact?.contactConsent).toBe(true);

    // Editing an answer after completion resets surveyComplete & completedAt
    useSurveyStore.getState().reviewCompletedSurvey();
    useSurveyStore.getState().setSurveyAnswer('commercial_monthly_price', {
      questionId: 'commercial_monthly_price',
      type: 'single-choice',
      value: '3000_4999',
    });
    expect(useSurveyStore.getState().surveyComplete).toBe(false);
    expect(useSurveyStore.getState().completedAt).toBeNull();
  });

  it('normalizes answers, validates contact formats, and recovers via AppErrorBoundary', () => {
    expect(isValidContactValue('amina@example.co.tz')).toBe(true);
    expect(isValidContactValue('0712 345 678')).toBe(true);
    expect(isValidContactValue('+255712345678')).toBe(true);
    expect(isValidContactValue('not-an-email@')).toBe(false);
    expect(isValidContactValue('123')).toBe(false);

    // Rejects invalid option ID
    expect(
      normalizeQuestionAnswer(surveyDefinition, {
        questionId: 'profile_age_group',
        type: 'single-choice',
        value: 'non_existent_option',
      }),
    ).toBeNull();

    // Enforces exclusive option rule on normalization
    const normMulti = normalizeQuestionAnswer(surveyDefinition, {
      questionId: 'profile_income_sources',
      type: 'multiple-choice',
      value: ['salary', 'no_income'],
    });
    expect(normMulti?.value).toEqual(['no_income']);

    // AppErrorBoundary catches render errors calmly
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenChild(): never {
      throw new Error('Simulated failure');
    }
    render(
      <AppProviders>
        <AppErrorBoundary>
          <BrokenChild />
        </AppErrorBoundary>
      </AppProviders>,
    );
    expect(screen.getByRole('heading', { name: 'Something went wrong.' })).toBeInTheDocument();
    expect(screen.queryByText(/Simulated failure/i)).not.toBeInTheDocument();
    spy.mockRestore();
  });
});
