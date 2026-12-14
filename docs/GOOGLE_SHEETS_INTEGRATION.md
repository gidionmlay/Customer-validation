# Google Sheets Integration — My Steward Financial Discovery Survey

## 1. Workbook & Historical Compatibility

The backend writes exclusively to the dedicated **My Steward — Customer Validation Survey** workbook (`01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, `04 API Audit`). Downstream analysis tabs (`05 Research Dashboard`, `06 Segment Analysis`, `07 Problem Analysis`, `08 Customer Needs`, `09 Data Quality`, `10 Question Map`) and the legacy `Steward Survey Responses` workbook are never modified.

## 2. Collection Worksheet Structure

### `01 Survey Responses` (one row per completed survey)

`response_id`, `survey_id`, `survey_version`, `language`, `started_at`, `completed_at`, `received_at`, `duration_seconds`, `research_consent`, `preferred_name_present`, `age_group`, `current_activity`, `location`, `income_predictability`, `primary_challenge`, `challenge_severity`, `primary_priority`, `followup_interest`, `submission_status`, `referral_source`

`referral_source` is captured once when a session starts and restored with that session. Accepted values are `student`, `steward-companion`, and `direct`. The research dashboard counts only `complete` rows for each source and shows older blank values as `unattributed_historical_completed`.

- Never stores `preferredName` (only `preferred_name_present = TRUE/FALSE`).
- Never stores email addresses or phone numbers.

### `02 Survey Answers` (long-format analytical table)

`response_id`, `survey_version`, `question_id`, `answer_type`, `answer_value`, `answer_index`, `source`, `created_at`

- Multiple-choice questions expand to one row per selected option (`answer_index` 1..N).
- Custom "Other" entries are stored as `<question_id>__other:<option_id>` (`answer_type = other-text`).
- Auto-derived answers (e.g. single-selection `needs_primary_priority`) are marked `source = derived`.

### `03 Follow-up Contacts` (restricted, separated PII sheet)

`response_id`, `contact`, `contact_type`, `contact_consent`, `consented_at`, `created_at`, `contact_status`

- Access to this tab should be restricted separately from research analysts who only need anonymized `01 Survey Responses` and `02 Survey Answers`.

### `04 API Audit` (privacy-minimized operational log)

`request_id`, `response_id`, `endpoint`, `event`, `status`, `received_at`, `processing_ms`, `error_code`

## 3. Execution & Authentication Boundary

- The Customer Validation Survey uses Google Apps Script (`apps-script/`) as its lightweight server-side submission layer. FastAPI (`backend/`) is no longer part of the active survey deployment architecture.
- The Apps Script Web App executes as the deploying Google account (`Execute as: Me`) with `SpreadsheetApp.openById('1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw')`, so no service-account JSON or OAuth secrets are ever shipped to or exposed in the browser.

## 4. Formula Injection Protection

Every user-entered text cell (`profile_location`, `experience_recent_story`, `needs_financial_wellbeing_meaning`, `other-text`, and `contact`) is prefixed with a leading single quote (`'`) via `sanitizeForSheets()` if it starts with `=`, `+`, `-`, `@`, tab, or CR.

## 5. Sheet & Header Verification

- `apps-script/SheetsRepository.gs` retrieves `01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, and `04 API Audit` by exact name and fails safely if any required worksheet is missing.
- Analysis tabs (`05`–`10`) and the historical `Steward Survey Responses` workbook are never modified.

## 6. Idempotency, Concurrency & Partial-Write Recovery

Google Sheets is not a transactional database. To mitigate concurrent submissions and partial writes between `01 Survey Responses` and `02 Survey Answers`:

1. `Responses.gs` acquires `LockService.getScriptLock()` (`waitLock(15000)`) around duplicate checking and writes.
2. Summary row is appended with `submission_status = "processing"`.
3. Answer rows are batch-written in a single `range.setValues(rows)` call.
4. Summary row status is updated to `"complete"` (or `"partial"` if answer write fails before returning `temporary_error`).
5. Retrying with the same `responseId` detects the `"partial"` summary row, appends missing answer rows if absent, updates status to `"complete"`, and returns `already_received` without duplicating the summary row.

_Scalability note:_ Sheet-based `response_id` lookup is suitable for initial validation research volume. For high-concurrency production scale, place a transactional datastore (e.g. PostgreSQL) ahead of Google Sheets.
