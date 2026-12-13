import { useState } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { MultipleChoiceQuestion } from '@/components/survey';
import { Checkbox, SelectionCard } from '@/components/ui';
import { surveyDefinition } from '@/data/questions';
import { useSurveyStore } from '@/stores/surveyStore';
import { buildResearchPayload, getVisibleQuestions } from '@/utils/surveyEngine';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  window.sessionStorage.clear();
  useSurveyStore.getState().resetOnboarding();
});

describe('Global Refinement — Unlimited Multi-Selection & Animated Checkboxes', () => {
  it('supports 1, 3, 4, and 8 selections plus exclusive option clearing (Tests A–F)', async () => {
    const user = userEvent.setup();
    const incomeQ = surveyDefinition.questions.profile_income_sources;
    if (!incomeQ || incomeQ.type !== 'multiple-choice') {
      throw new Error('Expected profile_income_sources multiple-choice question');
    }
    const incomeOptions = incomeQ.options;

    let latestValue: string[] = [];

    function Harness() {
      const [val, setVal] = useState<string[]>([]);
      return (
        <AppProviders>
          <MultipleChoiceQuestion
            ariaLabel="Income sources"
            options={incomeOptions}
            value={val}
            onChange={(next) => {
              latestValue = next;
              setVal(next);
            }}
          />
        </AppProviders>
      );
    }

    render(<Harness />);

    const normalLabels = [
      'Salary',
      'Student loan or allowance',
      'Family or guardian support',
      'My business',
      'Freelance or contract work',
      'Casual or temporary jobs',
      'Investments',
      'Somewhere else',
    ];

    // Test A: 1 selection
    await user.click(screen.getByRole('checkbox', { name: normalLabels[0] }));
    expect(latestValue).toHaveLength(1);

    // Test B: 3 selections
    await user.click(screen.getByRole('checkbox', { name: normalLabels[1] }));
    await user.click(screen.getByRole('checkbox', { name: normalLabels[2] }));
    expect(latestValue).toHaveLength(3);

    // Test C: 4 selections
    await user.click(screen.getByRole('checkbox', { name: normalLabels[3] }));
    expect(latestValue).toHaveLength(4);

    // Test D: 8 selections (all non-exclusive options)
    for (const label of normalLabels.slice(4)) {
      await user.click(screen.getByRole('checkbox', { name: label }));
    }
    expect(latestValue).toHaveLength(8);

    // Test E: selecting exclusive option clears all prior normal selections
    await user.click(
      screen.getByRole('checkbox', { name: "I don't currently have a source of income" }),
    );
    expect(latestValue).toEqual(['no_income']);

    // Test F: selecting a normal option after exclusive clears the exclusive option
    await user.click(screen.getByRole('checkbox', { name: 'Salary' }));
    expect(latestValue).toEqual(['salary']);
  });

  it('animates tick on selection/deselection, prevents double-toggle, and supports Spacebar', async () => {
    const user = userEvent.setup();
    let toggleCount = 0;

    function CardHarness() {
      const [selected, setSelected] = useState(false);
      return (
        <AppProviders>
          <SelectionCard
            mode="multiple"
            title="Save more consistently"
            description="Build a steady habit"
            selected={selected}
            onSelect={() => {
              toggleCount += 1;
              setSelected((prev) => !prev);
            }}
          />
          <Checkbox
            label="I'm happy to take part"
            checked={selected}
            onChange={() => setSelected((prev) => !prev)}
          />
        </AppProviders>
      );
    }

    render(<CardHarness />);

    const cardCheckbox = screen.getByRole('checkbox', { name: /Save more consistently/i });
    expect(cardCheckbox).not.toBeChecked();
    expect(screen.queryAllByTestId('animated-checkbox-tick')).toHaveLength(0);

    // Clicking card toggles exactly once (no double-toggle) and shows SVG tick
    await user.click(cardCheckbox);
    expect(toggleCount).toBe(1);
    expect(cardCheckbox).toBeChecked();
    expect(screen.getAllByTestId('animated-checkbox-tick').length).toBeGreaterThanOrEqual(1);

    // Keyboard Spacebar toggles deselection cleanly and removes tick
    cardCheckbox.focus();
    await user.keyboard(' ');
    expect(toggleCount).toBe(2);
    expect(cardCheckbox).not.toBeChecked();
    await waitFor(() => {
      expect(screen.queryAllByTestId('animated-checkbox-tick')).toHaveLength(0);
    });
  });

  it('preserves 7 selections across persistence, language switch, dynamic priority, and payload', () => {
    const store = useSurveyStore.getState();
    store.seedScenario('student');

    const sevenImprovements = [
      'understand_spending',
      'control_spending',
      'save_consistently',
      'prepare_unexpected',
      'manage_irregular_income',
      'reduce_debt',
      'less_stress',
    ];

    useSurveyStore.getState().setSurveyAnswer('needs_desired_improvements', {
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: sevenImprovements,
    });
    useSurveyStore.getState().setSurveyAnswer('needs_primary_priority', {
      questionId: 'needs_primary_priority',
      type: 'dynamic-choice',
      value: 'reduce_debt',
    });

    // Switch language en -> sw: all 7 IDs remain intact
    useSurveyStore.getState().setLanguage('sw');
    expect(useSurveyStore.getState().surveyAnswers.needs_desired_improvements).toEqual({
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: sevenImprovements,
    });

    // Simulate reload hydration from sessionStorage
    useSurveyStore.setState({ surveyAnswers: {}, hasHydrated: false });
    useSurveyStore.getState().hydrateSession();
    expect(useSurveyStore.getState().surveyAnswers.needs_desired_improvements).toEqual({
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: sevenImprovements,
    });

    // Verify all 7 reach the canonical research payload
    const state = useSurveyStore.getState();
    const payload = buildResearchPayload({
      definition: surveyDefinition,
      responseId: state.responseId,
      surveyId: state.surveyId,
      surveyVersion: state.surveyVersion,
      language: state.language,
      researchConsent: state.consent.researchConsent,
      consentedAt: state.consent.consentedAt,
      startedAt: state.startedAt,
      completedAt: new Date().toISOString(),
      answers: state.surveyAnswers,
      followUpConsent: state.followUpConsent,
    });
    expect(payload.answers.needs_desired_improvements).toEqual(sevenImprovements);
    expect(payload.answers.needs_primary_priority).toBe('reduce_debt');

    // Remove 3 options including previously selected priority ('reduce_debt'):
    // priority must clear while remaining 4 stay intact
    const fourRemaining = sevenImprovements.slice(0, 4);
    useSurveyStore.getState().setSurveyAnswer('needs_desired_improvements', {
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: fourRemaining,
    });
    expect(useSurveyStore.getState().surveyAnswers.needs_desired_improvements).toEqual({
      questionId: 'needs_desired_improvements',
      type: 'multiple-choice',
      value: fourRemaining,
    });
    expect(useSurveyStore.getState().surveyAnswers.needs_primary_priority).toBeUndefined();
    expect(
      getVisibleQuestions(surveyDefinition, useSurveyStore.getState().surveyAnswers).some(
        (q) => q.id === 'needs_primary_priority',
      ),
    ).toBe(true);
  });
});
