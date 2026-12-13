import { Component, type ErrorInfo, type ReactNode } from 'react';
import { SurveyHeader, SurveyShell } from '@/components/layout';
import { Button, Surface } from '@/components/ui';
import i18n from '@/config/i18n';
import { useSurveyStore } from '@/stores/surveyStore';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Application-level error boundary.
 * Presents a calm, non-technical recovery screen without exposing stack traces.
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  public override state: AppErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[My Steward ErrorBoundary]', error, info);
    }
  }

  private handleTryAgain = () => {
    this.setState({ hasError: false });
  };

  private handleStartAgain = () => {
    useSurveyStore.getState().resetOnboarding();
    this.setState({ hasError: false });
  };

  public override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const t = i18n.getFixedT(i18n.language || 'en', 'common');

    return (
      <SurveyShell header={<SurveyHeader showLanguageToggle={false} />}>
        <div className="mx-auto w-full max-w-[var(--content-default)]">
          <Surface variant="flat" className="p-6 sm:p-8">
            <h1 className="text-heading-2 text-[var(--color-text-primary)]">
              {t('session.errorBoundary.title')}
            </h1>
            <p className="mt-3 text-body text-[var(--color-text-secondary)]">
              {t('session.errorBoundary.body')}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button variant="primary" onClick={this.handleTryAgain}>
                {t('session.errorBoundary.tryAgainCta')}
              </Button>
              <Button variant="outline" onClick={this.handleStartAgain}>
                {t('session.errorBoundary.startAgainCta')}
              </Button>
            </div>
          </Surface>
        </div>
      </SurveyShell>
    );
  }
}
