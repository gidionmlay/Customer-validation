import { expect, test } from '@playwright/test';

test.describe('Phase 04 Question System Showcase E2E', () => {
  test('supports 5+ selections, exclusive clearing, dynamic options, and screenshots', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/question-system');

    await expect(
      page.getByRole('heading', { name: 'Survey Question Component Library' }),
    ).toBeVisible();

    // Single choice screenshot
    await page.locator('#qs-single').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: 'Mostly predictable' }).click();
    await page
      .locator('#qs-single')
      .screenshot({ path: 'design/previews/question-single-choice.png' });

    // Select 5 income sources, verify 5 remain selected, then select exclusive
    await page.locator('#qs-multiple').scrollIntoViewIfNeeded();
    for (const label of [
      'Salary or regular wage',
      'Small business or trade',
      'Freelance or gig work',
      'Family or partner support',
      'Student allowance or scholarship',
    ]) {
      await page.getByRole('checkbox', { name: label }).click();
    }
    await expect(page.getByText('5 selected')).toBeVisible();
    await page
      .locator('#qs-multiple')
      .screenshot({ path: 'design/previews/question-multi-select.png' });

    await page.getByRole('checkbox', { name: 'I currently have no income' }).click();
    await expect(page.getByText('1 selected')).toBeVisible();

    // Frequency & Rating
    await page.locator('#qs-frequency').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: '2–3 times' }).click();
    await page.locator('#qs-rating').scrollIntoViewIfNeeded();
    await page.getByRole('radio', { name: '4 of 5' }).click();
    await page
      .locator('#qs-rating')
      .screenshot({ path: 'design/previews/question-rating-frequency.png' });

    // Long response screenshot
    await page.locator('#qs-long-text').scrollIntoViewIfNeeded();
    await page
      .locator('#qs-long-text')
      .screenshot({ path: 'design/previews/question-long-response.png' });

    // Dynamic priority reflects selected goals
    await page.locator('#qs-dynamic').scrollIntoViewIfNeeded();
    await page.getByRole('checkbox', { name: 'Planning ahead' }).click();
    await expect(page.getByRole('radio', { name: 'Planning ahead' })).toBeVisible();

    // Switch to Kiswahili and verify translated UI + zero mobile overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'sw' }).click();
    await expect(
      page.getByRole('heading', { name: 'Mapato unayopokea yanatabirika kwa kiasi gani?' }),
    ).toBeVisible();
    await page.locator('#qs-single').scrollIntoViewIfNeeded();
    await page.locator('#qs-single').screenshot({ path: 'design/previews/question-kiswahili.png' });

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
