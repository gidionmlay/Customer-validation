import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  BalanceGraphic,
  ConnectionGraphic,
  GrowthGraphic,
  JourneyGraphic,
} from '@/assets/graphics';
import { SurveyHeader } from '@/components/layout';
import {
  ExpandableContent,
  FeedbackReveal,
  QuestionTransition,
  SectionReveal,
} from '@/components/motion';
import { QuestionRenderer } from '@/components/survey';
import {
  Alert,
  Badge,
  Button,
  Divider,
  EditorialLabel,
  LinearProgress,
  SelectionCard,
  Surface,
} from '@/components/ui';
import type { NavigationDirection } from '@/config/motion';
import {
  DEMO_INCOME_SOURCE_QUESTION,
  DEMO_PREDICTABILITY_QUESTION,
} from '@/features/question-system/demoQuestions';
import type { QuestionAnswer } from '@/types/answer';

export function ExperienceReviewPage() {
  const [reducedMode, setReducedMode] = useState<'user' | 'always'>('user');
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<NavigationDirection>('forward');
  const [expandOpen, setExpandOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [progress, setProgress] = useState(40);
  const [cardSelected, setCardSelected] = useState(false);
  const [demoAnswer, setDemoAnswer] = useState<QuestionAnswer | undefined>(undefined);
  const [graphicKey, setGraphicKey] = useState(0);

  const goStep = (dir: NavigationDirection) => {
    setDirection(dir);
    setStep((s) => (dir === 'forward' ? s + 1 : Math.max(0, s - 1)));
  };

  return (
    <MotionConfig reducedMotion={reducedMode}>
      <div className="min-h-screen bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
        <SurveyHeader
          brandName="my steward."
          sectionContext="Phase 07 — Experience Review (/experience-review)"
        />

        <main className="mx-auto flex max-w-[var(--content-wide)] flex-col gap-10 px-4 py-10 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="brand">Dev Only — /experience-review</Badge>
              <h1 className="mt-2 text-heading-2">Motion & Interaction Review</h1>
            </div>
            <Button
              variant={reducedMode === 'always' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setReducedMode((m) => (m === 'user' ? 'always' : 'user'))}
            >
              Reduced Motion: {reducedMode === 'always' ? 'Forced ON' : 'System (user)'}
            </Button>
          </div>

          <Surface variant="flat" className="flex flex-col gap-4 p-6">
            <EditorialLabel>1. Directional QuestionTransition ({direction})</EditorialLabel>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => goStep('backward')}>
                Back
              </Button>
              <Button size="sm" variant="primary" onClick={() => goStep('forward')}>
                Continue
              </Button>
            </div>
            <QuestionTransition transitionKey={step} direction={direction}>
              <QuestionRenderer
                headingLevel="h2"
                question={
                  step % 2 === 0 ? DEMO_PREDICTABILITY_QUESTION : DEMO_INCOME_SOURCE_QUESTION
                }
                value={demoAnswer}
                onChange={setDemoAnswer}
              />
            </QuestionTransition>
          </Surface>

          <Surface variant="flat" className="grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <EditorialLabel>2. Button & SelectionCard Micro-Interactions</EditorialLabel>
              <div className="mt-3 flex flex-col gap-3">
                <SelectionCard
                  mode="single"
                  title="Calm selection feedback"
                  description="120–180ms border & surface transition"
                  selected={cardSelected}
                  onSelect={() => setCardSelected((v) => !v)}
                />
                <div className="flex gap-2">
                  <Button size="sm" variant="primary">
                    Press me (0.98)
                  </Button>
                  <Button size="sm" variant="secondary">
                    Secondary
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <EditorialLabel>3. ExpandableContent & FeedbackReveal</EditorialLabel>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setExpandOpen((v) => !v)}>
                  Toggle Disclosure
                </Button>
                <Button size="sm" variant="outline" onClick={() => setFeedbackOpen((v) => !v)}>
                  Toggle Validation
                </Button>
              </div>
              <ExpandableContent open={expandOpen} className="mt-3">
                <Alert variant="info">
                  Smooth opacity + height expansion; unmounts when closed.
                </Alert>
              </ExpandableContent>
              <FeedbackReveal visible={feedbackOpen} className="mt-3">
                <Alert variant="error">Please choose an option before continuing.</Alert>
              </FeedbackReveal>
            </div>
          </Surface>

          <Surface variant="flat" className="flex flex-col gap-4 p-6">
            <EditorialLabel>4. Animated Progress (250ms)</EditorialLabel>
            <LinearProgress value={progress} label="Survey progress" showPercentage />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setProgress((p) => Math.max(0, p - 20))}
              >
                -20%
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setProgress((p) => Math.min(100, p + 20))}
              >
                +20%
              </Button>
            </div>
          </Surface>

          <Divider />

          <Surface variant="flat" className="flex flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
              <EditorialLabel>5. One-Time Graphic & Section Reveals</EditorialLabel>
              <Button size="sm" variant="outline" onClick={() => setGraphicKey((k) => k + 1)}>
                Replay Reveal
              </Button>
            </div>
            <SectionReveal key={graphicKey} className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <JourneyGraphic />
              <BalanceGraphic />
              <GrowthGraphic />
              <ConnectionGraphic />
            </SectionReveal>
          </Surface>
        </main>
      </div>
    </MotionConfig>
  );
}

export default ExperienceReviewPage;
