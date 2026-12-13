# QA Baseline — Phase 09

## 1. System Under Test

- **Frontend:** React 19 + TypeScript (strict) + Vite 8 + Tailwind CSS v4 + Motion for React + Zustand + Zod + i18next (`en` / `sw`).
- **Layout Direction:** Centered Editorial Conversational Experience (`BalancedSurveyLayout`, `SurveyShell` max `960px`, zero split layouts or large illustrations in production).
- **Backend:** FastAPI + Pydantic v2 (`extra="forbid"`) + Uvicorn + Google Sheets API v4 (`backend/app/`).
- **Canonical Workbook:** `My Steward — Customer Validation Survey` (`1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`).
  - Collection tabs: `01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, `04 API Audit`.
  - Analysis tabs (untouched by API): `05 Research Dashboard`, `06 Segment Analysis`, `07 Problem Analysis`, `08 Customer Needs`, `09 Data Quality`, `10 Question Map`.

## 2. Baseline Verification Snapshot

- **Frontend:** `format:check`, `typecheck`, `lint`, `vitest` (10 files, 44 tests), `vite build`, and `playwright` (34 passed offline, 1 live-Sheets E2E passed when `LIVE_SHEETS_E2E=true`).
- **Backend:** `pytest` (21 passed), `ruff check`, `ruff format --check`, `mypy app` (28 source files, 0 errors).
- **Production Bundle:** `index` `153.41 kB` (`39.88 kB` gzip), `SurveyFlow` `24.40 kB` (`7.43 kB` gzip), CSS `44.38 kB` (`8.35 kB` gzip), plus split vendor chunks (`react-vendor`, `motion-vendor`, `zod-vendor`, `i18n-vendor`).
- **Dev Route Isolation:** `/design-system`, `/layout-system`, `/question-system`, `/survey-debug`, and `/experience-review` are gated by `import.meta.env.DEV` in `src/app/App.tsx`; backend `/docs`, `/redoc`, `/openapi.json`, and `/api/v1/debug/sheets` are disabled when `APP_ENV=production`.

## 3. Known Baseline Risks to Validate

1. Real-user pilot comprehension and completion time (`5–7 min` target) have not yet been measured with live external participants.
2. Process-local sliding-window rate limiting (`RATE_LIMIT_SURVEY=30/min`) requires reverse-proxy/Redis backing if deployed with multiple worker processes.
3. Google Sheets lacks multi-sheet ACID transactions; partial-write recovery and `reconcile_sheets.py` mitigate this for pilot/validation scale.
