import { expect, test, type Page } from '@playwright/test';

async function reachLastStepViaSeed(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __MY_STEWARD_API_BASE_URL__?: string }).__MY_STEWARD_API_BASE_URL__ =
      'http://localhost:8000/api/v1';
  });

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

test.describe('Phase 08 Backend Submission, Retry & Idempotency E2E', () => {
  test('complete survey -> submit -> backend accepts -> final confirmation screen', async ({
    page,
  }) => {
    const receivedIds: string[] = [];

    await page.route('**/api/v1/survey/responses', async (route) => {
      const body = route.request().postDataJSON() as { responseId: string };
      receivedIds.push(body.responseId);
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'received',
          responseId: body.responseId,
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

  test('server 503 preserves answers and idempotent retry succeeds with same responseId', async ({
    page,
  }) => {
    const seenResponseIds = new Set<string>();
    const requestIds: string[] = [];
    let attempt = 0;

    await page.route('**/api/v1/survey/responses', async (route) => {
      attempt += 1;
      const body = route.request().postDataJSON() as { responseId: string };
      requestIds.push(body.responseId);

      if (attempt === 1) {
        // Simulate server-side write succeeded before 503 / timeout reached client
        seenResponseIds.add(body.responseId);
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({
            error: {
              code: 'SHEETS_UNAVAILABLE',
              message: 'Temporary outage.',
            },
          }),
        });
        return;
      }

      const alreadyExists = seenResponseIds.has(body.responseId);
      seenResponseIds.add(body.responseId);
      await route.fulfill({
        status: alreadyExists ? 200 : 201,
        contentType: 'application/json',
        body: JSON.stringify({
          status: alreadyExists ? 'already_received' : 'received',
          responseId: body.responseId,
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

    // Retry sends the exact same responseId and receives idempotent already_received
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(
      page.getByRole('heading', { name: 'Thank you. Your response has been received.' }),
    ).toBeVisible();

    expect(requestIds).toHaveLength(2);
    expect(requestIds[0]).toBe(requestIds[1]);
    expect(seenResponseIds.size).toBe(1);
  });
});
