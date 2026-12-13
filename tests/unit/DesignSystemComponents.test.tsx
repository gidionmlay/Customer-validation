import { useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelpCircle } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import {
  Button,
  IconButton,
  LanguageToggle,
  LinearProgress,
  SegmentedProgress,
  SelectionCard,
  Textarea,
  TextInput,
} from '@/components/ui';

afterEach(() => {
  cleanup();
});

describe('Phase 01 Design System UI Components', () => {
  it('handles Button click, disabled, and loading states', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Continue</Button>);

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button disabled onClick={onClick}>
        Continue
      </Button>,
    );
    const disabledBtn = screen.getByRole('button', { name: 'Continue' });
    expect(disabledBtn).toBeDisabled();
    await user.click(disabledBtn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: /Saving/i });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    await user.click(loadingBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('associates TextInput label, description, and validation error', () => {
    render(
      <TextInput
        label="Preferred name"
        description="Optional first name"
        error="Name is too short"
        required
      />,
    );

    const input = screen.getByLabelText(/Preferred name/i);
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(/Optional first name.*Name is too short/i);
  });

  it('supports Textarea interaction and character count', async () => {
    const user = userEvent.setup();
    function ControlledTextarea() {
      const [val, setVal] = useState('');
      return (
        <Textarea
          label="Your thoughts"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          showCharacterCount
        />
      );
    }

    render(<ControlledTextarea />);
    const area = screen.getByLabelText('Your thoughts');
    await user.type(area, 'Steady progress');
    expect(area).toHaveValue('Steady progress');
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('supports single-choice and unlimited multiple-choice SelectionCard with keyboard', async () => {
    const user = userEvent.setup();

    function SelectionDemo() {
      const [single, setSingle] = useState('a');
      const [multi, setMulti] = useState<string[]>([]);
      const toggle = (id: string) =>
        setMulti((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

      return (
        <div>
          <SelectionCard
            mode="single"
            title="Single A"
            selected={single === 'a'}
            onSelect={() => setSingle('a')}
          />
          <SelectionCard
            mode="single"
            title="Single B"
            selected={single === 'b'}
            onSelect={() => setSingle('b')}
          />
          {['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4'].map((label) => (
            <SelectionCard
              key={label}
              mode="multiple"
              title={label}
              selected={multi.includes(label)}
              onSelect={() => toggle(label)}
            />
          ))}
        </div>
      );
    }

    render(<SelectionDemo />);

    const singleB = screen.getByRole('radio', { name: 'Single B' });
    singleB.focus();
    await user.keyboard('{Enter}');
    expect(singleB).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Single A' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    for (const label of ['Opt 1', 'Opt 2', 'Opt 3', 'Opt 4']) {
      const checkbox = screen.getByRole('checkbox', { name: label });
      await user.click(checkbox);
      expect(checkbox).toHaveAttribute('aria-checked', 'true');
    }
  });

  it('renders LinearProgress and SegmentedProgress with accessible attributes', () => {
    render(
      <div>
        <LinearProgress value={60} label="Question progress" showPercentage />
        <SegmentedProgress
          currentIndex={1}
          segments={[
            { id: 's1', label: 'Intro' },
            { id: 's2', label: 'Challenges' },
            { id: 's3', label: 'Consent' },
          ]}
        />
      </div>,
    );

    const linear = screen.getByRole('progressbar', { name: 'Question progress' });
    expect(linear).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByText('60%')).toBeInTheDocument();

    const segmented = screen.getByRole('progressbar', { name: 'Section progress' });
    expect(segmented).toHaveAttribute('aria-valuenow', '2');
    expect(segmented).toHaveAttribute('aria-valuetext', 'Challenges');
  });

  it('switches languages in LanguageToggle and enforces accessible names on IconButton', async () => {
    const user = userEvent.setup();
    render(
      <AppProviders>
        <LanguageToggle />
        <IconButton aria-label="More details" icon={<HelpCircle className="h-4 w-4" />} />
      </AppProviders>,
    );

    const swBtn = screen.getByRole('button', { name: 'sw' });
    await user.click(swBtn);
    expect(swBtn).toHaveAttribute('aria-pressed', 'true');

    expect(screen.getByRole('button', { name: 'More details' })).toBeInTheDocument();
  });
});
