# Backend Architecture — My Steward Financial Discovery Survey

## 1. Overview

The FastAPI backend (`backend/`) is the authoritative ingestion boundary between the public React + Vite survey application and the My Steward Google Sheets research workbook. The frontend never holds Google credentials and never writes directly to Google Sheets.

```text
React + Vite frontend
        |
        | HTTPS / JSON (VITE_API_BASE_URL)
        v
FastAPI backend (/api/v1)
        ├── Request ID & body-size guard (64 KB)
        ├── Explicit CORS middleware
        ├── Sliding-window rate limiter
        ├── Strict Pydantic v2 + canonical catalog validation
        ├── Text normalization & formula-injection protection
        ├── Idempotency & partial-write recovery (responseId UUID)
        ├── Privacy-minimized structured logging & API Audit
        └── Google Sheets repository adapter (google | fake)
                |
                v
Existing My Steward Google Sheets Research Workbook (V2 tabs)
```

## 2. Package Structure

- `backend/app/main.py` — Application factory (`create_app`), middleware, security headers, CORS, error handlers, and production OpenAPI restriction.
- `backend/app/api/v1/routes.py` — Versioned `/api/v1` endpoints.
- `backend/app/core/config.py` — Pydantic Settings configuration and startup guardrails.
- `backend/app/core/errors.py` — Safe public error hierarchy (never exposes stack traces, file paths, or raw Google API errors).
- `backend/app/core/rate_limit.py` — Process-local sliding-window rate limiter.
- `backend/app/core/logging.py` — Privacy-minimized structured JSON logging.
- `backend/app/models/survey_catalog.py` — Server-side canonical question IDs, types, option IDs, exclusive rules, and conditional rules aligned with `src/data/questions/questions.ts`.
- `backend/app/schemas/survey.py` — Strict Pydantic v2 schemas (`extra="forbid"`).
- `backend/app/services/validation.py` — Canonical answer validation, conditional consistency, and dynamic priority derivation.
- `backend/app/services/submission.py` — Idempotent submission orchestration and partial-write recovery.
- `backend/app/integrations/google_sheets/` — Encapsulated Google Sheets v4 client, mapping, schema definitions, and in-memory fake repository.
- `backend/app/scripts/` — Idempotent CLI utilities (`initialize_sheets.py`, `reconcile_sheets.py`).

## 3. Security Controls

- **CORS:** Explicit `FRONTEND_ORIGIN` allowlist (comma-separated). Wildcard `*` is rejected at startup in production. Allowed methods are restricted to `GET`, `POST`, `OPTIONS`.
- **Request Limits:** `MAX_REQUEST_BODY_BYTES=65536` (64 KB) rejects oversized bodies with HTTP `413 PAYLOAD_TOO_LARGE`.
- **Rate Limiting:** Sliding-window limits on `POST /api/v1/survey/responses` (`30/min` default) and `POST /api/v1/survey/follow-up` (`20/min` default), returning `429 RATE_LIMIT_EXCEEDED`. _Limitation:_ process-local in-memory state; multi-worker production deployments should pair this with a reverse-proxy or Redis limiter.
- **Security Headers:** FastAPI sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`. Reverse proxy/CDN owns `Strict-Transport-Security` (HSTS), TLS termination, and `Content-Security-Policy` (CSP).
- **OpenAPI / Debug Isolation:** When `APP_ENV=production`, `/docs`, `/redoc`, `/openapi.json`, and `/api/v1/debug/sheets` are disabled (`404`).
- **Privacy-Safe Logging:** Structured logs record only `request_id`, `response_id`, `endpoint`, `event`, `status`, `duration_ms`, and `error_code`. Participant answers, preferred names, contacts, and credentials are never logged.

## 4. Local Development Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Configure the frontend to point to the local backend:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## 5. Production Configuration Readiness (Not Deployed in Phase 08)

Required production secrets and environment variables:

- `APP_ENV=production`
- `SHEETS_MODE=google`
- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_JSON` (or mounted secret file via `GOOGLE_SERVICE_ACCOUNT_FILE`)
- `FRONTEND_ORIGIN` (exact deployed HTTPS origin)
