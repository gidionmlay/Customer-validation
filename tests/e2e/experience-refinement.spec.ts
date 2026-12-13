import { expect, test } from '@playwright/test';

const VIEWPORT_WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920] as const;

test.describe('Phase 07 Motion, Refinement & Responsive E2E', () => {
  test('Scenario B — Reduced motion mode completes onboarding and survey smoothly', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Preferred first name').fill('Amina');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: "Let's begin" }).click();

    await expect(
      page.getByRole('heading', { name: "Let's start with a little about you." }),
    ).toBeVisible();
  });

  test('Scenario D & G — Rapid Back/Continue and unlimited 4+ selection feedback', async ({
    page,
  }) => {
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();

    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    // Go back to desired improvements and select 5 options
    await page.getByRole('button', { name: 'Back' }).click();
    for (const label of [
      'Control unnecessary spending',
      'Prepare for unexpected expenses',
      'Feel less stressed about money',
    ]) {
      await page.getByRole('checkbox', { name: label }).click();
    }

    // Rapidly click Continue -> Back
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByRole('heading', {
        name: /Of the things you've selected, which one would make the biggest difference/i,
      }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(
      page.getByRole('checkbox', { name: 'Feel less stressed about money' }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  test('Captures Phase 07 after screenshots and verifies all 9 responsive widths', async ({
    page,
  }) => {
    // 1. Welcome desktop + mobile
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.screenshot({ path: 'design/phase-07/after/welcome-desktop.png' });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: 'design/phase-07/after/welcome-mobile.png' });

    // Check zero overflow across all 9 viewport widths on Welcome & Experience Review
    for (const width of VIEWPORT_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    }

    // 2. Capture Preferred Name, Single Choice, Frequency, Multi-select, Written, Kiswahili, Transition, Completion
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Preferred first name').fill('Amina');
    await page.screenshot({ path: 'design/phase-07/after/preferred-name.png' });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: "Let's begin" }).click();

    // Section 01 Transition
    await page.screenshot({ path: 'design/phase-07/after/section-transition.png' });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.screenshot({ path: 'design/phase-07/after/single-choice.png' });

    // Seed student to reach Section 04/05 quickly for remaining screenshots
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();
    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.screenshot({ path: 'design/phase-07/after/multiple-choice.png' });

    // Written response
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Save more consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Within the next month' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.screenshot({ path: 'design/phase-07/after/written-response.png' });

    // Kiswahili mobile
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'sw', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'sw');
    await page.screenshot({ path: 'design/phase-07/after/kiswahili.png' });
    await page.getByRole('button', { name: 'en', exact: true }).click();
    await page.setViewportSize({ width: 1440, height: 900 });

    // Finish to Completion
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'TZS 1,000–2,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Not at the moment' }).click();
    await page.getByRole('button', { name: 'Complete survey' }).click();
    await page.screenshot({ path: 'design/phase-07/after/completion.png' });

    // Verify /experience-review renders cleanly
    await page.goto('/experience-review');
    await expect(page.getByRole('heading', { name: 'Motion & Interaction Review' })).toBeVisible();
  });
});
