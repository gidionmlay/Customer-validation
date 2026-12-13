# API Contract — My Steward Financial Discovery Survey (Google Apps Script Web App)

> **Migration Note:** The Customer Validation Survey uses Google Apps Script as its lightweight server-side submission layer. FastAPI is no longer part of the active survey deployment architecture (`backend/` is deprecated/archived).

All requests go to the deployed Apps Script Web App URL (`VITE_APPS_SCRIPT_URL`).

- **POST requests** use `Content-Type: text/plain;charset=utf-8` with a JSON string body `{ "action": "...", "payload": { ... } }` so browser cross-origin calls remain simple requests without CORS preflight failures.
- **GET requests** accept `?action=health` or `?action=config`.

## 1. `GET ?action=health`

Returns service health and workbook availability without exposing credentials or raw provider errors.

**Response (`200 OK`)**

```json
{
  "ok": true,
  "status": "ok",
  "service": "my-steward-survey-apps-script",
  "version": "1.0.0",
  "dependencies": {
    "googleSheets": "available"
  }
}
```

## 2. `GET ?action=config`

Returns public server-accepted survey metadata.

**Response (`200 OK`)**

```json
{
  "ok": true,
  "surveyId": "my-steward-financial-discovery",
  "surveyVersion": "2.0.0",
  "acceptedLanguages": ["en", "sw"]
}
```

## 3. `POST` (`action: "submit_response"`)

Validates, normalizes, and stores an anonymized research survey submission under `LockService.getScriptLock()`. Uses `responseId` (UUID) as the idempotency key.

**Request**

```json
{
  "action": "submit_response",
  "payload": {
    "responseId": "550e8400-e29b-41d4-a716-446655440000",
    "surveyId": "my-steward-financial-discovery",
    "surveyVersion": "2.0.0",
    "language": "en",
    "researchConsent": true,
    "consentedAt": "2026-12-13T08:30:00.000Z",
    "preferredNamePresent": true,
    "startedAt": "2026-12-13T08:30:00.000Z",
    "completedAt": "2026-12-13T08:36:12.000Z",
    "answers": {
      "profile_age_group": "25_34",
      "profile_current_activity": "student",
      "profile_income_sources": ["student_allowance", "family_support"],
      "needs_desired_improvements": ["save_consistently", "understand_spending"],
      "needs_primary_priority": "save_consistently",
      "followup_interest": "yes"
    }
  }
}
```

**Response (`received` or `already_received`)**

```json
{
  "ok": true,
  "status": "received",
  "responseId": "550e8400-e29b-41d4-a716-446655440000",
  "receivedAt": "2026-12-13T08:36:13.120Z"
}
```

## 4. `POST` (`action: "submit_followup"`)

Stores optional follow-up contact information separately in `03 Follow-up Contacts`. Requires `contactConsent: true` (or `consent: true`) and an existing survey submission whose `followup_interest` is not `"no"`.

**Request**

```json
{
  "action": "submit_followup",
  "payload": {
    "responseId": "550e8400-e29b-41d4-a716-446655440000",
    "contactConsent": true,
    "consentedAt": "2026-12-13T08:36:10.000Z",
    "contact": "participant@example.com"
  }
}
```

**Response (`received` or `already_received`)**

```json
{
  "ok": true,
  "status": "received",
  "responseId": "550e8400-e29b-41d4-a716-446655440000",
  "receivedAt": "2026-12-13T08:36:14.010Z"
}
```

## 5. Application-Level Status & Error Model

Because Apps Script `ContentService` returns HTTP `200 OK` for handled JSON responses, errors are represented cleanly in the JSON envelope:

```json
{
  "ok": false,
  "status": "validation_error",
  "error": "INVALID_SURVEY_RESPONSE",
  "message": "Some of the survey information could not be accepted.",
  "requestId": "9f2a1d6c-..."
}
```

| Status             | Meaning                                                                | Retryable? |
| ------------------ | ---------------------------------------------------------------------- | ---------- |
| `received`         | New submission or follow-up stored successfully                        | N/A        |
| `already_received` | Idempotent duplicate (or repaired partial write)                       | N/A        |
| `consent_required` | Missing explicit `researchConsent` or `contactConsent`                 | No         |
| `validation_error` | Malformed JSON, unknown question/option, or conditional/schema failure | No         |
| `temporary_error`  | Lock timeout or transient Google Sheets / SpreadsheetApp failure       | Yes        |
