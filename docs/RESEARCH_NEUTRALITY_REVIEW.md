# Research Neutrality & Bilingual Review — Phase 09

## 1. Research Neutrality Audit

All 32 production questions (30 research + 2 separated follow-up contact/consent) and all onboarding screens were reviewed for leading wording, implied preferred answers, shame/judgmental framing, financial-status assumptions, and product promotion.

| Area                                                                                                                                 | Classification | Notes                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome & Privacy Onboarding                                                                                                         | **Clear**      | Explicitly states there are no right or wrong answers and no product is being sold.                                                                                                |
| Section 01 (`profile_*`)                                                                                                             | **Clear**      | Uses neutral, non-stigmatizing wording ("What best describes what you're doing at the moment?"), optional location, and `"I'd rather not say"` on age and monthly money range.     |
| Section 02 (`experience_frequency_30d_*`, `experience_primary_challenge*`, `experience_consequences_30d`, `experience_recent_story`) | **Clear**      | Includes `"Not applicable"`, `"I don't have a major money challenge right now"`, and `"None of these"` so respondents are never forced to report problems they do not have.        |
| Section 03 (`behaviour_*`)                                                                                                           | **Clear**      | Acknowledges informal tracking (`in_head`, `notebook`) and `"I don't really keep track of it"` neutrally without assuming everyone uses apps.                                      |
| Section 04 (`needs_*`)                                                                                                               | **Clear**      | Frames improvements around participant goals (`needs_desired_improvements` unlimited selection) and lets the respondent pick their own `needs_primary_priority`.                   |
| Section 05 (`commercial_*`, `followup_*`)                                                                                            | **Clear**      | Asks about past spending on financial support and willingness-to-pay (`"Prefer free"`, `"Depends on how helpful it is"`, `"Not interested"`) without pitching My Steward features. |

## 2. Financial Capacity vs. Capability Distinction

Verified that the survey explicitly separates **financial capacity** constraints from **financial capability** behaviors:

- **Capacity options:** `insufficient_income`, `unpredictable_income`, `unexpected_expenses`, `ran_out_before_next_income`, `increase_income`, `manage_irregular_income`.
- **Capability options:** `understanding_spending`, `unnecessary_spending`, `consistent_saving`, `difficulty_following_plan`, `financial_decisions`, `too_much_effort`, `forget_to_track`, `lack_guidance`.
- Neither question wording nor helper copy reduces low-income/irregular-income challenges to "bad budgeting."

## 3. English & Kiswahili Bilingual Parity

Automated parity check confirmed **0 missing translations** across all 30 research questions, 9 frequency items, and all option IDs:

- **English:** Conversational, plain-language, consistent multi-select instructions (`"Choose everything that applies."`, `"Choose everything that feels relevant."`, `"Choose everything that matters to you."`).
- **Kiswahili:** Natural Tanzanian Kiswahili (`"Chagua yote yanayokuhusu."`, `"Chagua yote yanayoendana na hali yako."`, `"Chagua yote yaliyo muhimu kwako."`) with identical canonical option IDs, branching rules, and required flags.
