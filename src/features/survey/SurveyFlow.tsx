import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  ContentFrame,
  SectionTransitionLayout,
  SurveyHeader,
  SurveyNavigation,
  SurveyProgress,
  SurveyShell,
} from '@/components/layout';
import { QuestionTransition } from '@/components/motion/QuestionTransition';
import { QuestionRenderer } from '@/components/survey';
import { Button } from '@/components/ui';
import type { NavigationDirection } from '@/config/motion';
import { surveyDefinition } from '@/data/questions';
import { SurveyCompletion } from '@/features/completion/SurveyCompletion';
import { validateQuestionAnswer } from '@/schemas/answer.schema';
import { resolveConfiguredApiBaseUrl } from '@/services/api';
import { useSurveyStore } from '@/stores/surveyStore';
import type { QuestionAnswer } from '@/types/answer';
import type { QuestionLayoutHint } from '@/types/question';
import { getPersonalizedCopy } from '@/utils/personalization';
import { calculateSurveyProgress, getSurveySteps, getVisibleQuestions } from '@/utils/surveyEngine';

function resolveContentWidth(hint?: QuestionLayoutHint) {
  switch (hint) {
    case 'written':
      return 'narrow' as const;
    case 'modular':
      return 'wide' as const;
    default:
      return 'default' as const;
  }
}

export function SurveyFlow() {
  const { t } = useTranslation('common');
  const [validationError, setValidationError] = useState<string | undefined>(undefined);
  const [direction, setDirection] = useState<NavigationDirection>('forward');
  const navLockRef = useRef(false);
  const prevStepIdRef = useRef<string | null>(null);

  const preferredName = useSurveyStore((state) => state.preferredName);
  const surveyAnswers = useSurveyStore((state) => state.surveyAnswers);
  const skippedQuestionIds = useSurveyStore((state) => state.skippedQuestionIds);
  const currentSurveyStepId = useSurveyStore((state) => state.currentSurveyStepId);
  const surveyComplete = useSurveyStore((state) => state.surveyComplete);
  const isReviewingCompleted = useSurveyStore((state) => state.isReviewingCompleted);
  const persistenceStatus = useSurveyStore((state) => state.persistenceStatus);

  const setSurveyAnswer = useSurveyStore((state) => state.setSurveyAnswer);
  const commitSurveyAnswer = useSurveyStore((state) => state.commitSurveyAnswer);
  const markQuestionSkipped = useSurveyStore((state) => state.markQuestionSkipped);
  const setCurrentSurveyStepId = useSurveyStore((state) => state.setCurrentSurveyStepId);
  const pushSurveyHistory = useSurveyStore((state) => state.pushSurveyHistory);
  const popSurveyHistory = useSurveyStore((state) => state.popSurveyHistory);
  const setFollowUpConsent = useSurveyStore((state) => state.setFollowUpConsent);
  const completeSurvey = useSurveyStore((state) => state.completeSurvey);
  const submitCompletedSurvey = useSurveyStore((state) => state.submitCompletedSurvey);
  const setOnboardingStep = useSurveyStore((state) => state.setOnboardingStep);

  const steps = getSurveySteps(surveyDefinition, surveyAnswers);
  const visibleQuestions = getVisibleQuestions(surveyDefinition, surveyAnswers);

  const activeStep = steps.find((s) => s.id === currentSurveyStepId) ?? steps[0];

  useEffect(() => {
    if (activeStep && activeStep.id !== currentSurveyStepId) {
      setCurrentSurveyStepId(activeStep.id);
    }
  }, [activeStep, currentSurveyStepId, setCurrentSurveyStepId]);

  useEffect(() => {
    const id = activeStep?.id ?? null;
    if (prevStepIdRef.current !== null && id !== null && prevStepIdRef.current !== id) {
      requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>('main h1');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
    }
    prevStepIdRef.current = id;
  }, [activeStep?.id]);

  const withNavGuard = (fn: () => void) => {
    if (navLockRef.current) return;
    navLockRef.current = true;
    try {
      fn();
    } finally {
      setTimeout(() => {
        navLockRef.current = false;
      }, 80);
    }
  };

  if (surveyComplete && !isReviewingCompleted) {
    return <SurveyCompletion />;
  }

  if (!activeStep) {
    return null;
  }

  const activeIndex = steps.findIndex((s) => s.id === activeStep.id);
  const isLastStep = activeIndex === steps.length - 1;
  const globalProgress = calculateSurveyProgress(
    visibleQuestions,
    activeStep.id,
    surveyAnswers,
    skippedQuestionIds,
    surveyComplete && !isReviewingCompleted,
  );

  const goNext = () =>
    withNavGuard(() => {
      setValidationError(undefined);
      setDirection('forward');
      if (isLastStep) {
        const completed = completeSurvey();
        if (completed && resolveConfiguredApiBaseUrl()) {
          void submitCompletedSurvey();
        }
        return;
      }
      const nextStep = steps[activeIndex + 1];
      if (nextStep) {
        pushSurveyHistory(activeStep.id);
        setCurrentSurveyStepId(nextStep.id);
      }
    });

  const goBack = () =>
    withNavGuard(() => {
      setValidationError(undefined);
      setDirection('backward');
      const prevStepId = popSurveyHistory();
      if (prevStepId) {
        setCurrentSurveyStepId(prevStepId);
        return;
      }
      if (activeIndex > 0) {
        const prev = steps[activeIndex - 1];
        if (prev) {
          setCurrentSurveyStepId(prev.id);
          return;
        }
      }
      // Return to final onboarding step if backing out of first survey step
      useSurveyStore.setState({ onboardingComplete: false });
      setOnboardingStep('ready');
    });

  const handleQuestionAnswerChange = (questionId: string, answer: QuestionAnswer) => {
    setValidationError(undefined);
    setSurveyAnswer(questionId, answer);

    if (questionId === 'followup_contact_consent' && answer.type === 'consent') {
      setFollowUpConsent(answer.value, answer.consentedAt);
    }
  };

  const handleContinueQuestion = () => {
    if (activeStep.kind !== 'question') {
      goNext();
      return;
    }

    const { question } = activeStep;
    commitSurveyAnswer(question.id);
    const currentAnswer = useSurveyStore.getState().surveyAnswers[question.id];
    const result = validateQuestionAnswer(question, currentAnswer, t);

    if (!result.valid) {
      setValidationError(result.errorMessage);
      return;
    }

    goNext();
  };

  const handleSkipQuestion = () => {
    if (activeStep.kind === 'question' && !activeStep.question.required) {
      markQuestionSkipped(activeStep.question.id);
    }
    goNext();
  };

  const totalSections = surveyDefinition.sections.length;
  const sectionTitle = t(activeStep.section.titleKey);
  const savedStatusText =
    persistenceStatus === 'saved' && Object.keys(surveyAnswers).length > 0
      ? t('session.autosave')
      : undefined;

  const frequencyQuestions = visibleQuestions.filter((q) => q.type === 'frequency');
  const frequencyItemIndex =
    activeStep.kind === 'question' && activeStep.question.type === 'frequency'
      ? frequencyQuestions.findIndex((q) => q.id === activeStep.question.id)
      : undefined;

  return (
    <SurveyShell
      header={<SurveyHeader sectionContext={sectionTitle} savedStatusText={savedStatusText} />}
      progress={
        <SurveyProgress
          globalProgress={globalProgress}
          currentSectionNumber={activeStep.section.order}
          totalSections={totalSections}
          sectionTitle={sectionTitle}
        />
      }
    >
      <QuestionTransition transitionKey={activeStep.id} direction={direction}>
        {activeStep.kind === 'transition' ? (
          <SectionTransitionLayout
            sectionNumber={
              activeStep.section.transitionNumberKey
                ? t(activeStep.section.transitionNumberKey)
                : undefined
            }
            statement={
              activeStep.section.transitionSupportsPersonalization &&
              activeStep.section.transitionStatementKey
                ? getPersonalizedCopy({
                    preferredName,
                    named: t(activeStep.section.transitionStatementKey, { name: '{{name}}' }),
                    fallback: t(`${activeStep.section.transitionStatementKey}Fallback`, {
                      defaultValue: t(activeStep.section.transitionStatementKey),
                    }),
                  })
                : activeStep.section.transitionStatementKey
                  ? t(activeStep.section.transitionStatementKey)
                  : ''
            }
            supportingLine={
              activeStep.section.transitionSupportingKey
                ? t(activeStep.section.transitionSupportingKey)
                : undefined
            }
            navigation={
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={goNext}
                  trailingIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                  className="w-full sm:w-auto"
                >
                  {t('onboarding.nav.continue')}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  onClick={goBack}
                  leadingIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                  className="w-full sm:w-auto"
                >
                  {t('onboarding.nav.back')}
                </Button>
              </div>
            }
          />
        ) : (
          <ContentFrame width={resolveContentWidth(activeStep.question.layoutHint)}>
            <QuestionRenderer
              question={activeStep.question}
              value={surveyAnswers[activeStep.question.id]}
              eyebrow={sectionTitle}
              preferredName={preferredName}
              error={validationError}
              sourceOptions={
                activeStep.question.type === 'dynamic-choice'
                  ? (() => {
                      const src = surveyDefinition.questions[activeStep.question.sourceQuestionId];
                      return src && 'options' in src ? src.options : [];
                    })()
                  : undefined
              }
              selectedSourceIds={
                activeStep.question.type === 'dynamic-choice'
                  ? (() => {
                      const srcAns = surveyAnswers[activeStep.question.sourceQuestionId];
                      return srcAns?.type === 'multiple-choice' ? srcAns.value : [];
                    })()
                  : undefined
              }
              frequencyItemIndex={
                typeof frequencyItemIndex === 'number' && frequencyItemIndex >= 0
                  ? frequencyItemIndex
                  : undefined
              }
              frequencyTotalItems={
                typeof frequencyItemIndex === 'number' && frequencyItemIndex >= 0
                  ? frequencyQuestions.length
                  : undefined
              }
              onChange={(ans) => handleQuestionAnswerChange(activeStep.question.id, ans)}
            />

            <SurveyNavigation
              onBack={goBack}
              onContinue={isLastStep ? undefined : handleContinueQuestion}
              onFinish={isLastStep ? handleContinueQuestion : undefined}
              onSkip={activeStep.question.required ? undefined : handleSkipQuestion}
              backLabel={t('onboarding.nav.back')}
              continueLabel={t('onboarding.nav.continue')}
              skipLabel={t('onboarding.nav.skip')}
              finishLabel={t('survey.nav.finish')}
            />
          </ContentFrame>
        )}
      </QuestionTransition>
    </SurveyShell>
  );
}
