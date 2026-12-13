import { expect, test } from '@playwright/test';

test.describe('Phase 03 Onboarding E2E', () => {
  test('English path with preferred name on desktop (1440px)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/previews/onboarding-welcome-desktop.png' });

    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('radio', { name: /English/i }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByLabel('Preferred first name').fill('Amina');
    await page.screenshot({ path: 'design/previews/onboarding-preferred-name-desktop.png' });
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Nice to meet you, Amina.')).toBeVisible();
    await page.screenshot({ path: 'design/previews/onboarding-greeting-desktop.png' });

    await page.getByRole('button', { name: "Let's begin" }).click();
    await expect(
      page.getByRole('heading', { name: "Let's start with a little about you." }),
    ).toBeVisible();
  });

  test('Kiswahili path with skipped name on mobile (390px)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/previews/onboarding-welcome-mobile.png' });

    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('radio', { name: /Kiswahili/i }).click();
    await page.screenshot({ path: 'design/previews/onboarding-kiswahili-mobile.png' });

    await page.getByRole('button', { name: 'Endelea' }).click();
    await page.getByRole('checkbox', { name: 'Niko tayari kushiriki katika utafiti huu.' }).click();
    await page.getByRole('button', { name: 'Endelea' }).click();

    await page.getByRole('button', { name: 'Ningependa kuruka hatua hii' }).click();
    await expect(page.getByText('Asante kwa kuwa hapa.')).toBeVisible();

    await page.getByRole('button', { name: 'Tuanze' }).click();
    await expect(
      page.getByRole('heading', { name: 'Tuanze kwa kukufahamu kidogo.' }),
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
