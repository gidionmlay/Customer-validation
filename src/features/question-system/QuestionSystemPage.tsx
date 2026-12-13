import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SurveyHeader } from '@/components/layout';
import { QuestionRenderer } from '@/components/survey';
import { Badge, Button, Divider, EditorialLabel, Surface, TextInput } from '@/components/ui';
import { validateQuestionAnswer } from '@/schemas/answer.schema';
import type { QuestionAnswer } from '@/types/answer';
import {
  DEMO_FOLLOWUP_CONSENT_QUESTION,
  DEMO_FREQUENCY_QUESTION,
  DEMO_GOALS_QUESTION,
  DEMO_INCOME_RANGE_QUESTION,
  DEMO_INCOME_SOURCE_QUESTION,
  DEMO_LOCATION_QUESTION,
  DEMO_PREDICTABILITY_QUESTION,
  DEMO_PRIORITY_QUESTION,
  DEMO_RATING_QUESTION,
  DEMO_REFLECTION_QUESTION,
} from './demoQuestions';

export function QuestionSystemPage() {
  const { t } = useTranslation('common');
  const [demoName, setDemoName] = useState('Amina');
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>({
    demo_goals: {
      questionId: 'demo_goals',
      type: 'multiple-choice',
      value: ['saving_consistently', 'understanding_spending'],
    },
  });
  const [validationError, setValidationError] = useState<string | undefined>(undefined);

  const setAnswer = (questionId: string, answer: QuestionAnswer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const goalsAnswer = answers.demo_goals;
  const selectedGoalIds = goalsAnswer?.type === 'multiple-choice' ? goalsAnswer.value : [];

  const handleValidateDemo = () => {
    const result = validateQuestionAnswer(
      DEMO_INCOME_SOURCE_QUESTION,
      answers.demo_income_source,
      t,
    );
    setValidationError(result.valid ? undefined : result.errorMessage);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <SurveyHeader brandName="my steward." sectionContext="Phase 04 — Question System" />

      <main className="mx-auto flex max-w-[var(--content-wide)] flex-col gap-12 px-4 py-10 sm:px-8 lg:py-14">
        {/* Section 01 — Overview */}
        <section id="qs-overview">
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge variant="brand">Phase 04 — Dev Showcase</Badge>
            <Badge variant="accent">Configuration-Driven</Badge>
          </div>
          <h1 className="text-heading-1">Survey Question Component Library</h1>
          <p className="mt-3 text-body-large text-[var(--color-text-secondary)]">
            Reusable, type-safe, accessible question primitives driven by configuration and Zod
            validation. Supports English, Kiswahili, unlimited multiple choice, exclusive options,
            and dynamic prioritization.
          </p>
        </section>

        <Divider />

        {/* Section 02 — Single Choice */}
        <section id="qs-single">
          <EditorialLabel className="mb-2">Section 02 — Single Choice</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_PREDICTABILITY_QUESTION}
              value={answers.demo_predictability}
              onChange={(ans) => setAnswer('demo_predictability', ans)}
            />
          </Surface>
        </section>

        {/* Sections 03, 04, 05 — Multiple Choice, Exclusive Options & Other Input */}
        <section id="qs-multiple">
          <EditorialLabel className="mb-2">
            Sections 03–05 — Unlimited Multiple Choice, Exclusive & Other Input
          </EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_INCOME_SOURCE_QUESTION}
              value={answers.demo_income_source}
              error={validationError}
              onChange={(ans) => {
                setAnswer('demo_income_source', ans);
                setValidationError(undefined);
              }}
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button size="sm" variant="outline" onClick={handleValidateDemo}>
                Test Validation (Section 13)
              </Button>
              <span className="text-caption text-[var(--color-text-muted)]">
                Stored IDs:{' '}
                {answers.demo_income_source?.type === 'multiple-choice'
                  ? JSON.stringify(answers.demo_income_source.value)
                  : '[]'}
              </span>
            </div>
          </Surface>
        </section>

        {/* Section 06 — Short Text */}
        <section id="qs-short-text">
          <EditorialLabel className="mb-2">Section 06 — Short Text</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_LOCATION_QUESTION}
              value={answers.demo_location}
              onChange={(ans) => setAnswer('demo_location', ans)}
            />
          </Surface>
        </section>

        {/* Section 07 — Written Response */}
        <section id="qs-long-text">
          <EditorialLabel className="mb-2">Section 07 — Written Response</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_REFLECTION_QUESTION}
              value={answers.demo_reflection}
              onChange={(ans) => setAnswer('demo_reflection', ans)}
              onSkip={() =>
                setAnswer('demo_reflection', {
                  questionId: 'demo_reflection',
                  type: 'long-text',
                  value: '',
                })
              }
            />
          </Surface>
        </section>

        {/* Section 08 — Frequency */}
        <section id="qs-frequency">
          <EditorialLabel className="mb-2">Section 08 — Frequency Assessment</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_FREQUENCY_QUESTION}
              value={answers.demo_frequency}
              onChange={(ans) => setAnswer('demo_frequency', ans)}
            />
          </Surface>
        </section>

        {/* Section 09 — Rating */}
        <section id="qs-rating">
          <EditorialLabel className="mb-2">Section 09 — Rating Scale (1–5)</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_RATING_QUESTION}
              value={answers.demo_rating}
              onChange={(ans) => setAnswer('demo_rating', ans)}
            />
          </Surface>
        </section>

        {/* Section 10 — Income Range */}
        <section id="qs-income">
          <EditorialLabel className="mb-2">Section 10 — Sensitive Income Range</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_INCOME_RANGE_QUESTION}
              value={answers.demo_income_range}
              onChange={(ans) => setAnswer('demo_income_range', ans)}
            />
          </Surface>
        </section>

        {/* Section 11 — Dynamic Options + Personalization */}
        <section id="qs-dynamic" className="flex flex-col gap-6">
          <div>
            <EditorialLabel className="mb-2">
              Section 11 — Dynamic Options & Personalization
            </EditorialLabel>
            <div className="max-w-xs">
              <TextInput
                label="Preview preferred name"
                value={demoName}
                onChange={(e) => setDemoName(e.target.value)}
                placeholder="Leave blank for fallback"
              />
            </div>
          </div>

          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_GOALS_QUESTION}
              value={answers.demo_goals}
              onChange={(ans) => setAnswer('demo_goals', ans)}
            />
          </Surface>

          <Surface variant="brand" className="bg-[var(--color-surface-brand)]/25 p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_PRIORITY_QUESTION}
              value={answers.demo_priority}
              preferredName={demoName}
              sourceOptions={DEMO_GOALS_QUESTION.options}
              selectedSourceIds={selectedGoalIds}
              onChange={(ans) => setAnswer('demo_priority', ans)}
            />
          </Surface>
        </section>

        {/* Section 12 — Consent */}
        <section id="qs-consent">
          <EditorialLabel className="mb-2">Section 12 — Follow-Up Consent</EditorialLabel>
          <Surface variant="flat" className="p-6 sm:p-8">
            <QuestionRenderer
              headingLevel="h2"
              question={DEMO_FOLLOWUP_CONSENT_QUESTION}
              value={answers.demo_followup_consent}
              onChange={(ans) => setAnswer('demo_followup_consent', ans)}
            />
          </Surface>
        </section>

        {/* Sections 14 & 15 — i18n & Accessibility */}
        <section id="qs-a11y">
          <EditorialLabel className="mb-2">
            Sections 14–15 — English / Kiswahili & Accessibility
          </EditorialLabel>
          <Surface variant="flat" className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
              <p className="text-body-small font-semibold">Language-Independent IDs</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                Switch between <code>en</code> and <code>sw</code> in the header—all canonical
                answers remain stable option IDs (e.g. <code>saving_consistently</code>).
              </p>
            </div>
            <div>
              <p className="text-body-small font-semibold">Keyboard & Screen-Reader Semantics</p>
              <p className="mt-1 text-body-small text-[var(--color-text-secondary)]">
                <code>SingleChoiceQuestion</code> and <code>RatingQuestion</code> support Arrow-key
                navigation inside <code>role=&quot;radiogroup&quot;</code>;{' '}
                <code>MultipleChoiceQuestion</code> uses <code>role=&quot;checkbox&quot;</code> with
                no maximum selection cap.
              </p>
            </div>
          </Surface>
        </section>
      </main>
    </div>
  );
}

export default QuestionSystemPage;
