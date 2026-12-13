import { useState } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import {
  DynamicOptionsQuestion,
  FrequencyQuestion,
  QuestionRenderer,
  RatingQuestion,
  SingleChoiceQuestion,
} from '@/components/survey';
import i18n from '@/config/i18n';
import {
  DEMO_FREQUENCY_QUESTION,
  DEMO_GOALS_QUESTION,
  DEMO_INCOME_SOURCE_QUESTION,
  DEMO_PRIORITY_QUESTION,
} from '@/features/question-system/demoQuestions';
import { validateQuestionAnswer } from '@/schemas/answer.schema';
import type { QuestionAnswer } from '@/types/answer';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});

describe('Phase 04 Survey Question Component Library', () => {
  it('supports SingleChoiceQuestion selection and ArrowDown keyboard navigation', async () => {
    const user = userEvent.setup();

    function SingleDemo() {
      const [val, setVal] = useState<string | null>(null);
      return (
        <SingleChoiceQuestion
          ariaLabel="Predictability"
          value={val}
          onChange={(next) => setVal(next)}
          options={[
            { id: 'very', labelKey: 'questions.demo.predictability.very' },
            { id: 'mostly', labelKey: 'questions.demo.predictability.mostly' },
          ]}
        />
      );
    }

    render(
      <AppProviders>
        <SingleDemo />
      </AppProviders>,
    );

    const first = screen.getByRole('radio', { name: 'Very predictable' });
    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(first).toHaveAttribute('aria-checked', 'true');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Mostly predictable' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(first).toHaveAttribute('aria-checked', 'false');
  });

  it('allows unlimited multiple-choice selections (5+), exclusive clearing, and Other input', async () => {
    const user = userEvent.setup();

    function MultiDemo() {
      const [answer, setAnswer] = useState<QuestionAnswer>({
        questionId: DEMO_INCOME_SOURCE_QUESTION.id,
        type: 'multiple-choice',
        value: [],
      });
      return (
        <QuestionRenderer
          question={DEMO_INCOME_SOURCE_QUESTION}
          value={answer}
          onChange={setAnswer}
        />
      );
    }

    render(
      <AppProviders>
        <MultiDemo />
      </AppProviders>,
    );

    const labels = [
      'Salary or regular wage',
      'Small business or trade',
      'Freelance or gig work',
      'Family or partner support',
      'Student allowance or scholarship',
    ];

    for (const label of labels) {
      await user.click(screen.getByRole('checkbox', { name: label }));
    }

    expect(screen.getByText('5 selected')).toBeInTheDocument();

    // Select "Other" and verify input reveals
    await user.click(screen.getByRole('checkbox', { name: 'Something else' }));
    const otherInput = screen.getByLabelText(/Please specify for Something else/i);
    expect(otherInput).toBeInTheDocument();

    // Selecting exclusive option clears all 6 previous selections and hides Other input
    await user.click(screen.getByRole('checkbox', { name: 'I currently have no income' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByLabelText(/Please specify for Something else/i)).not.toBeInTheDocument();
    });

    // Selecting a normal option clears the exclusive option
    await user.click(screen.getByRole('checkbox', { name: 'Salary or regular wage' }));
    expect(screen.getByRole('checkbox', { name: 'I currently have no income' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('supports RatingQuestion click and ArrowRight keyboard navigation', async () => {
    const user = userEvent.setup();

    function RatingDemo() {
      const [val, setVal] = useState<number | null>(2);
      return (
        <RatingQuestion
          min={1}
          max={5}
          minLabel="Not much"
          maxLabel="A lot"
          ariaLabel="Impact"
          value={val}
          onChange={setVal}
        />
      );
    }

    render(<RatingDemo />);

    const two = screen.getByRole('radio', { name: '2 of 5' });
    two.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '3 of 5' })).toHaveAttribute('aria-checked', 'true');
  });

  it('outputs stable option IDs for FrequencyQuestion', async () => {
    const user = userEvent.setup();
    let captured = '';

    render(
      <AppProviders>
        <FrequencyQuestion
          situation="Unplanned purchase"
          options={DEMO_FREQUENCY_QUESTION.options}
          value={null}
          onChange={(val) => {
            captured = val;
          }}
        />
      </AppProviders>,
    );

    await user.click(screen.getByRole('radio', { name: '2–3 times' }));
    expect(captured).toBe('two_three_times');
  });

  it('handles DynamicOptionsQuestion populated and empty states', () => {
    const { rerender } = render(
      <AppProviders>
        <DynamicOptionsQuestion
          sourceOptions={DEMO_GOALS_QUESTION.options}
          selectedSourceIds={['saving_consistently', 'planning_ahead']}
          value={null}
          onChange={() => {}}
          ariaLabel="Priority"
        />
      </AppProviders>,
    );

    expect(screen.getByRole('radio', { name: 'Saving consistently' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Planning ahead' })).toBeInTheDocument();
    expect(
      screen.queryByRole('radio', { name: 'Reducing financial stress' }),
    ).not.toBeInTheDocument();

    rerender(
      <AppProviders>
        <DynamicOptionsQuestion
          sourceOptions={DEMO_GOALS_QUESTION.options}
          selectedSourceIds={[]}
          value={null}
          onChange={() => {}}
          ariaLabel="Priority"
        />
      </AppProviders>,
    );

    expect(
      screen.getByText(
        'Select at least one option in the previous question to prioritize it here.',
      ),
    ).toBeInTheDocument();
  });

  it('validates required, optional, Other-text, and Kiswahili error messages via Zod', async () => {
    const tEn = i18n.getFixedT('en', 'common');
    expect(validateQuestionAnswer(DEMO_INCOME_SOURCE_QUESTION, undefined, tEn)).toEqual({
      valid: false,
      errorMessage: 'Choose at least one option that feels closest to your experience.',
    });

    // Other selected without text
    expect(
      validateQuestionAnswer(
        DEMO_INCOME_SOURCE_QUESTION,
        {
          questionId: DEMO_INCOME_SOURCE_QUESTION.id,
          type: 'multiple-choice',
          value: ['other_source'],
        },
        tEn,
      ),
    ).toEqual({
      valid: false,
      errorMessage: 'Please share a few words for the option you selected.',
    });

    // Kiswahili validation message
    const tSw = i18n.getFixedT('sw', 'common');
    expect(validateQuestionAnswer(DEMO_INCOME_SOURCE_QUESTION, undefined, tSw)).toEqual({
      valid: false,
      errorMessage: 'Chagua angalau jibu moja linaloakisi uzoefu wako.',
    });
  });

  it('supports personalization with name present and fallback when absent', () => {
    const { rerender } = render(
      <AppProviders>
        <QuestionRenderer
          question={DEMO_PRIORITY_QUESTION}
          value={undefined}
          preferredName="Amina"
          sourceOptions={DEMO_GOALS_QUESTION.options}
          selectedSourceIds={['saving_consistently']}
          onChange={() => {}}
        />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', {
        name: /Amina, of everything you've selected/i,
      }),
    ).toBeInTheDocument();

    rerender(
      <AppProviders>
        <QuestionRenderer
          question={DEMO_PRIORITY_QUESTION}
          value={undefined}
          preferredName=""
          sourceOptions={DEMO_GOALS_QUESTION.options}
          selectedSourceIds={['saving_consistently']}
          onChange={() => {}}
        />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', {
        name: /^Of everything you've selected/i,
      }),
    ).toBeInTheDocument();
  });
});
