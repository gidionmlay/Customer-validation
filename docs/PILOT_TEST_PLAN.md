# Pilot Test Plan — My Steward Financial Discovery Survey

## 1. Objective & Scope

Conduct a controlled usability and research-comprehension pilot before full public launch. The pilot validates real-world comprehension, bilingual naturalness, mobile ergonomics, and end-to-end Google Sheets collection integrity—not statistical market conclusions.

## 2. Target Participants

- **Sample size:** 5–10 real participants.
- **Segment representation:**
  - 2–3 university students
  - 2–3 employed young professionals
  - 2–4 freelancers or self-employed individuals
- **Languages:** Mix of English (`en`) and Kiswahili (`sw`) respondents on mobile and desktop.

## 3. Observation Protocol

- Do **not** alter participant answers or coach them during completion.
- Measure actual completion time (`minimum`, `median`, `maximum`) against the `5–7 minutes` estimate.
- After completion, ask:
  1. Was any question unclear?
  2. Did any question feel repetitive?
  3. Did anything feel too personal?
  4. Did you understand when multiple answers could be selected?
  5. Did the progress feel clear?
  6. Was the survey too long?
  7. Did anything make you want to stop?
  8. Was the English/Kiswahili wording natural?

## 4. Comprehension Checks (Post-Survey)

Ask participants what they understood by:

- Income predictability (`profile_income_predictability`)
- Primary challenge (`experience_primary_challenge`) & severity (`experience_primary_challenge_severity`)
- Desired improvements (`needs_desired_improvements`) & primary priority (`needs_primary_priority`)
- Willingness to pay (`commercial_monthly_price`) & follow-up interest (`followup_interest`)

## 5. Issue Classification & Exit Criteria

Classify any observed issues under: `Comprehension`, `Interaction`, `Layout`, `Translation`, `Privacy concern`, `Survey length`, or `Technical`.

- **Exit gate:** Zero Blocker/Critical issues, verified completion time and comprehension, and `reconcile_sheets.py` returning zero anomalies before public launch approval.
