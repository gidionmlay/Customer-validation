# Production Readiness Checklist — My Steward Financial Discovery Survey

## 1. Environment Variables

### Frontend (public — embedded in bundle)

- `VITE_APP_NAME=My Steward`
- `VITE_SURVEY_VERSION=2.0.0`
- `VITE_DEFAULT_LANGUAGE=en`
- `VITE_API_BASE_URL=https://<api-domain>/api/v1`

### Backend (server-only — never expose publicly)

- `APP_ENV=production` (disables `/docs`, `/redoc`, `/openapi.json`, and `/api/v1/debug/sheets`)
- `SHEETS_MODE=google` (startup refuses `fake` in production)
- `GOOGLE_SHEETS_SPREADSHEET_ID=1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`
- `GOOGLE_SERVICE_ACCOUNT_JSON` or `GOOGLE_SERVICE_ACCOUNT_FILE` (secret manager / mounted read-only file)
- `FRONTEND_ORIGIN=https://<survey-domain>` (explicit HTTPS origin; `*` is forbidden at startup)
- `SURVEY_ID=my-steward-financial-discovery`
- `SURVEY_VERSION=2.0.0`
- `MAX_REQUEST_BODY_BYTES=65536`
- `RATE_LIMIT_SURVEY=30` / `RATE_LIMIT_FOLLOWUP=20` / `RATE_LIMIT_WINDOW_SECONDS=60`

## 2. Infrastructure & Security Controls

- **HTTPS & Security Headers:** Reverse proxy/CDN terminates TLS and sets `Strict-Transport-Security` and `Content-Security-Policy`; FastAPI sets `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Health Checks:** `GET /api/v1/health` returns `200 ok` (`dependencies.googleSheets: "available"`) without exposing secrets.
- **Rate Limiting & Logs:** Pair process-local limiter with reverse-proxy rate limiting for multi-worker deployments. Structured JSON logs contain only `request_id`, `response_id`, `endpoint`, `event`, `status`, `duration_ms`, and `error_code`.
- **Failure & Rollback:** On Sheets outage (`503`), frontend retains participant answers and offers idempotent retry with the same `responseId`. Rollback is reverting the backend/frontend release artifact while preserving `01`–`04` worksheet data.
