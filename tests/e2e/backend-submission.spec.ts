import { expect, test, type Page } from '@playwright/test';

const MOCK_EXEC_URL = 'https://script.google.com/macros/s/test-deployment/exec';

async function reachLastStepViaSeed(page: Page) {
  await page.addInitScript((url: string) => {
    (
      window as unknown as { __MY_STEWARD_APPS_SCRIPT_URL__?: string }
    ).__MY_STEWARD_APPS_SCRIPT_URL__ = url;
  }, MOCK_EXEC_URL);

  await page.goto('/survey-debug');
  await page.getByRole('button', { name: 'Seed student scenario' }).click();

  await page.goto('/');
  await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

  // needs_primary_priority
  await page.getByRole('radio', { name: 'Save more consistently' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // needs_urgency
  await page.getByRole('radio', { name: 'As soon as possible' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // needs_financial_wellbeing_meaning (optional)
  await page.getByRole('button', { name: 'Skip for now' }).click();
  // Section 05 transition
  await page.getByRole('button', { name: 'Continue' }).click();
  // commercial_paid_financial_support
  await page.getByRole('radio', { name: "No, I haven't" }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // commercial_monthly_price
  await page.getByRole('radio', { name: 'TZS 1,000–2,999' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // followup_interest -> No (last step)
  await page.getByRole('radio', { name: 'Not at the moment' }).click();
}

test.describe('Apps Script Submission, Retry & Idempotency E2E', () => {
  test('complete survey -> submit -> Apps Script accepts -> final confirmation screen', async ({
    page,
  }) => {
    const receivedIds: string[] = [];

    await page.route(MOCK_EXEC_URL, async (route) => {
      const envelope = route.request().postDataJSON() as {
        action: string;
        payload: { responseId: string };
      };
      expect(envelope.action).toBe('submit_response');
      receivedIds.push(envelope.payload.responseId);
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

    await reachLastStepViaSeed(page);
    await page.getByRole('button', { name: 'Complete survey' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();
    expect(receivedIds).toHaveLength(1);
  });

  test('temporary_error preserves answers and idempotent retry succeeds with same responseId', async ({
    page,
  }) => {
    const seenResponseIds = new Set<string>();
    const requestIds: string[] = [];
    let attempt = 0;

    await page.route(MOCK_EXEC_URL, async (route) => {
      attempt += 1;
      const envelope = route.request().postDataJSON() as {
        action: string;
        payload: { responseId: string };
      };
      requestIds.push(envelope.payload.responseId);

      if (attempt === 1) {
        seenResponseIds.add(envelope.payload.responseId);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: false,
            status: 'temporary_error',
            code: 'SHEETS_WRITE_FAILED',
            message: 'Temporary outage.',
          }),
        });
        return;
      }

      const alreadyExists = seenResponseIds.has(envelope.payload.responseId);
      seenResponseIds.add(envelope.payload.responseId);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          status: alreadyExists ? 'already_received' : 'received',
          responseId: envelope.payload.responseId,
          receivedAt: new Date().toISOString(),
        }),
      });
    });

    await reachLastStepViaSeed(page);
    await page.getByRole('button', { name: 'Complete survey' }).click();

    await expect(
      page.getByRole('heading', { name: "We couldn't send your response just yet." }),
    ).toBeVisible();
    await expect(page.getByText('Your answers are still available in this session.')).toBeVisible();

    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();

    expect(requestIds).toHaveLength(2);
    expect(requestIds[0]).toBe(requestIds[1]);
    expect(seenResponseIds.size).toBe(1);
  });
});
