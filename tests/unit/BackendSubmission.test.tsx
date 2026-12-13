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

describe('Phase 08 Frontend Backend Submission & Retry UX', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    (window as unknown as { __MY_STEWARD_API_BASE_URL__?: string }).__MY_STEWARD_API_BASE_URL__ =
      'http://localhost:8000/api/v1';
    useSurveyStore.getState().resetOnboarding();
  });

  it('handles successful submission (201) and displays server confirmation', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(201, {
        status: 'received',
        responseId,
        receivedAt: '2026-12-13T10:00:00Z',
      }),
    );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });

    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Ensure preferredName is never sent in the research payload (only preferredNamePresent)
    const sentBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(sentBody.preferredName).toBeUndefined();
    expect(sentBody.preferredNamePresent).toBe(true);

    render(
      <AppProviders>
        <SurveyCompletion />
      </AppProviders>,
    );
    expect(
      screen.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeInTheDocument();
  });

  it('handles duplicate idempotent acknowledgement (200 already_received)', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(200, {
        status: 'already_received',
        responseId,
        receivedAt: '2026-12-13T10:00:00Z',
      }),
    );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });
    expect(useSurveyStore.getState().submissionStatus).toBe('already_received');
  });

  it('maps offline failure, 422, 429, and 503 cleanly and supports retry recovery', async () => {
    seedCompleteSurvey(false);
    const responseId = useSurveyStore.getState().responseId;

    // Offline network error -> retryable_error
    const offlineFetch = vi.fn<typeof fetch>().mockRejectedValueOnce(new TypeError('Failed'));
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: offlineFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('retryable_error');
    expect(useSurveyStore.getState().submissionErrorCode).toBe('NETWORK_ERROR');

    // 422 validation error -> fatal_error
    const validationFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(422, {
        error: { code: 'INVALID_SURVEY_RESPONSE', message: 'Invalid field.' },
      }),
    );
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: validationFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('fatal_error');

    // 429 rate limit -> retryable_error
    const rateLimitFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      mockJsonResponse(429, {
        error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests.' },
      }),
    );
    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: rateLimitFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('retryable_error');

    // 503 Sheets unavailable -> retryable_error, preserves answers, then retry succeeds
    const sheetsDownFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        mockJsonResponse(503, {
          error: { code: 'SHEETS_UNAVAILABLE', message: 'Unavailable' },
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          status: 'received',
          responseId,
          receivedAt: '2026-12-13T10:05:00Z',
        }),
      );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: sheetsDownFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('retryable_error');
    expect(Object.keys(useSurveyStore.getState().surveyAnswers).length).toBeGreaterThan(10);

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: sheetsDownFetch });
    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
  });

  it('submits follow-up contact separately and isolates follow-up failure from research success', async () => {
    seedCompleteSurvey(true);
    const responseId = useSurveyStore.getState().responseId;

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        mockJsonResponse(201, {
          status: 'received',
          responseId,
          receivedAt: '2026-12-13T10:00:00Z',
        }),
      )
      .mockResolvedValueOnce(
        mockJsonResponse(503, {
          error: { code: 'SHEETS_UNAVAILABLE', message: 'Follow-up unavailable' },
        }),
      );

    await useSurveyStore.getState().submitCompletedSurvey({ fetchImpl: fetchMock });

    expect(useSurveyStore.getState().submissionStatus).toBe('submitted');
    expect(useSurveyStore.getState().followUpSubmissionStatus).toBe('retryable_error');

    // Mock global fetch for UI retry button
    const retryFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse(201, {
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
