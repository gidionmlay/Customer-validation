# Survey Specification — My Steward Financial Discovery Survey

> **Status:** Complete client-side survey journey (Phase 05) and state/persistence hardening (Phase 06) implemented. **Backend API and Google Sheets submission remain scheduled for Phase 08.**

## 1. Research Dimensions

- Respondent segment & financial context (university students, young working professionals, freelancers, self-employed individuals)
- Problem frequency and severity across core financial challenges
- Current coping strategies and tools
- Desired financial support, clarity, and guidance
- Open-ended qualitative context
- Research and optional follow-up consent

## 2. Survey Section Structure

The survey will be configuration-driven (`SurveyDefinition` -> `SurveySection[]` -> `SurveyQuestion`), supporting section-based navigation and progress calculation without hardcoded per-question pages.

## 3. Question Type Requirements

Defined as a discriminated union in `src/types/survey.ts`:

- `single_choice`
- `multiple_choice`
- `short_text`
- `long_text`
- `frequency_assessment`
- `rating_scale`
- `dynamic_options`
- `conditional`
- `consent`

## 4. Personalization

- The first question will ask: _"First things first, what should we call you?"_
- Respondents may provide a first name or nickname, or skip the question.
- The preferred name is stored in `useSurveyStore` (`preferredName`), used naturally at selected moments with generic fallback wording when omitted, never overused, and preserved when switching between English and Kiswahili.

## 5. Unlimited Multiple Selections

- Multiple-choice questions must allow respondents to select as many relevant answers as they want—**no arbitrary maximum of 3 selections**.
- Where prioritization is needed, a subsequent `dynamic_options` single-choice question will dynamically present the respondent's previous selections (e.g., _"Of everything you've selected, which one would make the biggest difference in your life right now?"_).
- Supports exclusive options (`isExclusive`, e.g., _"None of these"_) and conditional _"Other"_ text inputs (`requiresOtherText`).

## 6. Conditional Branching

- Questions support optional `QuestionCondition` rules (`equals`, `not_equals`, `includes`, `not_includes`, `is_answered`) evaluated against prior answers.

## 7. Consent Requirements

- Explicit research consent and optional follow-up consent (`SurveyConsent`).
- Identifiable follow-up contact information must be separated from anonymized research response data.

## 8. Data Integrity Principles

- Stable, language-independent `QuestionId` and `OptionId` identifiers.
- Survey version (`surveyVersion`) recorded on every response.
- Start (`startedAt`) and completion (`completedAt`) timestamps tracked.
- Server-side validation, duplicate submission protection, and rate limiting enforced by the future backend API.
