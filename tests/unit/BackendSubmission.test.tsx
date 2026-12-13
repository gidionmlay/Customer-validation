import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { SurveyCompletion } from '@/features/completion/SurveyCompletion';
import { useSurveyStore } from '@/stores/surveyStore';

function seedCompleteSurvey(withFollowUp = false) {
  const store = useSurveyStore.getState();
  store.resetOnboarding();
  store.seedScenario('student');

  useSurveyStore.getState().setSurveyAnswer('needs_primary_priority', {
    questionId: 'needs_primary_priority',
    type: 'dynamic-choice',
    value: 'save_consistently',
  });
  useSurveyStore.getState().setSurveyAnswer('needs_urgency', {
    questionId: 'needs_urgency',
    type: 'single-choice',
    value: 'asap',
  });
  useSurveyStore.getState().setSurveyAnswer('commercial_paid_financial_support', {
    questionId: 'commercial_paid_financial_support',
    type: 'single-choice',
    value: 'no',
  });
  useSurveyStore.getState().setSurveyAnswer('commercial_monthly_price', {
    questionId: 'commercial_monthly_price',
    type: 'single-choice',
    value: '1000_2999',
  });
  useSurveyStore.getState().setSurveyAnswer('followup_interest', {
    questionId: 'followup_interest',
    type: 'single-choice',
    value: withFollowUp ? 'yes' : 'no',
  });

  if (withFollowUp) {
    useSurveyStore.getState().setSurveyAnswer('followup_contact', {
      questionId: 'followup_contact',
      type: 'short-text',
      value: 'amina@example.com',
    });
    useSurveyStore.getState().setSurveyAnswer('followup_contact_consent', {
      questionId: 'followup_contact_consent',
      type: 'consent',
      value: true,
      consentedAt: new Date().toISOString(),
    });
    useSurveyStore.getState().setFollowUpConsent(true, new Date().toISOString());
  }

  expect(useSurveyStore.getState().completeSurvey()).toBe(true);
}

function mockJsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Apps Script Submission & Retry UX', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    (
      window as unknown as { __MY_STEWARD_APPS_SCRIPT_URL__?: string }
    ).__MY_STEWARD_APPS_SCRIPT_URL__ = 'https://script.google.com/macros/s/test-deployment/exec';
    useSurveyStore.getState().resetOnboarding();
  });

  it('handles successful Apps Script submission (received) using text/plain simple POST', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(200, {
        ok: true,
        status: 'received',
        responseId,
        receivedAt: '2026-12-13T10:00:00Z',
      }),
    );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });

    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const reqInit = fetchMock.mock.calls[0]?.[1];
    expect((reqInit?.headers as Record<string, string>)['Content-Type']).toBe(
      'text/plain;charset=utf-8',
    );
    const sentEnvelope = JSON.parse(String(reqInit?.body));
    expect(sentEnvelope.action).toBe('submit_response');
    expect(sentEnvelope.payload.preferredName).toBeUndefined();
    expect(sentEnvelope.payload.preferredNamePresent).toBe(true);

    render(
      <AppProviders>
        <SurveyCompletion />
      </AppProviders>,
    );
    expect(
      screen.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeInTheDocument();
  });

  it('handles duplicate idempotent acknowledgement (already_received)', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(200, {
        ok: true,
        status: 'already_received',
        responseId,
        receivedAt: '2026-12-13T10:00:00Z',
      }),
    );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });
    expect(useSurveyStore.getState().submissionStatus).toBe('already_received');
  });

  it('maps network failure, validation_error, consent_required, and temporary_error cleanly and supports retry', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    // Network failure -> retryable_error
    const offlineFetch = vi.fn<typeof fetch>().mockRejectedValueOnce(new TypeError('Failed'));
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: offlineFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('retryable_error');
    expect(useSurveyStore.getState().submissionErrorCode).toBe('NETWORK_ERROR');

    // validation_error -> fatal_error
    const validationFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(200, {
        ok: false,
        status: 'validation_error',
        code: 'INVALID_SURVEY_RESPONSE',
        message: 'Invalid field.',
      }),
    );
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: validationFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('fatal_error');

    // consent_required -> fatal_error
    const consentFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(200, {
        ok: false,
        status: 'consent_required',
        code: 'CONSENT_REQUIRED',
        message: 'Consent required.',
      }),
    );
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: consentFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('fatal_error');

    // temporary_error -> retryable_error, preserves answers, then retry succeeds
    const tempErrFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          ok: false,
          status: 'temporary_error',
          code: 'SHEETS_WRITE_FAILED',
          message: 'Temporary error',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          ok: true,
          status: 'received',
          responseId,
          receivedAt: '2026-12-13T10:05:00Z',
        }),
      );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: tempErrFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('retryable_error');
    expect(Object.keys(useSurveyStore.getState().surveyAnswers).length).toBeGreaterThan(10);

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: tempErrFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
  });

  it('submits follow-up contact separately via submit_followup and isolates follow-up failure', async () => {
    seedCompleteSurvey(true);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          ok: true,
          status: 'received',
          responseId,
          receivedAt: '2026-12-13T10:00:00Z',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(200, {
          ok: false,
          status: 'temporary_error',
          code: 'LOCK_TIMEOUT',
          message: 'Follow-up unavailable',
        }),
      );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });

    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
    expect(useSurveyStore.getState().followUpSubmissionStatus).toBe('retryable_error');

    const secondCallBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
    expect(secondCallBody.action).toBe('submit_followup');
    expect(secondCallBody.payload.contactConsent).toBe(true);

    const retryFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse(200, {
        ok: true,
        status: 'received',
        responseId,
        receivedAt: '2026-12-13T10:01:00Z',
      }),
    );

    render(
      <AppProviders>
        <SurveyCompletion />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Try sending contact again' }));

    await waitFor(() => {
      expect(useSurveyStore.getState().followUpSubmissionStatus).toBe('submitted');
    });
    retryFetch.mockRestore();
  });
});
