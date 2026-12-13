import { appConfig } from '@/config/env';
import type { SurveyLanguage } from '@/types/survey';
import type { ResearchPayload } from '@/utils/surveyEngine';

export const DEFAULT_API_TIMEOUT_MS = 25_000;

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
  consentedAt?: string;
  contact: string;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    requestId?: string;
  };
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
      ? (window as unknown as { __MY_STEWARD_API_BASE_URL__?: string }).__MY_STEWARD_API_BASE_URL__
      : undefined;
  const raw = (override ?? runtimeOverride ?? appConfig.apiBaseUrl).trim();
  return raw.replace(/\/+$/, '');
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

async function requestJson<T>(
  path: string,
  init: RequestInit,
  options: ApiRequestOptions = {},
): Promise<T> {
  const baseUrl = resolveConfiguredApiBaseUrl(options.baseUrl);
  if (!baseUrl) {
    throw new SurveyApiError({
      code: 'API_NOT_CONFIGURED',
      message: 'Backend API URL is not configured.',
      status: 0,
      retryable: false,
    });
  }

  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(`${baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    let parsed: unknown = null;
    try {
      parsed = await response.json();
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const errBody = parsed as ApiErrorPayload | null;
      const code = errBody?.error?.code ?? `HTTP_${response.status}`;
      const message =
        errBody?.error?.message ??
        'We could not complete your request right now. Please try again.';
      throw new SurveyApiError({
        code,
        message,
        status: response.status,
        retryable: isRetryableStatus(response.status),
        requestId: errBody?.error?.requestId,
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

export function getSurveyConfig(options?: ApiRequestOptions): Promise<SurveyConfigDTO> {
  return requestJson<SurveyConfigDTO>('/survey/config', { method: 'GET' }, options);
}

export function submitSurveyResponse(
  payload: ResearchPayload,
  options?: ApiRequestOptions,
): Promise<SubmissionAckDTO> {
  return requestJson<SubmissionAckDTO>(
    '/survey/responses',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    options,
  );
}

export function submitFollowUpContact(
  payload: FollowUpRequestDTO,
  options?: ApiRequestOptions,
): Promise<SubmissionAckDTO> {
  return requestJson<SubmissionAckDTO>(
    '/survey/follow-up',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    options,
  );
}
