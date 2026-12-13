import { expect, test } from '@playwright/test';

const RESPONSIVE_WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];

test.describe('Balanced Survey Layout — No Split Layouts or Production Illustrations', () => {
  test('renders unified single-column layout across all 9 responsive widths and captures screenshots', async ({
    page,
  }) => {
    // 1. Welcome desktop (1440px) — no <aside> visual panel
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();
    await expect(page.locator('aside')).toHaveCount(0);
    await page.screenshot({ path: 'design/refinement-layout/welcome-desktop.png' });

    // Verify all 9 responsive widths on Welcome screen have zero horizontal overflow
    for (const width of RESPONSIVE_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `Overflow at ${width}px on Welcome`).toBe(false);
    }

    // 2. Welcome mobile (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: 'design/refinement-layout/welcome-mobile.png' });

    // 3. Preferred name (desktop 1280px) — no <aside> visual panel
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByRole('heading', { name: 'First things first, what should we call you?' }),
    ).toBeVisible();
    await expect(page.locator('aside')).toHaveCount(0);
    await page.screenshot({ path: 'design/refinement-layout/preferred-name.png' });

    // 4. Single-choice & Multiple-choice & Frequency & Written response & Kiswahili & Completion via seed
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();
    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    // Dynamic single-choice (needs_primary_priority)
    await expect(
      page.getByRole('heading', {
        name: "Of the things you've selected, which one would make the biggest difference in your life right now?",
      }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/refinement-layout/single-choice.png' });

    // Back to multiple-choice (needs_desired_improvements)
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(
      page.getByRole('heading', {
        name: 'What would you most like to improve about your financial life?',
      }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/refinement-layout/multiple-choice.png' });

    // Navigate back to frequency question
    await page.getByRole('button', { name: 'Back' }).click(); // Section 04 transition
    await page.getByRole('button', { name: 'Back' }).click(); // behaviour_improvement_attempts
    await page.getByRole('button', { name: 'Back' }).click(); // behaviour_method_difficulties
    await page.getByRole('button', { name: 'Back' }).click(); // behaviour_current_method_effectiveness
    await page.getByRole('button', { name: 'Back' }).click(); // behaviour_tracking_methods
    await page.getByRole('button', { name: 'Back' }).click(); // Section 03 transition
    await page.getByRole('button', { name: 'Back' }).click(); // experience_recent_story (written-response)
    await expect(
      page.getByRole('heading', {
        name: 'Would you mind sharing a recent moment when managing your money felt difficult?',
      }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/refinement-layout/written-response.png' });

    // Kiswahili mobile (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'sw', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'sw');
    await page.screenshot({ path: 'design/refinement-layout/kiswahili.png' });
    await page.getByRole('button', { name: 'en', exact: true }).click();
    await page.setViewportSize({ width: 1280, height: 900 });

    // Jump back to experience_frequency_30d_worried_financial_future
    await page.getByRole('button', { name: 'Back' }).click(); // experience_consequences_30d
    await page.getByRole('button', { name: 'Back' }).click(); // experience_primary_challenge_severity
    await page.getByRole('button', { name: 'Back' }).click(); // experience_primary_challenge
    await page.getByRole('button', { name: 'Back' }).click(); // frequency_9
    await expect(page.getByText('Moment 9 of 9')).toBeVisible();
    await page.screenshot({ path: 'design/refinement-layout/frequency.png' });

    // Verify /layout-system shows BalancedSurveyLayout as recommended production architecture
    await page.goto('/layout-system');
    await expect(
      page.getByRole('heading', { name: 'Centered Editorial Conversational Experience' }),
    ).toBeVisible();
    await expect(page.getByText('Recommended Production Architecture')).toBeVisible();
    await expect(page.getByText('Archived Exploration')).toBeVisible();
  });

  test('captures balanced Completion screen without decorative illustration', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();
    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: 'Save more consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'As soon as possible' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'TZS 1,000–2,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Not at the moment' }).click();
    await page.getByRole('button', { name: 'Complete survey' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you for sharing your experience, Amina.' }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/refinement-layout/completion.png' });
  });
});
