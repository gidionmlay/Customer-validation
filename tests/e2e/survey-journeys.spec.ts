import { expect, test, type Page } from '@playwright/test';

async function completeOnboardingEnglish(page: Page, name?: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
  await page.getByRole('button', { name: 'Continue' }).click();

  if (name) {
    await page.getByLabel('Preferred first name').fill(name);
    await page.getByRole('button', { name: 'Continue' }).click();
  } else {
    await page.getByRole('button', { name: "I'd rather skip this" }).click();
  }
  await page.getByRole('button', { name: "Let's begin" }).click();
}

async function answerFrequencySectionEn(page: Page, optionName = '2–3 times') {
  for (let i = 0; i < 9; i++) {
    if (i === 1) {
      await page.screenshot({ path: 'design/previews/survey-frequency.png' });
    }
    await page.getByRole('radio', { name: optionName }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
  }
}

test.describe('Phase 05 Complete Survey Journeys', () => {
  test('Journey A — Student (English, 4+ multi-select, follow-up contact, screenshots)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await completeOnboardingEnglish(page, 'Amina');

    // Section 01 Transition -> Age group
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.screenshot({ path: 'design/previews/survey-section01.png' });
    await page.getByRole('radio', { name: '18–24' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: "I'm studying at university or college" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Location (optional)
    await page.getByRole('textbox').fill('Dar es Salaam');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Income sources
    await page.getByRole('checkbox', { name: 'Student loan or allowance' }).click();
    await page.getByRole('checkbox', { name: 'Family or guardian support' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Monthly range & predictability
    await page.getByRole('radio', { name: 'TZS 100,000–249,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'It changes from time to time' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Section 02 Transition -> 9 Frequency items
    await page.getByRole('button', { name: 'Continue' }).click();
    await answerFrequencySectionEn(page, '2–3 times');

    // Primary challenge + Severity
    await page.getByRole('radio', { name: 'Saving money consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: '4 of 5' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Consequences (4+ selections)
    for (const label of [
      "I couldn't save as much as I wanted",
      'I had to borrow money',
      'I ran out of money',
      'I felt stressed or worried about money',
    ]) {
      await page.getByRole('checkbox', { name: label }).click();
    }
    await page.screenshot({ path: 'design/previews/survey-multiselect.png' });
    await page.getByRole('button', { name: 'Continue' }).click();

    // Recent story (skip)
    await page.getByRole('button', { name: 'Skip for now' }).click();

    // Section 03 Transition -> Tracking, effectiveness, difficulties, attempts
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: 'I keep things in my head' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'It works sometimes' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: 'I often forget to keep track' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "Yes, but I've struggled to stay consistent" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Section 04 Transition (personalized!) -> Desired improvements -> Dynamic priority
    await expect(
      page.getByRole('heading', { name: "Amina, let's look at what you'd like to improve." }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('checkbox', { name: 'Save more consistently' }).click();
    await page.getByRole('checkbox', { name: 'Understand where my money goes' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: 'Save more consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Within the next month' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();

    // Section 05 Transition -> Commercial & Follow-up
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.screenshot({ path: 'design/previews/survey-commercial.png' });
    await page.getByRole('radio', { name: 'TZS 1,000–2,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: "Yes, I'd be happy to" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('textbox').fill('amina@example.com');
    await page.getByRole('button', { name: 'Continue' }).click();

    await page
      .getByRole('checkbox', {
        name: "I'm happy for the My Steward research team to contact me about future research or testing.",
      })
      .click();
    await page.getByRole('button', { name: 'Complete survey' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you for sharing your experience, Amina.' }),
    ).toBeVisible();
    await page.screenshot({ path: 'design/previews/survey-completion.png' });
  });

  test('Journey B & D — Minimal/Freelancer path (skip optional, no_major_challenge, 1 improvement auto-derived, no follow-up)', async ({
    page,
  }) => {
    await completeOnboardingEnglish(page);

    // Section 01
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "I'd rather not say" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'I work as a freelancer' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.getByRole('checkbox', { name: 'Freelance or contract work' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.getByRole('radio', { name: "It's quite unpredictable" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Section 02
    await page.getByRole('button', { name: 'Continue' }).click();
    await answerFrequencySectionEn(page, 'Never');

    // no_major_challenge skips severity rating!
    await page
      .getByRole('radio', { name: "I don't have a major money challenge right now" })
      .click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByRole('heading', {
        name: 'In the past month, have money challenges led to any of these situations?',
      }),
    ).toBeVisible();

    await page.getByRole('checkbox', { name: 'None of these' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();

    // Section 03
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: "I don't really keep track of it" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "I don't have a particular method" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: 'Nothing really' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I don't feel the need right now" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Section 04 — 1 improvement skips dynamic priority!
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('checkbox', { name: 'Manage irregular income better' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByRole('heading', {
        name: 'When would you ideally like to start improving this part of your financial life?',
      }),
    ).toBeVisible();

    await page.getByRole('radio', { name: 'As soon as possible' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();

    // Section 05 — Not interested in follow-up skips contact & consent!
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "I'd prefer a free service" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Not at the moment' }).click();
    await page.getByRole('button', { name: 'Complete survey' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you for sharing your experience.' }),
    ).toBeVisible();
  });

  test('Journey C — Kiswahili respondent on mobile (390px)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Get started' }).click();
    await page.getByRole('radio', { name: /Kiswahili/i }).click();
    await page.getByRole('button', { name: 'Endelea' }).click();
    await page.getByRole('checkbox', { name: 'Niko tayari kushiriki katika utafiti huu.' }).click();
    await page.getByRole('button', { name: 'Endelea' }).click();
    await page.getByRole('button', { name: 'Ningependa kuruka hatua hii' }).click();
    await page.getByRole('button', { name: 'Tuanze' }).click();

    // Section 01 in Kiswahili
    await page.getByRole('button', { name: 'Endelea' }).click();
    await page.screenshot({ path: 'design/previews/survey-kiswahili.png' });
    await page.getByRole('radio', { name: '18–24' }).click();
    await page.getByRole('button', { name: 'Endelea' }).click();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
