import { AlertCircle, CheckCircle2, RefreshCw, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CompletionLayout, SurveyHeader, SurveyShell } from '@/components/layout';
import { Button, Spinner } from '@/components/ui';
import { resolveConfiguredApiBaseUrl } from '@/services/api';
import { useSurveyStore } from '@/stores/surveyStore';
import { getPersonalizedCopy } from '@/utils/personalization';

export function SurveyCompletion() {
  const { t } = useTranslation('common');
  const preferredName = useSurveyStore((state) => state.preferredName);
  const persistenceStatus = useSurveyStore((state) => state.persistenceStatus);
  const submissionStatus = useSurveyStore((state) => state.submissionStatus);
  const followUpSubmissionStatus = useSurveyStore((state) => state.followUpSubmissionStatus);
  const submitCompletedSurvey = useSurveyStore((state) => state.submitCompletedSurvey);
  const retryFollowUpSubmission = useSurveyStore((state) => state.retryFollowUpSubmission);
  const reviewCompletedSurvey = useSurveyStore((state) => state.reviewCompletedSurvey);
  const resetOnboarding = useSurveyStore((state) => state.resetOnboarding);

  const hasBackendConfigured = Boolean(resolveConfiguredApiBaseUrl());
  const isSubmitting = submissionStatus === 'submitting';
  const isConfirmed = submissionStatus === 'submitted' || submissionStatus === 'already_received';
  const isError = submissionStatus === 'retryable_error' || submissionStatus === 'fatal_error';
  const showFollowUpRetryBanner =
    isConfirmed &&
    (followUpSubmissionStatus === 'retryable_error' ||
      followUpSubmissionStatus === 'fatal_error' ||
      followUpSubmissionStatus === 'submitting');

  const defaultHeading = getPersonalizedCopy({
    preferredName,
    named: t('survey.completion.titleNamed', { name: '{{name}}' }),
    fallback: t('survey.completion.titleFallback'),
  });

  const heading = isSubmitting
    ? t('survey.submission.submittingTitle')
    : isError
      ? t('survey.submission.errorTitle')
      : isConfirmed
        ? t('survey.submission.receivedTitle')
        : defaultHeading;

  const supportingMessage = isSubmitting
    ? t('survey.submission.submittingBody')
    : isError
      ? t('survey.submission.errorBody')
      : `${t('survey.completion.supporting1')} ${t('survey.completion.supporting2')}`;

  const renderStatusNotice = () => {
    if (isSubmitting) {
      return (
        <div className="flex items-center gap-3" role="status" aria-live="polite">
          <Spinner size="sm" label={t('survey.submission.submittingTitle')} />
          <p className="text-body-small font-medium text-[var(--color-text-secondary)]">
            {t('survey.submission.submittingNotice')}
          </p>
        </div>
      );
    }

    if (isError) {
      return (
        <div className="flex items-start gap-3" role="alert">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-error-text)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div>
            <p className="text-body-small font-semibold text-[var(--color-error-text)]">
              {submissionStatus === 'fatal_error'
                ? t('survey.submission.fatalNoticeTitle')
                : t('survey.submission.retryNoticeTitle')}
            </p>
            <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
              {t('survey.submission.errorPreservedNotice')}
            </p>
          </div>
        </div>
      );
    }

    if (isConfirmed) {
      return (
        <div className="space-y-3">
          <div className="flex items-start gap-3" role="status" aria-live="polite">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success-text)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div>
              <p className="text-body-small font-semibold text-[var(--color-success-text)]">
                {t('survey.submission.receivedNoticeTitle')}
              </p>
              <p className="mt-1 text-body-small text-[var(--color-success-text)]/90">
                {t('survey.submission.receivedNoticeBody')}
              </p>
            </div>
          </div>

          {showFollowUpRetryBanner && (
            <div
              className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] p-3"
              role="alert"
            >
              <p className="text-body-small font-medium text-[var(--color-text-primary)]">
                {t('survey.submission.followUpErrorTitle')}
              </p>
              <p className="text-caption text-[var(--color-text-secondary)]">
                {t('survey.submission.followUpErrorBody')}
              </p>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  loading={followUpSubmissionStatus === 'submitting'}
                  onClick={() => void retryFollowUpSubmission()}
                >
                  {t('survey.submission.retryFollowUpCta')}
                </Button>
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex items-start gap-3">
        <Shield
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success-text)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <div>
          <p className="text-body-small font-semibold text-[var(--color-success-text)]">
            {t('survey.completion.localNoticeTitle')}
          </p>
          <p className="mt-1 text-body-small text-[var(--color-success-text)]/90">
            {t('survey.completion.localNoticeBody')}
          </p>
        </div>
      </div>
    );
  };

  return (
    <SurveyShell
      header={
        <SurveyHeader
          savedStatusText={persistenceStatus === 'saved' ? t('session.autosave') : undefined}
        />
      }
    >
      <CompletionLayout
        eyebrow={t('survey.completion.eyebrow')}
        heading={heading}
        supportingMessage={supportingMessage}
        followUpContent={renderStatusNotice()}
        actions={
          <div className="flex flex-wrap gap-3">
            {isError && (
              <Button
                variant="primary"
                leadingIcon={<RefreshCw className="h-4 w-4" strokeWidth={1.75} />}
                onClick={() => void submitCompletedSurvey()}
              >
                {t('survey.submission.tryAgainCta')}
              </Button>
            )}
            {!isConfirmed && !isSubmitting && !isError && hasBackendConfigured && (
              <Button variant="primary" onClick={() => void submitCompletedSurvey()}>
                {t('survey.submission.sendNowCta')}
              </Button>
            )}
            <Button variant="secondary" disabled={isSubmitting} onClick={reviewCompletedSurvey}>
              {isError
                ? t('survey.submission.returnToSurveyCta')
                : t('survey.completion.reviewCta')}
            </Button>
            <Button variant="outline" disabled={isSubmitting} onClick={resetOnboarding}>
              {t('survey.completion.restartCta')}
            </Button>
          </div>
        }
        researchAttribution="My Steward — Customer Problem & Market Segment Validation"
      />
    </SurveyShell>
  );
}
