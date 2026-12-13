# Google Sheets Integration — My Steward Financial Discovery Survey

## 1. Workbook & Historical Compatibility

The backend writes exclusively to the dedicated **My Steward — Customer Validation Survey** workbook (`01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, `04 API Audit`). Downstream analysis tabs (`05 Research Dashboard`, `06 Segment Analysis`, `07 Problem Analysis`, `08 Customer Needs`, `09 Data Quality`, `10 Question Map`) and the legacy `Steward Survey Responses` workbook are never modified.

## 2. Collection Worksheet Structure

### `01 Survey Responses` (one row per completed survey)

`response_id`, `survey_id`, `survey_version`, `language`, `started_at`, `completed_at`, `received_at`, `duration_seconds`, `research_consent`, `preferred_name_present`, `age_group`, `current_activity`, `location`, `income_predictability`, `primary_challenge`, `challenge_severity`, `primary_priority`, `followup_interest`, `submission_status`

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

## 3. Authentication & Credentials

- Uses server-side Google Service Account credentials (`GOOGLE_SERVICE_ACCOUNT_JSON` or `GOOGLE_SERVICE_ACCOUNT_FILE`) scoped to `https://www.googleapis.com/auth/spreadsheets`.
- Share the target spreadsheet with the service account email with Editor permission only.
- Never commit service account JSON files or embed credentials in frontend bundles.

## 4. Formula Injection Protection

Every user-entered text cell (`profile_location`, `experience_recent_story`, `needs_financial_wellbeing_meaning`, `other-text`, and `contact`) is:

1. Prefixed with a leading single quote (`'`) if it starts with `=`, `+`, `-`, `@`, tab, or CR.
2. Appended using Google Sheets API `valueInputOption="RAW"` as defense-in-depth.

## 5. Initialization & Header Verification

Run the idempotent initialization script before enabling live traffic:

```bash
cd backend
.venv/bin/python -m app.scripts.initialize_sheets
```

- Creates missing V2 worksheets and headers without touching existing historical sheets.
- Safe to run repeatedly.
- `verify_headers()` fails safely with `SheetsConfigurationError` if required headers are missing or mismatched.

## 6. Idempotency, Partial-Write Risk & Reconciliation

Google Sheets is not a transactional database. To mitigate partial writes between `01 Survey Responses` and `02 Survey Answers`:

1. Summary row is appended with `submission_status = "processing"`.
2. Answer rows are batch-appended in a single API call.
3. Summary row status is updated to `"complete"` (or `"partial"` if answer write fails before returning HTTP `503`).
4. Retrying with the same `responseId` detects the `"partial"` summary row, appends missing answer rows if absent, updates status to `"complete"`, and returns `200 already_received` without duplicating the summary row.
5. Run `.venv/bin/python -m app.scripts.reconcile_sheets` periodically to detect orphaned or incomplete rows.

_Scalability note:_ Sheet-based `response_id` lookup is suitable for initial validation research volume. For high-concurrency production scale, place a transactional datastore (e.g. PostgreSQL) ahead of Google Sheets.
