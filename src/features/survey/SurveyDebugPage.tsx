import { useState } from 'react';
import { SurveyHeader } from '@/components/layout';
import { Badge, Button, Divider, EditorialLabel, Surface } from '@/components/ui';
import { surveyDefinition } from '@/data/questions';
import { useSurveyStore } from '@/stores/surveyStore';
import { deriveSessionPhase } from '@/utils/persistence';
import {
  buildSubmissionPayload,
  calculateSurveyProgress,
  evaluateCondition,
  getDerivedAnswers,
  getEligibleSectionIds,
  getVisibleQuestions,
} from '@/utils/surveyEngine';

function maskContactValue(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) {
    const [user = '', domain = ''] = trimmed.split('@');
    const prefix = user.slice(0, 1);
    return `${prefix}***@${domain}`;
  }
  if (trimmed.length <= 4) return '****';
  return `${trimmed.slice(0, 2)}***${trimmed.slice(-2)}`;
}

export function SurveyDebugPage() {
  const [revealContact, setRevealContact] = useState(false);

  const surveyId = useSurveyStore((s) => s.surveyId);
  const surveyVersion = useSurveyStore((s) => s.surveyVersion);
  const responseId = useSurveyStore((s) => s.responseId);
  const language = useSurveyStore((s) => s.language);
  const preferredName = useSurveyStore((s) => s.preferredName);
  const consent = useSurveyStore((s) => s.consent);
  const followUpConsent = useSurveyStore((s) => s.followUpConsent);
  const followUpConsentedAt = useSurveyStore((s) => s.followUpConsentedAt);
  const onboardingStep = useSurveyStore((s) => s.onboardingStep);
  const onboardingComplete = useSurveyStore((s) => s.onboardingComplete);
  const surveyComplete = useSurveyStore((s) => s.surveyComplete);
  const currentSurveyStepId = useSurveyStore((s) => s.currentSurveyStepId);
  const currentSectionId = useSurveyStore((s) => s.currentSectionId);
  const currentQuestionId = useSurveyStore((s) => s.currentQuestionId);
  const surveyAnswers = useSurveyStore((s) => s.surveyAnswers);
  const skippedQuestionIds = useSurveyStore((s) => s.skippedQuestionIds);
  const invalidatedQuestionIds = useSurveyStore((s) => s.invalidatedQuestionIds);
  const startedAt = useSurveyStore((s) => s.startedAt);
  const lastUpdatedAt = useSurveyStore((s) => s.lastUpdatedAt);
  const completedAt = useSurveyStore((s) => s.completedAt);
  const persistenceStatus = useSurveyStore((s) => s.persistenceStatus);

  const resetOnboarding = useSurveyStore((s) => s.resetOnboarding);
  const seedScenario = useSurveyStore((s) => s.seedScenario);

  const visibleQuestions = getVisibleQuestions(surveyDefinition, surveyAnswers);
  const eligibleSections = getEligibleSectionIds(surveyDefinition, surveyAnswers);
  const derivedAnswers = getDerivedAnswers(surveyAnswers, surveyDefinition);
  const progress = calculateSurveyProgress(
    visibleQuestions,
    currentSurveyStepId,
    surveyAnswers,
    skippedQuestionIds,
    surveyComplete,
  );

  const sessionPhase = deriveSessionPhase({
    persistenceStatus,
    surveyComplete,
    onboardingComplete,
    onboardingStep,
    researchConsent: consent.researchConsent,
    preferredName,
    language,
  });

  const payloadPreview = buildSubmissionPayload({
    definition: surveyDefinition,
    responseId,
    surveyId,
    surveyVersion,
    language,
    researchConsent: consent.researchConsent,
    consentedAt: consent.consentedAt,
    startedAt,
    completedAt,
    answers: surveyAnswers,
    followUpConsent,
    followUpConsentedAt,
  });

  const maskedPayload = {
    researchResponse: payloadPreview.researchResponse,
    followUpContact: payloadPreview.followUpContact
      ? {
          ...payloadPreview.followUpContact,
          contact: revealContact
            ? payloadPreview.followUpContact.contact
            : maskContactValue(payloadPreview.followUpContact.contact),
          contactValue: revealContact
            ? payloadPreview.followUpContact.contactValue
            : maskContactValue(payloadPreview.followUpContact.contactValue),
        }
      : null,
  };

  const conditionalStatus = Object.values(surveyDefinition.questions)
    .filter((q) => Boolean(q.condition))
    .map((q) => ({
      id: q.id,
      active: evaluateCondition(q.condition, surveyAnswers),
    }));

  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <SurveyHeader brandName="my steward." sectionContext="Dev Inspector (/survey-debug)" />

      <main className="mx-auto flex max-w-[var(--content-wide)] flex-col gap-8 px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="brand">Dev Only — /survey-debug</Badge>
            <h1 className="mt-2 text-heading-2">Survey State & Persistence Inspector</h1>
            <p className="mt-1 text-caption text-[var(--color-text-muted)]">
              Response ID: <code>{responseId}</code> • Updated: {lastUpdatedAt}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => seedScenario('student')}>
              Seed student scenario
            </Button>
            <Button variant="outline" size="sm" onClick={() => seedScenario('freelancer')}>
              Seed freelancer scenario
            </Button>
            <Button variant="outline" size="sm" onClick={() => seedScenario('kiswahili')}>
              Seed Kiswahili scenario
            </Button>
            <Button variant="secondary" size="sm" onClick={resetOnboarding}>
              Reset survey state
            </Button>
          </div>
        </div>

        <Surface variant="flat" className="grid gap-4 p-6 sm:grid-cols-5">
          <div>
            <EditorialLabel>Phase</EditorialLabel>
            <p className="mt-1 text-body-small font-semibold">{sessionPhase}</p>
          </div>
          <div>
            <EditorialLabel>Persistence</EditorialLabel>
            <p className="mt-1 text-body-small font-semibold">{persistenceStatus}</p>
          </div>
          <div>
            <EditorialLabel>Language</EditorialLabel>
            <p className="mt-1 text-body-small font-semibold uppercase">{language}</p>
          </div>
          <div>
            <EditorialLabel>Progress</EditorialLabel>
            <p className="mt-1 text-body-small font-semibold">{progress}%</p>
          </div>
          <div>
            <EditorialLabel>Active Step</EditorialLabel>
            <p className="mt-1 truncate text-caption font-semibold">
              {currentQuestionId ?? currentSurveyStepId ?? onboardingStep}
            </p>
          </div>
        </Surface>

        <Surface variant="flat" className="grid gap-6 p-6 sm:grid-cols-2">
          <div>
            <EditorialLabel>
              Eligible Sections ({eligibleSections.length}) • Current: {currentSectionId ?? 'none'}
            </EditorialLabel>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {eligibleSections.map((secId) => (
                <Badge key={secId} variant="neutral">
                  {secId}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <EditorialLabel>
              Invalidated Answers ({invalidatedQuestionIds.length}) • Skipped (
              {skippedQuestionIds.length})
            </EditorialLabel>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {invalidatedQuestionIds.length === 0 ? (
                <span className="text-caption text-[var(--color-text-muted)]">None</span>
              ) : (
                invalidatedQuestionIds.map((qId) => (
                  <Badge key={qId} variant="error">
                    {qId}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </Surface>

        <Surface variant="flat" className="p-6">
          <EditorialLabel>
            Visible Questions ({visibleQuestions.length}) & Answered (
            {Object.keys(surveyAnswers).length})
          </EditorialLabel>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {visibleQuestions.map((q) => (
              <Badge key={q.id} variant={surveyAnswers[q.id] ? 'accent' : 'neutral'}>
                {q.id}
              </Badge>
            ))}
          </div>
        </Surface>

        <Surface variant="flat" className="p-6">
          <EditorialLabel>Conditional Rules Status</EditorialLabel>
          <div className="mt-3 flex flex-wrap gap-2">
            {conditionalStatus.map((item) => (
              <Badge key={item.id} variant={item.active ? 'success' : 'neutral'}>
                {item.id}: {item.active ? 'visible' : 'hidden'}
              </Badge>
            ))}
          </div>
        </Surface>

        <Surface variant="flat" className="p-6">
          <EditorialLabel>Derived Answers (Computed, Not Duplicated)</EditorialLabel>
          <pre className="mt-3 overflow-x-auto text-caption text-[var(--color-text-secondary)]">
            {JSON.stringify(derivedAnswers, null, 2)}
          </pre>
        </Surface>

        <Divider />

        <Surface variant="flat" className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <EditorialLabel>Separated Research & Contact Payloads</EditorialLabel>
              <p className="mt-1 text-caption text-[var(--color-text-muted)]">
                Contact values are masked by default. Nothing is transmitted in Phase 06.
              </p>
            </div>
            {payloadPreview.followUpContact ? (
              <Button variant="ghost" size="sm" onClick={() => setRevealContact((prev) => !prev)}>
                {revealContact ? 'Mask contact' : 'Reveal contact'}
              </Button>
            ) : null}
          </div>
          <pre className="mt-3 overflow-x-auto text-caption text-[var(--color-text-secondary)]">
            {JSON.stringify(maskedPayload, null, 2)}
          </pre>
        </Surface>
      </main>
    </div>
  );
}

export default SurveyDebugPage;
