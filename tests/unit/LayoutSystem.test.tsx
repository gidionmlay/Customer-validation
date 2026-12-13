import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import {
  BalancedSurveyLayout,
  BrandVisualPanel,
  CompletionLayout,
  ConversationalLayout,
  EditorialSplitLayout,
  ModularSelectionLayout,
  SectionTransitionLayout,
  SurveyHeader,
  SurveyNavigation,
  SurveyProgress,
  SurveyShell,
  WrittenResponseLayout,
} from '@/components/layout';
import { SelectionCard, Textarea, TextInput } from '@/components/ui';

afterEach(() => {
  cleanup();
});

describe('Phase 02 Creative Layout System', () => {
  it('renders SurveyShell with header, progress, main content, and navigation', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    const onBack = vi.fn();
    const onExit = vi.fn();

    render(
      <AppProviders>
        <SurveyShell
          header={<SurveyHeader sectionContext="Section 1" onExit={onExit} />}
          progress={
            <SurveyProgress globalProgress={40} currentSectionNumber={1} totalSections={5} />
          }
          navigation={<SurveyNavigation onBack={onBack} onContinue={onContinue} />}
        >
          <p>Main survey content</p>
        </SurveyShell>
      </AppProviders>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByText('Main survey content')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Survey progress' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onContinue).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Exit survey' }));
    expect(onExit).toHaveBeenCalledTimes(1);

    // Language toggle inside SurveyHeader remains functional
    const swBtn = screen.getByRole('button', { name: 'sw' });
    await user.click(swBtn);
    expect(swBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders BalancedSurveyLayout across variants with accessible heading and content widths', () => {
    const { container } = render(
      <div>
        <BalancedSurveyLayout
          variant="welcome"
          sectionLabel="MY STEWARD"
          question="Everyone has a different relationship with money."
        >
          <p>Supporting copy</p>
        </BalancedSurveyLayout>

        <BalancedSurveyLayout
          variant="reflective"
          question="What would a healthier financial life mean to you?"
        >
          <TextInput label="Reflection" />
        </BalancedSurveyLayout>

        <BalancedSurveyLayout variant="multiple" question="Choose everything that applies">
          <div>Multiple choice grid</div>
        </BalancedSurveyLayout>
      </div>,
    );

    expect(
      screen.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'What would a healthier financial life mean to you?' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.max-w-\\[var\\(--content-narrow\\)\\]')).toBeInTheDocument();
    expect(container.querySelector('.max-w-\\[var\\(--content-wide\\)\\]')).toBeInTheDocument();
  });

  it('renders EditorialSplitLayout and ConversationalLayout with accessible headings', () => {
    render(
      <div>
        <EditorialSplitLayout
          visualPanel={<BrandVisualPanel heading="Journey" label="01" />}
          question="First things first, what should we call you?"
        >
          <TextInput label="Preferred name" />
        </EditorialSplitLayout>

        <ConversationalLayout question="How predictable is the money you receive?">
          <div>Options here</div>
        </ConversationalLayout>
      </div>,
    );

    expect(
      screen.getByRole('heading', { name: 'First things first, what should we call you?' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'How predictable is the money you receive?' }),
    ).toBeInTheDocument();
  });

  it('renders ModularSelectionLayout with long Kiswahili content and WrittenResponseLayout', () => {
    render(
      <div>
        <ModularSelectionLayout question="What would you most like to improve?" columns={2}>
          <SelectionCard
            mode="multiple"
            title="Kupanga mapema kwa miezi yenye mapato yasiyotabirika na matumizi mengi"
            description="Maelezo marefu ya Kiswahili yanayopaswa kujipanga vizuri bila kukatwa."
            selected={true}
            onSelect={() => {}}
          />
        </ModularSelectionLayout>

        <WrittenResponseLayout
          question="What would feeling more confident with money mean to you?"
          optionalLabel="Optional"
          reassurance="Your response is private."
        >
          <Textarea label="Reflection" />
        </WrittenResponseLayout>
      </div>,
    );

    expect(
      screen.getByRole('checkbox', {
        name: /Kupanga mapema kwa miezi yenye mapato yasiyotabirika/i,
      }),
    ).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('Optional')).toBeInTheDocument();
    expect(screen.getByText('Your response is private.')).toBeInTheDocument();
  });

  it('renders SectionTransitionLayout and CompletionLayout', async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(
      <div>
        <SectionTransitionLayout
          sectionNumber="Section 03"
          statement="Small steps matter."
          onContinue={onContinue}
        />
        <CompletionLayout
          heading="Thank you, Amina."
          supportingMessage="Your perspective helps shape My Steward."
          researchAttribution="My Steward Research"
        />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Thank you, Amina.' })).toBeInTheDocument();
    expect(screen.getByText('My Steward Research')).toBeInTheDocument();
  });
});
