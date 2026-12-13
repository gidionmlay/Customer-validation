import { expect, test, type Page } from '@playwright/test';

async function startSurveyAndReachSection01(page: Page, name = 'Amina') {
  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: "I'm happy to take part in this research." }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Preferred first name').fill(name);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: "Let's begin" }).click();
  // Advance past Section 01 transition
  await page.getByRole('button', { name: 'Continue' }).click();
}

test.describe('Phase 06 Persistence, Resume & Reconciliation E2E', () => {
  test('Scenario A — Resume after answering 8 questions and reloading browser', async ({
    page,
  }) => {
    await startSurveyAndReachSection01(page, 'Amina');

    // Answer 6 questions in Section 01
    await page.getByRole('radio', { name: '25–34' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: "I'm employed" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('textbox').fill('Arusha');
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('checkbox', { name: 'Salary' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: 'TZS 500,000–999,999' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: 'Most of the time' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Section 02 Transition -> answer 2 frequency questions (total 8 answered)
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Once' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: '2–3 times' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Current question is 3rd frequency item ("Found it difficult to save")
    await expect(page.getByText('Found it difficult to save')).toBeVisible();
    // Verify URL contains no sensitive query/hash parameters
    expect(page.url()).not.toContain('?');
    expect(page.url()).not.toContain('#');

    // Reload browser
    await page.reload();

    // Resume dialog appears with personalized greeting
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Welcome back, Amina.' })).toBeVisible();

    await dialog.getByRole('button', { name: 'Continue' }).click();
    await expect(dialog).toBeHidden();

    // Restored at exact 9th question
    await expect(page.getByText('Found it difficult to save')).toBeVisible();

    // Browser Back returns cleanly to previous answered question with answer preserved
    await page.goBack();
    await expect(page.getByText("Bought something I hadn't planned for")).toBeVisible();
    await expect(page.getByRole('radio', { name: '2–3 times' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('Scenario B — Start again clears persisted answers after confirmation', async ({ page }) => {
    await startSurveyAndReachSection01(page, 'Amina');

    await page.getByRole('radio', { name: '18–24' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.reload();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Start again' }).click();

    // Confirmation prompt appears because substantial progress exists
    await expect(page.getByRole('heading', { name: 'Start again?' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Start again' }).click();

    await expect(
      page.getByRole('heading', { name: 'Everyone has a different relationship with money.' }),
    ).toBeVisible();

    const storedAfterReset = await page.evaluate(() =>
      window.sessionStorage.getItem('my_steward_survey_session_v1'),
    );
    expect(storedAfterReset).toBeNull();
  });

  test('Scenario C — Branch reconciliation removes hidden follow-up contact from payload', async ({
    page,
  }) => {
    // Seed student scenario via /survey-debug to jump directly to Section 04/05
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();

    await page.goto('/');
    // Dismiss resume dialog
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    // Answer remaining Section 04 questions
    await page.getByRole('radio', { name: 'Save more consistently' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: 'Within the next month' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Skip for now' }).click();

    // Section 05 Transition -> Commercial -> Follow-up = Yes -> Contact
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('radio', { name: "No, I haven't" }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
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

    // Go back twice to followup_interest and change to "Not at the moment"
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('radio', { name: 'Not at the moment' }).click();

    // Inspect /survey-debug to verify followUpContact is null and invalidated
    await page.goto('/survey-debug');
    await expect(page.getByText('followup_contact: hidden')).toBeVisible();
    await expect(page.getByText('"followUpContact": null')).toBeVisible();
  });

  test('Scenario D — Dynamic priority clears when chosen option is deselected', async ({
    page,
  }) => {
    await page.goto('/survey-debug');
    await page.getByRole('button', { name: 'Seed student scenario' }).click();

    await page.goto('/');
    await page.getByRole('dialog').getByRole('button', { name: 'Continue' }).click();

    // Currently on needs_primary_priority -> go back to needs_desired_improvements
    await page.getByRole('button', { name: 'Back' }).click();

    // Select 2 more so 4 total are selected: save_consistently, understand_spending, reduce_debt, less_stress
    await page.getByRole('checkbox', { name: 'Manage or reduce debt' }).click();
    await page.getByRole('checkbox', { name: 'Feel less stressed about money' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Choose "Manage or reduce debt" as priority
    const reduceDebtRadio = page.getByRole('radio', { name: 'Manage or reduce debt' });
    await reduceDebtRadio.click();
    await expect(reduceDebtRadio).toHaveAttribute('aria-checked', 'true');

    // Go back and deselect "Manage or reduce debt"
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('checkbox', { name: 'Manage or reduce debt' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Priority is cleared and "Manage or reduce debt" is no longer an option
    await expect(page.getByRole('radio', { name: 'Manage or reduce debt' })).toHaveCount(0);
    for (const remaining of [
      'Save more consistently',
      'Understand where my money goes',
      'Feel less stressed about money',
    ]) {
      await expect(page.getByRole('radio', { name: remaining })).toHaveAttribute(
        'aria-checked',
        'false',
      );
    }
  });

  test('Scenario E — Language switch preserves answers and progress across mobile viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await startSurveyAndReachSection01(page, 'Amina');

    await page.getByRole('radio', { name: '25–34' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await page.getByRole('radio', { name: 'I work as a freelancer' }).click();

    // Switch to Kiswahili mid-question
    await page.getByRole('button', { name: 'sw' }).click();

    // Question switches to Kiswahili while selection remains checked
    await expect(
      page.getByRole('heading', {
        name: 'Ni kipi kinaelezea vizuri zaidi kile unachofanya kwa sasa?',
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('radio', { name: 'Ninafanya kazi huru (freelancer)' }),
    ).toHaveAttribute('aria-checked', 'true');

    // Reload in Kiswahili on mobile -> Resume modal in Kiswahili with zero overflow
    await page.reload();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Karibu tena, Amina.' })).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    await dialog.getByRole('button', { name: 'Endelea' }).click();
    await expect(
      page.getByRole('radio', { name: 'Ninafanya kazi huru (freelancer)' }),
    ).toHaveAttribute('aria-checked', 'true');
  });
});
