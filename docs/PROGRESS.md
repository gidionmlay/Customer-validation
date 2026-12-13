# Progress — My Steward Financial Discovery Survey

## Current Development Phase

**Phase 08 — Secure Backend & Google Sheets Integration**

## Completed Tasks

- **Phase 00–07:** Project foundation, design system, layout system, onboarding, question library, complete survey journey, persistence/reconciliation hardening, and motion/interaction refinement.
- **Phase 08:**
  - Built FastAPI + Pydantic v2 backend in `backend/` with `/api/v1/health`, `/api/v1/survey/config`, `/api/v1/survey/responses`, `/api/v1/survey/follow-up`, and dev-only `/api/v1/debug/sheets`.
  - Implemented strict canonical catalog validation aligned with `src/data/questions/questions.ts`, conditional consistency checks, dynamic single-priority derivation, and text/formula-injection protection.
  - Implemented encapsulated Google Sheets v4 adapter (`GoogleSheetsRepository`) and offline `FakeSheetsRepository` supporting dedicated V2 worksheets (`Survey V2 Responses`, `Survey V2 Answers`, `Follow-up Contacts`, `API Audit`) while protecting all historical worksheets.
  - Added idempotent CLI utilities (`initialize_sheets.py`, `reconcile_sheets.py`) and partial-write recovery via `submission_status` (`processing` -> `complete` / `partial`).
  - Integrated centralized frontend API client (`src/services/api/surveyApi.ts`), submission states (`idle`, `submitting`, `submitted`, `already_received`, `retryable_error`, `fatal_error`), separate follow-up retry UX, and bilingual (`en` / `sw`) submission copy.
  - Added backend pytest suite (`backend/tests/`), frontend integration tests (`tests/unit/BackendSubmission.test.tsx`), Playwright E2E tests (`tests/e2e/backend-submission.spec.ts`), and Phase 08 documentation (`docs/BACKEND_ARCHITECTURE.md`, `docs/GOOGLE_SHEETS_INTEGRATION.md`, `docs/API_CONTRACT.md`).

- **Layout & Checkbox Refinements (Post-Phase 08):**
  - Implemented global `AnimatedCheckbox` with SVG tick draw (`180ms`), reduced-motion support, and unlimited multi-selection verification across frontend, backend, and Google Sheets mapping.
  - Replaced production split-screen layouts and decorative illustrations with the unified single-column `BalancedSurveyLayout` (`640px` / `720px` / `840px` inside `960px` shell).

- **Step 07 & Phase 09 (Completed):**
  - Migrated active Google Sheets destination to `My Steward — Customer Validation Survey` (`1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`) with collection tabs `01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, and `04 API Audit`.
  - Populated `10 Question Map` (32 questions), `09 Data Quality` (8 checks), and `05 Research Dashboard` (6 pilot metrics).
  - Completed Phase 09 QA, research neutrality, bilingual parity, conditional logic, security, and production-readiness audits (`PASS WITH CONDITIONS` for controlled pilot).

- **Apps Script Migration (Completed in Code; Pending User Web App Deployment):**
  - The Customer Validation Survey uses Google Apps Script as its lightweight server-side submission layer. FastAPI is no longer part of the active survey deployment architecture (`backend/` preserved as deprecated/archived).
  - Created `apps-script/` (`Code.gs`, `Config.gs`, `Validation.gs`, `SheetsRepository.gs`, `Security.gs`, `Responses.gs`, `appsscript.json`, `README.md`) targeting `My Steward — Customer Validation Survey` (`1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`).
  - Updated `src/config/env.ts`, `.env.example`, `src/services/api/surveyApi.ts`, and unit/E2E tests to use `VITE_APPS_SCRIPT_URL` with `text/plain;charset=utf-8` `{ action, payload }` requests.

## Pending Tasks

- Deploy `apps-script/` as a Google Apps Script Web App (`Execute as: Me`, `Anyone`) in the Google account that owns the spreadsheet and configure `VITE_APPS_SCRIPT_URL` with the resulting `/exec` URL.
- Execute 5–10 participant real-user pilot per `docs/PILOT_TEST_PLAN.md` prior to public launch.

## Blockers

- None.

## Next Phase

**PHASE 09 — QA, Research Validation & Production Readiness**

## Approval Status

**Pending Phase 08 Review & Approval**
