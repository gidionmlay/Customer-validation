import {
  submitSurveyResponse,
  type ApiRequestOptions,
  type SubmissionAckDTO,
} from '@/services/api';
import type { ResearchPayload } from '@/utils/surveyEngine';

export interface SubmissionResult {
  accepted: boolean;
  status: SubmissionAckDTO['status'];
  referenceId: string;
  receivedAt: string;
}

export interface SurveySubmissionService {
  submitResponse(payload: ResearchPayload, options?: ApiRequestOptions): Promise<SubmissionResult>;
}

/**
 * Authoritative frontend submission service boundary.
 * Routes all survey submissions through the Google Apps Script Web App backend.
 * Never writes directly to Google Sheets or holds server credentials.
 */
export const surveySubmissionService: SurveySubmissionService = {
  async submitResponse(
    payload: ResearchPayload,
    options?: ApiRequestOptions,
  ): Promise<SubmissionResult> {
    const ack = await submitSurveyResponse(payload, options);
    return {
      accepted: true,
      status: ack.status,
      referenceId: ack.responseId,
      receivedAt: ack.receivedAt,
    };
  },
};
