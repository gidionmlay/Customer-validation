import { expect, test } from '@playwright/test';

const VIEWPORT_WIDTHS = [360, 390, 430, 768, 1024, 1280, 1440] as const;

test.describe('Phase 02 Layout System Showcase', () => {
  test('renders all layout demonstrations and interactive controls', async ({ page }) => {
    await page.goto('/layout-system');

    await expect(
      page.getByRole('heading', { name: 'Editorial Conversational Experience' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'First things first, what should we call you?' }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'How predictable is the money you receive?' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'What would you most like to improve?' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'What would feeling more confident with money mean to you?',
      }),
    ).toBeVisible();

    // Verify interactive layout transition button
    await page.getByRole('button', { name: 'Trigger Layout Transition' }).click();
    await expect(page.getByText('Transition count: 1')).toBeVisible();
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`has no horizontal overflow at ${width}px width`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/layout-system');

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);

      if (width === 1440) {
        await page.locator('#sec-02').scrollIntoViewIfNeeded();
        await page
          .locator('#sec-02')
          .screenshot({ path: 'design/previews/layout-split-desktop.png' });

        await page.locator('#sec-04').scrollIntoViewIfNeeded();
        await page
          .locator('#sec-04')
          .screenshot({ path: 'design/previews/layout-modular-selection.png' });

        await page.locator('#sec-05').scrollIntoViewIfNeeded();
        await page
          .locator('#sec-05')
          .screenshot({ path: 'design/previews/layout-written-response.png' });
      }

      if (width === 390) {
        await page.locator('#sec-02').scrollIntoViewIfNeeded();
        await page
          .locator('#sec-02')
          .screenshot({ path: 'design/previews/layout-split-mobile.png' });
      }
    });
  }
});
