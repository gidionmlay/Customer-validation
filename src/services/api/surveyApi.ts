import { appConfig } from '@/config/env';
import type { SurveyLanguage } from '@/types/survey';
import type { ResearchPayload } from '@/utils/surveyEngine';

// Allow time for the Sheets write and Google's redirect to the submission receipt.
export const DEFAULT_API_TIMEOUT_MS = 90_000;

export interface SurveyConfigDTO {
  surveyId: string;
  surveyVersion: string;
  acceptedLanguages: SurveyLanguage[];
}

export interface SubmissionAckDTO {
  status: 'received' | 'already_received';
  responseId: string;
  receivedAt: string;
}

export interface FollowUpRequestDTO {
  responseId: string;
  consent: true;
  contactConsent?: true;
  consentedAt?: string;
  contact: string;
}

export interface AppsScriptResponseEnvelope {
  ok?: boolean;
  status?:
    | 'received'
    | 'already_received'
    | 'validation_error'
    | 'consent_required'
    | 'temporary_error'
    | 'available'
    | 'error';
  code?: string;
  message?: string;
  responseId?: string;
  receivedAt?: string;
  requestId?: string;
  surveyId?: string;
  surveyVersion?: string;
  acceptedLanguages?: SurveyLanguage[];
}

export class SurveyApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly retryable: boolean;
  readonly requestId?: string;

  constructor(params: {
    code: string;
    message: string;
    status: number;
    retryable: boolean;
    requestId?: string;
  }) {
    super(params.message);
    this.name = 'SurveyApiError';
    this.code = params.code;
    this.status = params.status;
    this.retryable = params.retryable;
    this.requestId = params.requestId;
  }
}

export interface ApiRequestOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export function resolveConfiguredApiBaseUrl(override?: string): string {
  const runtimeOverride =
    typeof window !== 'undefined'
      ? ((
          window as unknown as {
            __MY_STEWARD_APPS_SCRIPT_URL__?: string;
            __MY_STEWARD_API_BASE_URL__?: string;
          }
        ).__MY_STEWARD_APPS_SCRIPT_URL__ ??
        (window as unknown as { __MY_STEWARD_API_BASE_URL__?: string }).__MY_STEWARD_API_BASE_URL__)
      : undefined;
  const raw = (override ?? runtimeOverride ?? appConfig.appsScriptUrl).trim();
  return raw.replace(/\/+$/, '');
}

function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

function isRetryableAppStatus(status?: AppsScriptResponseEnvelope['status']): boolean {
  return status === 'temporary_error' || status === 'error' || !status;
}

async function postAppsScript<T>(
  action: 'submit_response' | 'submit_followup',
  payload: unknown,
  options: ApiRequestOptions = {},
): Promise<T> {
  const endpointUrl = resolveConfiguredApiBaseUrl(options.baseUrl);
  if (!endpointUrl) {
    throw new SurveyApiError({
      code: 'API_NOT_CONFIGURED',
      message: 'Apps Script Web App URL is not configured.',
      status: 0,
      retryable: false,
    });
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Simple text/plain POST avoids CORS preflight issues against Apps Script /exec
    const response = await fetchFn(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ action, payload }),
      signal: controller.signal,
    });

    let parsed: AppsScriptResponseEnvelope | null = null;
    try {
      parsed = (await response.json()) as AppsScriptResponseEnvelope;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const code = parsed?.code ?? `HTTP_${response.status}`;
      const message =
        parsed?.message ?? 'We could not complete your request right now. Please try again.';
      throw new SurveyApiError({
        code,
        message,
        status: response.status,
        retryable: isRetryableHttpStatus(response.status),
        requestId: parsed?.requestId,
      });
    }

    if (
      !parsed ||
      parsed.ok === false ||
      parsed.status === 'validation_error' ||
      parsed.status === 'consent_required' ||
      parsed.status === 'temporary_error' ||
      parsed.status === 'error'
    ) {
      const appStatus = parsed?.status;
      throw new SurveyApiError({
        code: parsed?.code ?? 'SUBMISSION_FAILED',
        message:
          parsed?.message ?? 'We could not complete your request right now. Please try again.',
        status: appStatus === 'validation_error' || appStatus === 'consent_required' ? 422 : 503,
        retryable: isRetryableAppStatus(appStatus),
        requestId: parsed?.requestId,
      });
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof SurveyApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new SurveyApiError({
        code: 'REQUEST_TIMEOUT',
        message: 'The request took too long to respond. Your answers are still safe.',
        status: 408,
        retryable: true,
      });
    }
    throw new SurveyApiError({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the survey server. Check your connection and try again.',
      status: 0,
      retryable: true,
    });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function getSurveyConfig(options: ApiRequestOptions = {}): Promise<SurveyConfigDTO> {
  const endpointUrl = resolveConfiguredApiBaseUrl(options.baseUrl);
  if (!endpointUrl) {
    throw new SurveyApiError({
      code: 'API_NOT_CONFIGURED',
      message: 'Apps Script Web App URL is not configured.',
      status: 0,
      retryable: false,
    });
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const separator = endpointUrl.includes('?') ? '&' : '?';
  const response = await fetchFn(`${endpointUrl}${separator}action=config`, { method: 'GET' });
  const parsed = (await response.json()) as AppsScriptResponseEnvelope;
  return {
    surveyId: parsed.surveyId ?? 'my-steward-financial-discovery',
    surveyVersion: parsed.surveyVersion ?? appConfig.surveyVersion,
    acceptedLanguages: parsed.acceptedLanguages ?? ['en', 'sw'],
  };
}

export function submitSurveyResponse(
  payload: ResearchPayload,
  options?: ApiRequestOptions,
): Promise<SubmissionAckDTO> {
  return postAppsScript<SubmissionAckDTO>('submit_response', payload, options);
}

export function submitFollowUpContact(
  payload: FollowUpRequestDTO,
  options?: ApiRequestOptions,
): Promise<SubmissionAckDTO> {
  return postAppsScript<SubmissionAckDTO>(
    'submit_followup',
    {
      ...payload,
      contactConsent: payload.contactConsent ?? payload.consent,
    },
    options,
  );
}
