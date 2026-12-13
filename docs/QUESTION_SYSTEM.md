# Question System — My Steward Financial Discovery Survey

## 1. Supported Question Types

Defined as a discriminated union (`SurveyQuestionConfig`) in [src/types/question.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/types/question.ts) and rendered exhaustively by `QuestionRenderer` (`assertNever`):

- `single-choice` — Radio-semantics card list with Arrow-key navigation and optional "Other" input.
- `multiple-choice` — Unlimited checkbox card grid with mutually exclusive option clearing and associated "Other" inputs.
- `short-text` — Single-line text input with `inputMode`, `type`, Unicode, and max-length support.
- `long-text` — Spacious auto-resizing textarea with optional character count and skip action.
- `frequency` — Mobile-first conversational situation prompt paired with the 6-point frequency scale (`never`, `once`, `two_three_times`, `weekly`, `daily_almost_daily`, `not_applicable`).
- `rating` — Configurable numeric scale (default `1–5`) with visible endpoint labels and Arrow-key navigation.
- `income-range` — Sensitive single-choice variation with neutral visual weight and `"I'd rather not say"`.
- `dynamic-choice` — Derives single-choice options from an earlier multiple-choice question's selected IDs while handling empty and single-option states safely.
- `consent` — Explicit, un-preselected affirmative checkbox with optional expandable disclosure and ISO timestamp recording.

## 2. Answer Model & Data Integrity

Defined in [src/types/answer.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/types/answer.ts). Canonical answers store **stable, language-independent IDs** (never translated display labels) so English and Kiswahili responses normalize identically.

## 3. Validation Architecture

Implemented with Zod in [src/schemas/answer.schema.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/schemas/answer.schema.ts) (`validateQuestionAnswer`):

- Driven by question configuration (`required`, `maxLength`, `min`/`max`, `allowOtherText`).
- "Other" text validation applies **only** when that option is currently selected.
- Produces calm, non-judgmental translated error messages in English and Kiswahili.

## 4. Personalization, Translation & Research Integrity

- `QuestionRenderer` resolves `{{name}}` placeholders via `getPersonalizedCopy` with a clean fallback when `preferredName` is empty.
- All options carry comparable visual weight—no preferred-answer highlighting or celebratory/warning colours on financial choices.
- Dev-only showcase available at `/question-system`.
