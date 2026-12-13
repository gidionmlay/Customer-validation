# Onboarding Flow — My Steward Financial Discovery Survey

## 1. Screen Sequence

1. **Welcome (`welcome`):** Uses `EditorialSplitLayout` + `JourneyGraphic`. Introduces the research calmly, states duration (5–7 minutes) and languages (English & Kiswahili), and offers an optional _"Learn more about this research"_ disclosure.
2. **Language (`language`):** Uses `ConversationalLayout`. Large `SelectionCard` choices for `English` (`en`) and `Kiswahili` (`sw`) without flags. Selecting a language immediately updates all subsequent copy while preserving state.
3. **Participation & Privacy (`privacy`):** Uses `ConversationalLayout` + `BalanceGraphic`. Explains voluntary participation, optional skipping, research-only use, and privacy in plain language, with an expandable _"Read full research information"_ disclosure and an explicit un-preselected consent checkbox.
4. **Preferred Name (`name`):** Uses `EditorialSplitLayout` + `ConnectionGraphic`. Optional first name or nickname input with a 60-character limit, Unicode/apostrophe/hyphen preservation, and an _"I'd rather skip this"_ action.
5. **Personalized Greeting & Ready (`ready`):** Uses `SectionTransitionLayout` + `GrowthGraphic`. Greets the participant via `getPersonalizedCopy` (_"Nice to meet you, {{name}}."_ or _"Thanks for being here."_) and transitions into the survey.

## 2. Personalization & Name Rules

- Handled by `src/utils/name.ts` (`sanitizePreferredName`, `validatePreferredName`) and `src/utils/personalization.ts` (`getPersonalizedCopy`).
- Trims outer whitespace, collapses repeated internal spaces, preserves Unicode, apostrophes, hyphens, and original capitalization.
- Never used as a unique identifier, never logged to console/analytics, and never placed in URL query parameters.

## 3. Consent & Privacy

- `consent.researchConsent` starts `false` and records `consent.consentedAt` (ISO timestamp) when checked.
- `Continue` remains disabled until consent is given.
- Follow-up contact consent is **not** collected during onboarding.
- `useSurveyStore` keeps onboarding state in memory only (no browser storage persistence).

## 4. Analytics Boundary

- `src/services/analytics.ts` (`trackOnboardingEvent`) provides an internal event abstraction (`onboarding_started`, `language_selected`, `research_consent_given`, `preferred_name_added`, `preferred_name_skipped`, `onboarding_completed`) that strips any `preferredName` or PII keys. No external analytics SDK is connected.
