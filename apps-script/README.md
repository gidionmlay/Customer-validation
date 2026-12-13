# My Steward Survey — Google Apps Script Backend

Lightweight serverless submission backend for the **My Steward — Customer Validation Survey** (`1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`).

## Files

- `Code.gs` — `doGet(e)` and `doPost(e)` entrypoints.
- `Config.gs` — Spreadsheet ID, survey version, and worksheet constants (`01`–`04`).
- `Security.gs` — UUID validation, plain-text normalization, contact classification, and `sanitizeForSheets()` formula-injection escaping.
- `Validation.gs` — Server-side canonical catalog validation, conditional consistency, and single-priority derivation.
- `SheetsRepository.gs` — `SpreadsheetApp` access, batch writes (`setValues`), idempotency lookup, and `04 API Audit` logging.
- `Responses.gs` — Action handlers with `LockService.getScriptLock()` concurrency protection.
- `appsscript.json` — V8 runtime manifest (`Asia/Dar_es_Salaam`, `USER_DEPLOYING`, `ANYONE_ANONYMOUS`).

## Deployment Steps

1. Open the **My Steward — Customer Validation Survey** Google Sheet → **Extensions → Apps Script** (or create a standalone Apps Script project).
2. Add the `.gs` files above (`Code.gs`, `Config.gs`, `Security.gs`, `Validation.gs`, `SheetsRepository.gs`, `Responses.gs`) and `appsscript.json`.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Authorize Google Sheets access when prompted.
5. Copy the `/exec` Web App URL (`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`) and set it in the frontend environment:
   ```env
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
   ```
6. Verify:
   - `GET <WEB_APP_URL>?action=health` → `{"ok":true,"status":"available"}`
   - `GET <WEB_APP_URL>?action=config` → `{"ok":true,"surveyId":"my-steward-financial-discovery","surveyVersion":"2.0.0","acceptedLanguages":["en","sw"]}`
