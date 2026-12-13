import { expect, test } from '@playwright/test';

test.describe('Global Refinement — Unlimited Multi-Selection & Animated Checkboxes E2E', () => {
  test('selects 5+ options with animated checkboxes, survives Back, reload, language switch, and reaches payload', async ({
    page,
  }) => {
    const submittedPayloads: Array<{ answers: Record<string, unknown> }> = [];

    const MOCK_EXEC_URL = 'https://script.google.com/macros/s/test-deployment/exec';

    await page.addInitScript((url: string) => {
      (
        window as unknown as { __MY_STEWARD_APPS_SCRIPT_URL__?: string }
      ).__MY_STEWARD_APPS_SCRIPT_URL__ = url;
    }, MOCK_EXEC_URL);

    await page.route(MOCK_EXEC_URL, async (route) => {
      const envelope = route.request().postDataJSON() as {
        action: string;
        payload: {
          responseId: string;
          answers: Record<string, unknown>;
        };
      };
      submittedPayloads.push({ answers: envelope.payload.answers });
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          status: 'received',
          responseId: envelope.payload.responseId,
          receivedAt: new Date().toISOString(),
        }),
      });
    });

    // Seed student scenario and navigate back to needs_desired_improvements
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();

    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Back' }).click();

    await expect(
      page.getByRole('heading', {
        name: 'What would you most like to improve about your financial life?',
      }),
    ).toBeVisible();

    // Uncheck the 2 pre-seeded options so we can capture clean unchecked visual evidence
    await page.getByRole('checkbox', { name: 'Save more consistently' }).click();
    await page.getByRole('checkbox', { name: 'Understand where my money goes' }).click();
    await expect(page.getByTestId('animated-checkbox-tick')).toHaveCount(0);
    await page.screenshot({ path: 'design/refinement-checkbox/unchecked.png' });

    // Select 5 options (proving no 3-item cap)
    const fiveLabels = [
      'Understand where my money goes',
      'Control unnecessary spending',
      'Save more consistently',
      'Prepare for unexpected expenses',
      'Feel less stressed about money',
    ];
    for (const label of fiveLabels) {
      const cb = page.getByRole('checkbox', { name: label });
      await cb.click();
      await expect(cb).toBeChecked();
    }

    // Verify all 5 show animated selected checkbox ticks
    await expect(page.getByTestId('animated-checkbox-tick')).toHaveCount(5);
    await page.screenshot({ path: 'design/refinement-checkbox/selected-cards.png' });

    // Capture mobile viewport screenshot of multi-select question
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: 'design/refinement-checkbox/mobile-multiselect.png' });
    await page.setViewportSize({ width: 1280, height: 900 });

    // Continue -> verify dynamic priority question receives ALL 5 selected options
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByRole('heading', {
        name: "Of the things you've selected, which one would make the biggest difference in your life right now?",
      }),
    ).toBeVisible();
    for (const label of fiveLabels) {
      await expect(page.getByRole('radio', { name: label })).toBeVisible();
    }

    // Navigate Back -> verify all 5 remain selected
    await page.getByRole('button', { name: 'Back' }).click();
    for (const label of fiveLabels) {
      await expect(page.getByRole('checkbox', { name: label })).toBeChecked();
    }

    // Reload page -> Resume -> verify all 5 remain selected
    await page.reload();
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();
    for (const label of fiveLabels) {
      await expect(page.getByRole('checkbox', { name: label })).toBeChecked();
    }

    // Switch English -> Kiswahili -> verify 5 checkboxes remain checked -> switch back
    await page.getByRole('button', { name: 'sw', exact: true }).click();
    await expect(page.getByTestId('animated-checkbox-tick')).toHaveCount(5);
    await page.getByRole('button', { name: 'en', exact: true }).click();
    await expect(page.getByTestId('animated-checkbox-tick')).toHaveCount(5);

    // Complete survey and verify all 5 stable IDs reach the backend payload
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Feel less stressed about money' }).click();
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
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();

    expect(submittedPayloads).toHaveLength(1);
    expect(submittedPayloads[0]?.answers.needs_desired_improvements).toEqual([
      'understand_spending',
      'control_spending',
      'save_consistently',
      'prepare_unexpected',
      'less_stress',
    ]);
    expect(submittedPayloads[0]?.answers.needs_primary_priority).toBe('less_stress');
  });
});
