# Complete Survey Journey — My Steward Financial Discovery Survey

## 1. Section Sequence

| Section | Title                                                         |            Questions |                                  Conditional Items |
| ------- | ------------------------------------------------------------- | -------------------: | -------------------------------------------------: |
| `00`    | Welcome & Onboarding                                          |              5 steps |                                                  — |
| `01`    | Getting to know you (`section_01_profile`)                    |                    6 |                                                  0 |
| `02`    | Your everyday experience with money (`section_02_experience`) | 13 (9 frequency + 4) |        1 (`experience_primary_challenge_severity`) |
| `03`    | What you've tried so far (`section_03_behaviours`)            |                    4 |                                                  0 |
| `04`    | Looking ahead (`section_04_needs`)                            |                    4 |                       1 (`needs_primary_priority`) |
| `05`    | Finding better support (`section_05_support`)                 |                    5 | 2 (`followup_contact`, `followup_contact_consent`) |
| `06`    | Completion (`SurveyCompletion`)                               |                    — |                                                  — |

## 2. Conditional Logic & Derived Answers

Evaluated declaratively via `evaluateCondition` and `getDerivedAnswers` in [surveyEngine.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/utils/surveyEngine.ts):

1. `experience_primary_challenge_severity` is shown only when `experience_primary_challenge !== 'no_major_challenge'`.
2. `needs_primary_priority` (`dynamic-choice`) is shown only when `needs_desired_improvements` has **2 or more** selections. When exactly **1** improvement is selected, `needs_primary_priority` is automatically derived and marked `derived: true`.
3. `followup_contact` and `followup_contact_consent` are shown only when `followup_interest` is `'yes'` or `'maybe'`.

## 3. Progress Calculation Model

`calculateSurveyProgress(visibleQuestions, currentStepId, answers)` computes progress across **visible eligible questions** (`(currentQuestionIndex + 1) / visibleQuestions.length * 100`), preventing unexpected backward jumps when conditional branches are evaluated.

## 4. Personalization & Language Behaviour

- Preferred name is used sparingly: post-onboarding greeting, Section 04 transition (`"{{name}}, let's look at what you'd like to improve."`), and completion heading.
- English (`en`) and Tanzanian Kiswahili (`sw`) translations live in `src/locales/*/survey.json`, while all stored answers use stable, language-independent IDs.

## 5. Contact Data Separation & Dev Inspector

`buildSubmissionPayload` separates `researchResponse` (anonymized answers, version, language, timestamps) from `followUpContact` (stored only if `followUpConsent === true` and contact text is present). Developers can inspect live state and the generated payload at `/survey-debug`.
