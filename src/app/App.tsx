import { lazy, Suspense } from 'react';
import { AppErrorBoundary } from '@/components/error/AppErrorBoundary';
import { Spinner } from '@/components/ui';
import { OnboardingFlow } from '@/features/onboarding';
import { SessionGuard } from '@/features/survey/SessionGuard';
import { useSurveyStore } from '@/stores/surveyStore';

const SurveyFlow = lazy(() =>
  import('@/features/survey/SurveyFlow').then((m) => ({ default: m.SurveyFlow })),
);

const DesignSystemPage = import.meta.env.DEV
  ? lazy(() => import('@/features/design-system/DesignSystemPage'))
  : null;

const LayoutSystemPage = import.meta.env.DEV
  ? lazy(() => import('@/features/layout-system/LayoutSystemPage'))
  : null;

const QuestionSystemPage = import.meta.env.DEV
  ? lazy(() => import('@/features/question-system/QuestionSystemPage'))
  : null;

const SurveyDebugPage = import.meta.env.DEV
  ? lazy(() => import('@/features/survey/SurveyDebugPage'))
  : null;

const ExperienceReviewPage = import.meta.env.DEV
  ? lazy(() => import('@/features/experience-review/ExperienceReviewPage'))
  : null;

/**
 * Application entry router.
 * `/` serves OnboardingFlow followed by SurveyFlow inside AppErrorBoundary + SessionGuard.
 * `/design-system`, `/layout-system`, `/question-system`, and `/survey-debug`
 * are available in development mode only.
 */
export function App() {
  const onboardingComplete = useSurveyStore((state) => state.onboardingComplete);
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';

  const isDesignSystemRoute = import.meta.env.DEV && pathname === '/design-system';
  const isLayoutSystemRoute = import.meta.env.DEV && pathname === '/layout-system';
  const isQuestionSystemRoute = import.meta.env.DEV && pathname === '/question-system';
  const isSurveyDebugRoute = import.meta.env.DEV && pathname === '/survey-debug';
  const isExperienceReviewRoute = import.meta.env.DEV && pathname === '/experience-review';

  if (isDesignSystemRoute && DesignSystemPage) {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
              <Spinner size="lg" label="Loading design system" />
            </div>
          }
        >
          <DesignSystemPage />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  if (isLayoutSystemRoute && LayoutSystemPage) {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
              <Spinner size="lg" label="Loading layout system" />
            </div>
          }
        >
          <LayoutSystemPage />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  if (isQuestionSystemRoute && QuestionSystemPage) {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
              <Spinner size="lg" label="Loading question system" />
            </div>
          }
        >
          <QuestionSystemPage />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  if (isSurveyDebugRoute && SurveyDebugPage) {
    return (
      <AppErrorBoundary>
        <SessionGuard enableBrowserHistory={false} suppressResumeModal>
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
                <Spinner size="lg" label="Loading survey debug" />
              </div>
            }
          >
            <SurveyDebugPage />
          </Suspense>
        </SessionGuard>
      </AppErrorBoundary>
    );
  }

  if (isExperienceReviewRoute && ExperienceReviewPage) {
    return (
      <AppErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
              <Spinner size="lg" label="Loading experience review" />
            </div>
          }
        >
          <ExperienceReviewPage />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  return (
    <AppErrorBoundary>
      <SessionGuard>
        {onboardingComplete ? (
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg-page)]">
                <Spinner size="lg" label="Loading survey" />
              </div>
            }
          >
            <SurveyFlow />
          </Suspense>
        ) : (
          <OnboardingFlow />
        )}
      </SessionGuard>
    </AppErrorBoundary>
  );
}

export default App;
