import { expect, test } from '@playwright/test';

const LIVE_EXEC_URL = process.env.VITE_APPS_SCRIPT_URL || '';

test.describe('Live React -> Google Apps Script -> Google Sheets E2E', () => {
  test.skip(
    process.env.LIVE_SHEETS_E2E !== 'true' || !LIVE_EXEC_URL,
    'Set LIVE_SHEETS_E2E=true and VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec to run live Apps Script E2E.',
  );

  test('completes onboarding + survey with 5 multi-select options and persists via Apps Script /exec', async ({
    page,
  }) => {
    await page.addInitScript((url: string) => {
      (
        window as unknown as { __MY_STEWARD_APPS_SCRIPT_URL__?: string }
      ).__MY_STEWARD_APPS_SCRIPT_URL__ = url;
    }, LIVE_EXEC_URL);

    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();

    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    // Go back to needs_desired_improvements and select 5 options
    await page.getByRole('button', { name: 'Back' }).click();
    for (const label of [
      'Control unnecessary spending',
      'Prepare for unexpected expenses',
      'Feel less stressed about money',
    ]) {
      await page.getByRole('checkbox', { name: label }).click();
    }
    await page.getByRole('button', { name: 'Continue' }).click();

    // needs_primary_priority
    await page.getByRole('radio', { name: 'Save more consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    // needs_urgency
    await page.getByRole('radio', { name: 'As soon as possible' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    // needs_financial_wellbeing_meaning
    await page.getByRole('button', { name: 'Skip for now' }).click();
    // Section 05 transition
    await page.getByRole('button', { name: 'Continue' }).click();
    // commercial_paid_financial_support
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    // commercial_monthly_price
    await page.getByRole('radio', { name: 'TZS 1,000–2,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    // followup_interest
    await page.getByRole('radio', { name: 'Not at the moment' }).click();

    const responsePromise = page.waitForResponse(
      (res) =>
        res.status() === 200 &&
        (res.url().startsWith('https://script.googleusercontent.com/macros/echo') ||
          res.url().startsWith(LIVE_EXEC_URL)),
    );
    await page.getByRole('button', { name: 'Complete survey' }).click();
    const apiRes = await responsePromise;
    expect(apiRes.status()).toBe(200);
    const body = (await apiRes.json()) as { ok: boolean; status: string };
    expect(body.ok).toBe(true);
    expect(body.status).toBe('received');

    await expect(
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();
  });
});
