import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SurveyHeader, SurveyShell } from '@/components/layout';
import { Button, Spinner, Surface } from '@/components/ui';
import i18n from '@/config/i18n';
import { surveyDefinition } from '@/data/questions';
import { useSurveyBrowserHistory } from '@/hooks/useSurveyBrowserHistory';
import { useSurveyStore } from '@/stores/surveyStore';
import { hasSubstantialProgress } from '@/utils/persistence';
import { getPersonalizedCopy } from '@/utils/personalization';
import { validateSurveyDefinitionIntegrity } from '@/utils/surveyEngine';

interface SessionGuardProps {
  children: ReactNode;
  enableBrowserHistory?: boolean;
  suppressResumeModal?: boolean;
}

let definitionValidated = false;

/**
 * Handles startup integrity validation, safe sessionStorage hydration,
 * corrupted-session recovery, and the accessible Resume / Start-Again dialog.
 */
export function SessionGuard({
  children,
  enableBrowserHistory = true,
  suppressResumeModal = false,
}: SessionGuardProps) {
  const { t } = useTranslation('common');
  const [confirmingReset, setConfirmingReset] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const primaryBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const dialogTitleId = useId();
  const dialogBodyId = useId();

  const hasHydrated = useSurveyStore((s) => s.hasHydrated);
  const persistenceStatus = useSurveyStore((s) => s.persistenceStatus);
  const resumePromptOpen = useSurveyStore((s) => s.resumePromptOpen);
  const restoredAnnouncement = useSurveyStore((s) => s.restoredAnnouncement);
  const preferredName = useSurveyStore((s) => s.preferredName);
  const onboardingComplete = useSurveyStore((s) => s.onboardingComplete);
  const surveyAnswers = useSurveyStore((s) => s.surveyAnswers);

  const hydrateSession = useSurveyStore((s) => s.hydrateSession);
  const dismissResumePrompt = useSurveyStore((s) => s.dismissResumePrompt);
  const resetOnboarding = useSurveyStore((s) => s.resetOnboarding);

  useEffect(() => {
    if (!definitionValidated) {
      validateSurveyDefinitionIntegrity(surveyDefinition, i18n);
      definitionValidated = true;
    }
    hydrateSession();
  }, [hydrateSession]);

  // Multi-tab same-session synchronization if sessionStorage is shared/updated
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea === window.sessionStorage) {
        hydrateSession();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [hydrateSession]);

  useSurveyBrowserHistory(enableBrowserHistory && hasHydrated && persistenceStatus !== 'corrupted');

  // Focus management for accessible Resume / Start-Again dialog
  useEffect(() => {
    if (resumePromptOpen) {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }
      primaryBtnRef.current?.focus();
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [resumePromptOpen, confirmingReset]);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (confirmingReset) {
        setConfirmingReset(false);
      } else {
        dismissResumePrompt();
      }
      return;
    }

    if (event.key === 'Tab' && dialogRef.current) {
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const handleRequestStartAgain = () => {
    if (hasSubstantialProgress({ onboardingComplete, answers: surveyAnswers })) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    resetOnboarding();
  };

  const handleConfirmStartAgain = () => {
    setConfirmingReset(false);
    resetOnboarding();
  };

  if (!hasHydrated || persistenceStatus === 'hydrating') {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-[var(--color-bg-page)] px-6 text-[var(--color-text-primary)]">
        <span
          className="text-heading-4 font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          my steward.
        </span>
        <div className="flex items-center gap-2.5 text-body-small text-[var(--color-text-secondary)]">
          <Spinner size="sm" label={t('session.hydrating')} />
          <span>{t('session.hydrating')}</span>
        </div>
      </div>
    );
  }

  if (persistenceStatus === 'corrupted') {
    return (
      <SurveyShell header={<SurveyHeader />}>
        <div className="mx-auto w-full max-w-[var(--content-default)]">
          <Surface variant="flat" className="p-6 sm:p-8">
            <h1 className="text-heading-2 text-[var(--color-text-primary)]">
              {t('session.corrupted.title')}
            </h1>
            <p className="mt-3 text-body text-[var(--color-text-secondary)]">
              {t('session.corrupted.body')}
            </p>
            <div className="mt-6">
              <Button variant="primary" onClick={handleConfirmStartAgain}>
                {t('session.corrupted.startAgainCta')}
              </Button>
            </div>
          </Surface>
        </div>
      </SurveyShell>
    );
  }

  const resumeHeading = getPersonalizedCopy({
    preferredName,
    named: t('session.resume.titleNamed', { name: '{{name}}' }),
    fallback: t('session.resume.titleFallback'),
  });

  return (
    <>
      <div className="sr-only" role="status" aria-live="polite">
        {restoredAnnouncement ? t('session.restoredAnnouncement') : ''}
      </div>

      {children}

      {resumePromptOpen && !suppressResumeModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text-primary)]/35 p-4 backdrop-blur-[2px]"
          onKeyDown={handleDialogKeyDown}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogBodyId}
            className="w-full max-w-md rounded-[var(--panel-radius)] border border-[var(--color-border-default)] bg-[var(--color-surface-elevated)] p-6 shadow-[var(--shadow-overlay)] sm:p-8"
          >
            {!confirmingReset ? (
              <>
                <h2 id={dialogTitleId} className="text-heading-3 text-[var(--color-text-primary)]">
                  {resumeHeading}
                </h2>
                <p
                  id={dialogBodyId}
                  className="mt-2.5 text-body text-[var(--color-text-secondary)]"
                >
                  {t('session.resume.body')}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    ref={primaryBtnRef}
                    type="button"
                    onClick={dismissResumePrompt}
                    className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-[var(--btn-radius)] bg-[var(--color-action-primary)] px-5 py-2.5 text-base font-medium text-[var(--color-text-inverse)] transition-colors hover:bg-[var(--color-action-primary-hover)]"
                  >
                    {t('session.resume.continueCta')}
                  </button>
                  <Button variant="outline" onClick={handleRequestStartAgain} className="flex-1">
                    {t('session.resume.startAgainCta')}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2 id={dialogTitleId} className="text-heading-3 text-[var(--color-text-primary)]">
                  {t('session.confirmReset.title')}
                </h2>
                <p
                  id={dialogBodyId}
                  className="mt-2.5 text-body text-[var(--color-text-secondary)]"
                >
                  {t('session.confirmReset.body')}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    ref={primaryBtnRef}
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-[var(--btn-radius)] border border-[var(--color-border-default)] bg-[var(--color-surface-primary)] px-5 py-2.5 text-base font-medium text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-border-interactive)]"
                  >
                    {t('session.confirmReset.keepCta')}
                  </button>
                  <Button variant="primary" onClick={handleConfirmStartAgain} className="flex-1">
                    {t('session.confirmReset.confirmCta')}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
