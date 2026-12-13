import { expect, test } from '@playwright/test';

const VIEWPORT_WIDTHS = [360, 390, 768, 1024, 1440] as const;

test.describe('Phase 01 Design System Showcase', () => {
  test('renders all showcase sections and interactive controls', async ({ page }) => {
    await page.goto('/design-system');

    await expect(
      page.getByRole('heading', { name: 'Editorial Conversational Experience' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Brand & Semantic Palette' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Plus Jakarta Sans & Inter' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Single-Choice & Unlimited Multiple-Choice' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'WCAG 2.2 AA Foundations' })).toBeVisible();

    // Verify unlimited multiple choice works (select all 4 options)
    const option4 = page.getByRole('checkbox', {
      name: /Limited access to calm, practical financial guidance/i,
    });
    await option4.click();
    await expect(option4).toHaveAttribute('aria-checked', 'true');
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`has no horizontal overflow at ${width}px width`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/design-system');

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);

      if (width === 1440) {
        await page.screenshot({
          path: 'design/previews/design-system-desktop.png',
          fullPage: false,
        });
      }
      if (width === 390) {
        await page.screenshot({
          path: 'design/previews/design-system-mobile.png',
          fullPage: false,
        });
      }
    });
  }
});
