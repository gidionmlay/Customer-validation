import { expect, test } from '@playwright/test';

test.describe('Application Entry E2E', () => {
  test('renders Welcome screen and supports language switching', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/My Steward/);
    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'sw' }).click();
    await expect(
      page.getByRole('heading', { name: 'Kila mtu ana namna yake ya kuhusiana na fedha.' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'en' }).click();
    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();
  });
});
