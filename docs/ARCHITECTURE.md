# Architecture — My Steward Financial Discovery Survey

## 1. Technology Stack

| Layer                    | Technology                                      | Purpose                                               |
| ------------------------ | ----------------------------------------------- | ----------------------------------------------------- |
| Build tool               | Vite `8.4.0`                                    | Fast development server and production bundling       |
| UI library               | React `19.3.1`                                  | Component-driven user interface                       |
| Language                 | TypeScript `5.9.3` (strict mode)                | Static type safety across app and tests               |
| Styling                  | Tailwind CSS `4.3.5` (`@tailwindcss/vite`)      | Utility-first styling and design token integration    |
| Animation                | Motion for React (`motion` `15.0.2`)            | Accessible, spring-driven editorial transitions       |
| Icons                    | Lucide React `1.91.0`                           | Consistent vector iconography                         |
| State                    | Zustand `5.1.0`                                 | Lightweight client state without boilerplate          |
| Validation               | Zod `4.6.7` + React Hook Form `7.93.0`          | Schema validation and form handling where appropriate |
| i18n                     | `i18next` `27.2.12` + `react-i18next` `18.0.3`  | English (`en`) and Kiswahili (`sw`) localization      |
| Linting & Formatting     | ESLint `10.17.0` + Prettier `3.10.2`            | Code quality and consistent formatting                |
| Unit & Component Testing | Vitest `5.1.2` + React Testing Library `16.3.3` | Fast DOM-based component and logic tests              |
| E2E Testing              | Playwright `1.66.0`                             | Cross-browser end-to-end verification                 |

## 2. Folder Structure

```text
my-steward-survey/
├── public/
│   ├── brand/            # Brand logos and favicons (future)
│   ├── fonts/            # Self-hosted font assets if needed
│   └── illustrations/    # Editorial illustrations (future)
├── src/
│   ├── app/              # Application shell and root providers
│   ├── assets/           # Imported static assets
│   ├── components/       # Shared ui/, layout/, survey/, motion/ components
│   ├── features/         # Feature modules: onboarding/, survey/, completion/
│   ├── config/           # Environment and i18n configuration
│   ├── constants/        # Brand and domain constants
│   ├── data/questions/   # Configuration-driven survey definitions (future)
│   ├── hooks/            # Custom React hooks
│   ├── stores/           # Zustand state stores
│   ├── services/         # Backend API service boundaries
│   ├── schemas/          # Zod validation schemas (future)
│   ├── types/            # TypeScript data contracts
│   ├── locales/          # Translation JSON resources (en/, sw/)
│   ├── styles/           # Global CSS and Tailwind v4 entry
│   ├── test/             # Vitest setup
│   ├── utils/            # Pure utility functions
│   └── main.tsx          # Application entry point
├── design/               # Design documentation, foundations, previews
├── docs/                 # Project documentation
├── tests/
│   ├── unit/             # Vitest unit and component tests
│   └── e2e/              # Playwright end-to-end tests
├── .env.example          # Non-sensitive public environment placeholders
├── vite.config.ts        # Vite + Tailwind v4 + @/ alias
├── vitest.config.ts      # Vitest configuration merging vite.config.ts
└── playwright.config.ts  # Playwright E2E configuration
```

## 3. Component Architecture

- **Separation of concerns:** Presentation components (`components/ui`, `components/layout`, `components/survey`) remain decoupled from Zustand store mutations and API calls.
- **Feature modules:** `features/onboarding`, `features/survey`, and `features/completion` will orchestrate user flows using shared components and hooks.
- **Motion wrapper:** `MotionConfig reducedMotion="user"` is configured at the root in `AppProviders.tsx` to respect user accessibility preferences globally.

## 4. State Management Strategy

- **Zustand (`src/stores/surveyStore.ts`):** Holds active session state (`responseId`, `surveyId`, `surveyVersion`, `preferredName`, `language`, `currentSectionId`, `currentQuestionId`, `currentSurveyStepId`, `surveyAnswers`, `navigationHistory`, `skippedQuestionIds`, `consent`, `persistenceStatus`, `startedAt`, `lastUpdatedAt`, `completedAt`).
- **Session-only persistence (Phase 06):** Active session progress is persisted to `window.sessionStorage` (`PERSISTENCE_VERSION = 1`) with Zod schema validation on hydration, conditional/dynamic answer reconciliation, and automatic tab-close expiry. `localStorage` is not used so financial reflections are not retained indefinitely on shared devices. See [STATE_AND_PERSISTENCE.md](STATE_AND_PERSISTENCE.md).

## 5. Internationalization Approach

- `i18next` and `react-i18next` configured in `src/config/i18n.ts`.
- Supported languages: English (`en`, fallback) and Kiswahili (`sw`).
- Translation resources are centralized under `src/locales/en/` and `src/locales/sw/` with UTF-8 encoding.
- Question IDs (`QuestionId`) and option IDs (`OptionId`) are stable and language-independent so analytics remain consistent regardless of respondent language.

## 6. Backend Submission Architecture (Google Apps Script)

The Customer Validation Survey uses Google Apps Script as its lightweight server-side submission layer. FastAPI is no longer part of the active survey deployment architecture (`backend/` is preserved only as a deprecated/archived historical reference).

```text
React Survey (Browser)
    │
    │ HTTPS POST (text/plain;charset=utf-8 JSON envelope, VITE_APPS_SCRIPT_URL)
    ▼
Google Apps Script Web App (apps-script/)
    │
    │ LockService, UUID/schema/catalog validation, formula escaping, idempotency
    ▼
SpreadsheetApp -> My Steward — Customer Validation Survey
    │
    ▼
01 Survey Responses / 02 Survey Answers / 03 Follow-up Contacts / 04 API Audit
```

- `src/services/api/surveyApi.ts` and `src/services/surveySubmission.ts` define the frontend submission boundary.
- `apps-script/` contains the active server-side Google Apps Script modules (`Code.gs`, `Config.gs`, `Validation.gs`, `SheetsRepository.gs`, `Security.gs`, `Responses.gs`).
- `backend/` (FastAPI) is deprecated/archived and excluded from active deployment.

## 7. Data Flow

1. Survey definition (`SurveyDefinition`) drives section and question rendering.
2. User interactions update `useSurveyStore` and pass Zod validation before advancing.
3. On completion, `SurveyResponse` is validated and handed off to `surveySubmissionService.submitResponse()`.

## 8. Security Considerations

- **Public environment variables:** All `VITE_*` variables are bundled into client JavaScript and are publicly readable. Never place API keys, Google service account credentials, or secrets in `.env` or `VITE_*` variables.
- **No direct spreadsheet writes:** The browser must never write directly to Google Sheets.
- **Data separation:** Identifiable follow-up contact details must be separated from anonymized research responses at submission/storage time.
