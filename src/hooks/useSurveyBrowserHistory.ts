import { useEffect, useRef } from 'react';
import { surveyDefinition } from '@/data/questions';
import { ONBOARDING_STEPS, useSurveyStore, type OnboardingStep } from '@/stores/surveyStore';
import { getSurveySteps } from '@/utils/surveyEngine';

interface BrowserHistoryState {
  stewardToken?: string;
}

/**
 * Synchronizes meaningful onboarding and survey steps with browser history
 * (`history.pushState` / `replaceState` + `popstate`) without placing any
 * participant answers or personal identifiers in the URL.
 */
export function useSurveyBrowserHistory(enabled: boolean) {
  const isHandlingPopState = useRef(false);
  const lastTokenRef = useRef<string | null>(null);

  const onboardingComplete = useSurveyStore((s) => s.onboardingComplete);
  const onboardingStep = useSurveyStore((s) => s.onboardingStep);
  const surveyComplete = useSurveyStore((s) => s.surveyComplete);
  const isReviewingCompleted = useSurveyStore((s) => s.isReviewingCompleted);
  const currentSurveyStepId = useSurveyStore((s) => s.currentSurveyStepId);

  const activeToken = !onboardingComplete
    ? `onboarding:${onboardingStep}`
    : surveyComplete && !isReviewingCompleted
      ? 'survey:completed'
      : `survey:${currentSurveyStepId ?? 'start'}`;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const cleanUrl = window.location.pathname;
    const stateObj: BrowserHistoryState = { stewardToken: activeToken };

    if (lastTokenRef.current === null) {
      window.history.replaceState(stateObj, '', cleanUrl);
      lastTokenRef.current = activeToken;
      return;
    }

    if (isHandlingPopState.current) {
      isHandlingPopState.current = false;
      lastTokenRef.current = activeToken;
      return;
    }

    if (lastTokenRef.current !== activeToken) {
      window.history.pushState(stateObj, '', cleanUrl);
      lastTokenRef.current = activeToken;
    }
  }, [activeToken, enabled]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handlePopState = (event: PopStateEvent) => {
      const token = (event.state as BrowserHistoryState | null)?.stewardToken;
      if (!token) return;

      const store = useSurveyStore.getState();
      isHandlingPopState.current = true;

      if (token.startsWith('onboarding:')) {
        const step = token.slice('onboarding:'.length) as OnboardingStep;
        if (ONBOARDING_STEPS.includes(step)) {
          if (store.onboardingComplete) {
            useSurveyStore.setState({ onboardingComplete: false });
          }
          store.setOnboardingStep(step);
        }
        return;
      }

      if (token === 'survey:completed') {
        if (store.surveyComplete && store.isReviewingCompleted) {
          useSurveyStore.setState({ isReviewingCompleted: false });
        }
        return;
      }

      if (token.startsWith('survey:')) {
        const targetStepId = token.slice('survey:'.length);
        const steps = getSurveySteps(surveyDefinition, store.surveyAnswers);
        const validIds = new Set(steps.map((s) => s.id));

        if (store.surveyComplete && !store.isReviewingCompleted) {
          store.reviewCompletedSurvey();
        }

        if (validIds.has(targetStepId)) {
          store.setCurrentSurveyStepId(targetStepId);
        } else if (steps[0]) {
          store.setCurrentSurveyStepId(steps[0].id);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [enabled]);
}
