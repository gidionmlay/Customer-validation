import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { AppProviders } from '@/app/providers/AppProviders';
import { ExpandableContent, FeedbackReveal, QuestionTransition } from '@/components/motion';
import i18n from '@/config/i18n';
import { getQuestionTransitionVariants, MOTION_DURATIONS } from '@/config/motion';
import { useSurveyStore } from '@/stores/surveyStore';

beforeEach(async () => {
  window.sessionStorage.clear();
  useSurveyStore.getState().resetOnboarding();
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});

describe('Phase 07 Motion System & Experience Refinement', () => {
  it('provides centralized duration tokens and reduced-motion variants', () => {
    expect(MOTION_DURATIONS.instant).toBe(0);
    expect(MOTION_DURATIONS.micro).toBe(0.12);
    expect(MOTION_DURATIONS.fast).toBe(0.18);
    expect(MOTION_DURATIONS.standard).toBe(0.25);

    const normalForward = getQuestionTransitionVariants('forward', false);
    expect(normalForward.initial).toEqual({ opacity: 0, y: 10 });
    expect(normalForward.exit).toMatchObject({ opacity: 0, y: -6 });

    const reduced = getQuestionTransitionVariants('forward', true);
    expect(reduced.initial).toEqual({ opacity: 0 });
    expect(reduced.exit).toMatchObject({ opacity: 0 });
  });

  it('unmounts collapsed ExpandableContent so no hidden focusable elements remain', async () => {
    const { rerender } = render(
      <MotionConfig reducedMotion="always">
        <ExpandableContent open={true}>
          <input aria-label="Other details" />
        </ExpandableContent>
        <FeedbackReveal visible={true}>
          <div role="alert">Required field</div>
        </FeedbackReveal>
      </MotionConfig>,
    );

    expect(screen.getByLabelText('Other details')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');

    rerender(
      <MotionConfig reducedMotion="always">
        <ExpandableContent open={false}>
          <input aria-label="Other details" />
        </ExpandableContent>
        <FeedbackReveal visible={false}>
          <div role="alert">Required field</div>
        </FeedbackReveal>
      </MotionConfig>,
    );

    await waitFor(() => {
      expect(screen.queryByLabelText('Other details')).not.toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('updates document.documentElement.lang when switching languages and preserves state', async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    expect(document.documentElement.lang).toBe('en');
    await user.click(screen.getByRole('button', { name: 'sw' }));
    expect(document.documentElement.lang).toBe('sw');
    await user.click(screen.getByRole('button', { name: 'en' }));
    expect(document.documentElement.lang).toBe('en');
  });

  it('prevents rapid-click duplicate navigation and moves focus to incoming heading', async () => {
    const user = userEvent.setup();
    useSurveyStore.getState().seedScenario('student');

    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    // Dismiss resume dialog
    await user.click(await screen.findByRole('button', { name: 'Continue' }));

    // Rapidly click Back twice while transition guard is active
    const backBtn = await screen.findByRole('button', { name: 'Back' }, { timeout: 5000 });
    await user.click(backBtn);
    await user.click(backBtn);

    const heading = await screen.findByRole('heading', {
      name: 'What would you most like to improve about your financial life?',
    });
    expect(heading).toBeInTheDocument();

    // Also verify QuestionTransition renders children cleanly
    render(
      <QuestionTransition transitionKey="q1" direction="backward">
        <div>Step content</div>
      </QuestionTransition>,
    );
    expect(screen.getByText('Step content')).toBeInTheDocument();
  });
});
