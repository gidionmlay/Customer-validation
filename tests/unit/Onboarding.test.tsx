import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import i18n from '@/config/i18n';
import { OnboardingFlow } from '@/features/onboarding';
import { trackOnboardingEvent } from '@/services/analytics';
import { useSurveyStore } from '@/stores/surveyStore';
import { sanitizePreferredName, validatePreferredName } from '@/utils/name';
import { getPersonalizedCopy } from '@/utils/personalization';

beforeEach(async () => {
  useSurveyStore.getState().resetOnboarding();
  await i18n.changeLanguage('en');
});

afterEach(() => {
  cleanup();
});

describe('Phase 03 Onboarding Flow & Utilities', () => {
  it('sanitizes and validates preferred names including Unicode and 60-char limit', () => {
    expect(sanitizePreferredName('   Amina   Zuri  ')).toBe('Amina Zuri');
    expect(validatePreferredName("  Ng'ang'a-Mũthoni  ")).toEqual({
      valid: true,
      cleaned: "Ng'ang'a-Mũthoni",
    });

    const tooLong = 'A'.repeat(61);
    expect(validatePreferredName(tooLong)).toEqual({
      valid: false,
      cleaned: tooLong,
      errorKey: 'onboarding.name.errors.tooLong',
    });
  });

  it('returns personalized or fallback copy via getPersonalizedCopy', () => {
    expect(
      getPersonalizedCopy({
        preferredName: 'Amina',
        named: 'Nice to meet you, {{name}}.',
        fallback: 'Thanks for being here.',
      }),
    ).toBe('Nice to meet you, Amina.');

    expect(
      getPersonalizedCopy({
        preferredName: '   ',
        named: 'Nice to meet you, {{name}}.',
        fallback: 'Thanks for being here.',
      }),
    ).toBe('Thanks for being here.');
  });

  it('strips preferredName and PII from analytics events', () => {
    const payload = trackOnboardingEvent('preferred_name_added', {
      preferredName: 'Amina',
      language: 'en',
    });
    expect(payload.metadata).toEqual({ language: 'en' });
  });

  it('completes full English onboarding with name, consent timestamp, and back-navigation preservation', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <OnboardingFlow />
      </AppProviders>,
    );

    // Welcome -> Language
    await user.click(screen.getByRole('button', { name: 'Get started' }));
    expect(
      await screen.findByRole('heading', {
        name: 'Which language would you feel most comfortable using?',
      }),
    ).toBeInTheDocument();

    // Language -> Privacy
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    const consentCheckbox = await screen.findByRole('checkbox', {
      name: "I'm happy to take part in this research.",
    });
    const continueBtn = screen.getByRole('button', { name: 'Continue' });
    expect(continueBtn).toBeDisabled();

    // Consent checkbox enables Continue and records timestamp
    await user.click(consentCheckbox);
    expect(continueBtn).toBeEnabled();
    expect(useSurveyStore.getState().consent.researchConsent).toBe(true);
    expect(useSurveyStore.getState().consent.consentedAt).toBeTruthy();

    await user.click(continueBtn);

    // Preferred Name
    const nameInput = await screen.findByLabelText('Preferred first name');
    await user.type(nameInput, '  Amina  ');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Personalized greeting
    expect(await screen.findByText('Nice to meet you, Amina.')).toBeInTheDocument();

    // Back navigation preserves name
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByLabelText('Preferred first name')).toHaveValue('Amina');

    // Forward to Ready and complete
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: "Let's begin" }));

    expect(useSurveyStore.getState().onboardingComplete).toBe(true);
    expect(
      await screen.findByRole('heading', { name: "You're all set, Amina." }),
    ).toBeInTheDocument();
  });

  it('supports Kiswahili onboarding and skipping preferred name', async () => {
    const user = userEvent.setup();

    render(
      <AppProviders>
        <OnboardingFlow />
      </AppProviders>,
    );

    await user.click(screen.getByRole('button', { name: 'Get started' }));
    await user.click(await screen.findByRole('radio', { name: /Kiswahili/i }));

    // Subsequent copy immediately switches to Kiswahili
    await user.click(screen.getByRole('button', { name: 'Endelea' }));
    await user.click(
      await screen.findByRole('checkbox', { name: 'Niko tayari kushiriki katika utafiti huu.' }),
    );
    await user.click(screen.getByRole('button', { name: 'Endelea' }));

    // Skip name
    await user.click(await screen.findByRole('button', { name: 'Ningependa kuruka hatua hii' }));
    expect(await screen.findByText('Asante kwa kuwa hapa.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tuanze' }));
    expect(await screen.findByRole('heading', { name: 'Uko tayari.' })).toBeInTheDocument();
  });
});
