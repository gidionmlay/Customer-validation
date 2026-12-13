# Deployment Guide — My Steward Customer Validation Survey

The Customer Validation Survey uses Google Apps Script as its lightweight server-side submission layer. FastAPI is no longer part of the active survey deployment architecture (`backend/` is deprecated/archived and excluded from deployment).

## 1. Google Apps Script Backend Deployment

1. Open the target workbook: `My Steward — Customer Validation Survey` (`1ETvDkYdlicZSXt394nI8lG3z7eUZAXdfzqE4AR1wjKw`).
2. Open **Extensions → Apps Script** (or create a standalone script in the owning Google account).
3. Copy all files from `apps-script/` into the Apps Script project:
   - `appsscript.json` (enable _Show "appsscript.json" manifest file in editor_ under Project Settings)
   - `Code.gs`
   - `Config.gs`
   - `Security.gs`
   - `Validation.gs`
   - `SheetsRepository.gs`
   - `Responses.gs`
4. Click **Deploy → New deployment**:
   - **Type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Authorize spreadsheet access when prompted and copy the resulting Web App `/exec` URL.

## 2. Frontend Configuration & Build

Set the deployed Web App URL in your frontend environment (`.env.local` or hosting environment variables):

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
VITE_SURVEY_ID=my-steward-financial-discovery
VITE_SURVEY_VERSION=2.0.0
```

Then build the static Vite frontend (`npm run build`) and host `dist/` on any static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages).

## 3. Post-Deployment Verification

1. Verify `GET <VITE_APPS_SCRIPT_URL>?action=health` returns `"ok": true` and `"googleSheets": "available"`.
2. Run the live Playwright check against the deployed `/exec` URL:

```bash
LIVE_SHEETS_E2E=true VITE_APPS_SCRIPT_URL="<YOUR_EXEC_URL>" npx playwright test tests/e2e/live-sheets-e2e.spec.ts
```

3. Confirm new rows appear in `01 Survey Responses`, `02 Survey Answers`, `03 Follow-up Contacts`, and `04 API Audit`, and that `05`–`10` analysis tabs remain untouched by direct writes.
