import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { AppProviders } from '@/app/providers/AppProviders';
import i18n from '@/config/i18n';
import { useSurveyStore } from '@/stores/surveyStore';

beforeEach(async () => {
  useSurveyStore.getState().resetOnboarding();
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});

describe('Application Entry (Phase 03 Onboarding)', () => {
  it('renders the Welcome screen in English by default', () => {
    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    expect(
      screen.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get started' })).toBeInTheDocument();
  });

  it('switches between English and Kiswahili via the header LanguageToggle', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <App />
      </AppProviders>,
    );

    await user.click(screen.getByRole('button', { name: 'sw' }));
    expect(
      screen.getByRole('heading', { name: 'Kila mtu ana namna yake ya kuhusiana na fedha.' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'en' }));
    expect(
      screen.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeInTheDocument();
  });
});
