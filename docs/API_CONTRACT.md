# API Contract — My Steward Financial Discovery Survey (`/api/v1`)

All endpoints return JSON and include `X-Request-ID` in response headers.

## 1. `GET /api/v1/health`

Returns service health and Google Sheets dependency status without exposing credentials or raw provider errors.

**200 OK**

```json
{
  "status": "ok",
  "service": "my-steward-survey-api",
  "version": "1.0.0",
  "dependencies": {
    "googleSheets": "available"
  }
}
```

## 2. `GET /api/v1/survey/config`

Returns public server-accepted survey metadata.

**200 OK**

```json
{
  "surveyId": "my-steward-financial-discovery",
  "surveyVersion": "2.0.0",
  "acceptedLanguages": ["en", "sw"]
}
```

## 3. `POST /api/v1/survey/responses`

Validates, normalizes, and stores an anonymized research survey submission. Uses `responseId` (UUID) as the idempotency key.

**Request**

```json
{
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
```

**201 Created** (new submission) / **200 OK** (idempotent duplicate)

```json
{
  "status": "received",
  "responseId": "550e8400-e29b-41d4-a716-446655440000",
  "receivedAt": "2026-12-13T08:36:13.120Z"
}
```

## 4. `POST /api/v1/survey/follow-up`

Stores optional follow-up contact information separately from research responses. Requires `consent: true` and an existing survey submission whose `followup_interest` is not `"no"`.

**Request**

```json
{
  "responseId": "550e8400-e29b-41d4-a716-446655440000",
  "consent": true,
  "consentedAt": "2026-12-13T08:36:10.000Z",
  "contact": "participant@example.com"
}
```

**201 Created** / **200 OK** (`already_received`)

```json
{
  "status": "received",
  "responseId": "550e8400-e29b-41d4-a716-446655440000",
  "receivedAt": "2026-12-13T08:36:14.010Z"
}
```

## 5. Error Model

```json
{
  "error": {
    "code": "INVALID_SURVEY_RESPONSE",
    "message": "Some of the survey information could not be accepted.",
    "requestId": "9f2a1d6c-..."
  }
}
```

| HTTP Status | Meaning                                                                | Retryable? |
| ----------- | ---------------------------------------------------------------------- | ---------- |
| `400`       | Malformed JSON                                                         | No         |
| `409`       | Conflicting state (e.g. follow-up without matching or eligible survey) | No         |
| `413`       | Request body exceeds 64 KB                                             | No         |
| `422`       | Schema, option, consent, timestamp, or conditional validation failure  | No         |
| `429`       | Rate limit exceeded                                                    | Yes        |
| `500`       | Unexpected internal error                                              | Yes        |
| `503`       | Google Sheets temporarily unavailable                                  | Yes        |
