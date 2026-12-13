import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CompletionLayout, SurveyHeader, SurveyShell } from '@/components/layout';
import { QuestionTransition } from '@/components/motion/QuestionTransition';
import { Button, SegmentedProgress } from '@/components/ui';
import type { NavigationDirection } from '@/config/motion';
import { trackOnboardingEvent } from '@/services/analytics';
import { ONBOARDING_STEPS, useSurveyStore } from '@/stores/surveyStore';
import type { SurveyLanguage } from '@/types/survey';
import { getPersonalizedCopy } from '@/utils/personalization';
import { LanguageScreen } from './LanguageScreen';
import { PreferredNameScreen } from './PreferredNameScreen';
import { PrivacyConsentScreen } from './PrivacyConsentScreen';
import { ReadyScreen } from './ReadyScreen';
import { WelcomeScreen } from './WelcomeScreen';

export function OnboardingFlow() {
  const { t, i18n } = useTranslation('common');
  const hasTrackedStart = useRef(false);
  const [direction, setDirection] = useState<NavigationDirection>('forward');
  const prevStepRef = useRef<string | null>(null);

  const language = useSurveyStore((state) => state.language);
  const preferredName = useSurveyStore((state) => state.preferredName);
  const researchConsent = useSurveyStore((state) => state.consent.researchConsent);
  const onboardingStep = useSurveyStore((state) => state.onboardingStep);
  const onboardingComplete = useSurveyStore((state) => state.onboardingComplete);

  const setLanguage = useSurveyStore((state) => state.setLanguage);
  const setPreferredName = useSurveyStore((state) => state.setPreferredName);
  const setResearchConsent = useSurveyStore((state) => state.setResearchConsent);
  const setOnboardingStep = useSurveyStore((state) => state.setOnboardingStep);
  const completeOnboarding = useSurveyStore((state) => state.completeOnboarding);
  const resetOnboarding = useSurveyStore((state) => state.resetOnboarding);

  useEffect(() => {
    if (!hasTrackedStart.current) {
      hasTrackedStart.current = true;
      trackOnboardingEvent('onboarding_started', { language });
    }
  }, [language]);

  useEffect(() => {
    if (prevStepRef.current !== null && prevStepRef.current !== onboardingStep) {
      requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>('main h1');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
    }
    prevStepRef.current = onboardingStep;
  }, [onboardingStep]);

  const navigateToStep = (next: (typeof ONBOARDING_STEPS)[number], dir: NavigationDirection) => {
    setDirection(dir);
    setOnboardingStep(next);
  };

  const currentStepIndex = ONBOARDING_STEPS.indexOf(onboardingStep);
  const progressSegments = ONBOARDING_STEPS.map((step) => ({
    id: step,
    label: t(`onboarding.steps.${step}`),
  }));

  const handleSelectLanguage = (nextLang: SurveyLanguage) => {
    setLanguage(nextLang);
    void i18n.changeLanguage(nextLang);
    trackOnboardingEvent('language_selected', { language: nextLang });
  };

  const handleConsentChange = (accepted: boolean) => {
    setResearchConsent(accepted);
    if (accepted) {
      trackOnboardingEvent('research_consent_given');
    }
  };

  const handleSaveName = (cleanedName: string) => {
    setPreferredName(cleanedName);
    if (cleanedName) {
      trackOnboardingEvent('preferred_name_added');
    } else {
      trackOnboardingEvent('preferred_name_skipped');
    }
    setOnboardingStep('ready');
  };

  const handleSkipName = () => {
    setPreferredName('');
    trackOnboardingEvent('preferred_name_skipped');
    setOnboardingStep('ready');
  };

  const handleComplete = () => {
    completeOnboarding();
    trackOnboardingEvent('onboarding_completed', {
      language,
      hasPreferredName: Boolean(preferredName.trim()),
    });
  };

  if (onboardingComplete) {
    const handoffHeading = getPersonalizedCopy({
      preferredName,
      named: t('onboarding.handoff.titleNamed', { name: '{{name}}' }),
      fallback: t('onboarding.handoff.titleFallback'),
    });

    return (
      <SurveyShell header={<SurveyHeader />}>
        <CompletionLayout
          eyebrow={t('onboarding.handoff.eyebrow')}
          heading={handoffHeading}
          supportingMessage={t('onboarding.handoff.description')}
          actions={
            <Button variant="outline" onClick={resetOnboarding}>
              {t('onboarding.handoff.restartCta')}
            </Button>
          }
        />
      </SurveyShell>
    );
  }

  return (
    <SurveyShell
      header={<SurveyHeader sectionContext={t(`onboarding.steps.${onboardingStep}`)} />}
      progress={
        <div className="mx-auto w-full max-w-[var(--layout-max)] px-4 pt-3 sm:px-8 lg:px-12">
          <SegmentedProgress
            segments={progressSegments}
            currentIndex={currentStepIndex}
            ariaLabel={t(`onboarding.steps.${onboardingStep}`)}
          />
        </div>
      }
    >
      <QuestionTransition transitionKey={onboardingStep} direction={direction}>
        {onboardingStep === 'welcome' ? (
          <WelcomeScreen onStart={() => navigateToStep('language', 'forward')} />
        ) : null}

        {onboardingStep === 'language' ? (
          <LanguageScreen
            selectedLanguage={language}
            onSelectLanguage={handleSelectLanguage}
            onBack={() => navigateToStep('welcome', 'backward')}
            onContinue={() => navigateToStep('privacy', 'forward')}
          />
        ) : null}

        {onboardingStep === 'privacy' ? (
          <PrivacyConsentScreen
            consentGiven={researchConsent}
            onConsentChange={handleConsentChange}
            onBack={() => navigateToStep('language', 'backward')}
            onContinue={() => navigateToStep('name', 'forward')}
          />
        ) : null}

        {onboardingStep === 'name' ? (
          <PreferredNameScreen
            initialName={preferredName}
            onSaveName={(cleanedName) => {
              setDirection('forward');
              handleSaveName(cleanedName);
            }}
            onSkip={() => {
              setDirection('forward');
              handleSkipName();
            }}
            onBack={() => navigateToStep('privacy', 'backward')}
          />
        ) : null}

        {onboardingStep === 'ready' ? (
          <ReadyScreen
            preferredName={preferredName}
            onBack={() => navigateToStep('name', 'backward')}
            onBegin={handleComplete}
          />
        ) : null}
      </QuestionTransition>
    </SurveyShell>
  );
}
