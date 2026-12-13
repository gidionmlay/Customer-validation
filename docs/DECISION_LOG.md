# Decision Log — My Steward Financial Discovery Survey

## Approved Decisions

1. **Vite 8 + React 19 + TypeScript 5.9 + Tailwind CSS v4 (`@tailwindcss/vite`)**
   - Uses the modern `@tailwindcss/vite` plugin and `@import 'tailwindcss';` without legacy PostCSS/Tailwind v3 config files.
2. **TypeScript `^5.9.3` instead of `~7.0.2` (from Vite starter)**
   - `create-vite@9.4.0` scaffolded `typescript@~7.0.2`, which conflicted with `typescript-eslint@8.75.0` (`peer typescript >=4.8.4 <6.1.0`). Pinning `typescript@^5.9.3` resolves the peer dependency cleanly with strict mode enabled.
3. **ESLint 10 Flat Config + Prettier**
   - Replaced the starter `oxlint` setup with ESLint (`eslint.config.js`) and Prettier (`.prettierrc`) to match approved quality standards.
4. **Separate `vitest.config.ts` merging `vite.config.ts`**
   - Keeps `vite.config.ts` clean of Vitest type augmentations while sharing the `@/` alias and React/Tailwind plugins.
5. **No default browser storage persistence for survey answers**
   - `useSurveyStore` keeps sensitive financial responses in memory only during Phase 00; persistence/retention requires explicit approval in a later phase.
6. **Discriminated union for `SurveyQuestion`**
   - Ensures compile-time type safety across all 9 planned question types in `src/types/survey.ts`.
7. **Three-layer CSS token architecture bridged to Tailwind v4 `@theme` (Phase 01)**
   - Keeps `src/styles/tokens.css` as the single source of truth while exposing semantic utility tokens to Tailwind CSS v4.
8. **Dev-only `/design-system` showcase guarded by `import.meta.env.DEV` (Phase 01)**
   - Lazy-loaded in development mode so designers and developers can inspect all components without bundling the showcase into production.
9. **External Google Fonts with system fallbacks (Phase 01)**
   - `Plus Jakarta Sans` and `Inter` are loaded via Google Fonts in `index.html` with `system-ui` fallbacks; local WOFF2 self-hosting can be added in `public/fonts/` if offline-first font fidelity is required later.
10. **Mobile-first DOM order in `SurveyNavigation` (Phase 02)**
    - Primary action (`Continue` / `Finish`) renders first in DOM for one-handed mobile reachability and uses `sm:order-2` to align right on desktop, avoiding a permanently fixed bottom bar that could obscure short screens.
11. **Dev-only `/layout-system` route guarded by `import.meta.env.DEV` (Phase 02)**
    - Keeps layout demonstrations accessible during development and Playwright testing while excluding them from production bundles.
12. **In-memory onboarding state without browser storage (Phase 03)**
    - `useSurveyStore` holds `onboardingStep`, `onboardingComplete`, `preferredName`, `language`, and `consent` in memory only until a persistence/retention strategy is explicitly approved.
13. **PII-stripping analytics abstraction (Phase 03)**
    - `trackOnboardingEvent` in `src/services/analytics.ts` explicitly filters `preferredName`, `name`, `email`, and `phone` from metadata so personal identifiers can never leak into analytics payloads.
14. **Separate `src/types/question.ts` & `src/types/answer.ts` discriminated unions (Phase 04)**
    - Refines the preliminary Phase 00 `src/types/survey.ts` contracts into dedicated question-config and answer discriminated unions with exhaustive `assertNever` rendering and Zod validation.
15. **Deselecting "Other" clears its draft text in `MultipleChoiceQuestion` (Phase 04)**
    - Ensures stale "Other" text cannot linger in canonical `QuestionAnswer.other` payloads or fail validation once deselected.
16. **Skip `needs_primary_priority` and auto-derive when 1 improvement is selected (Phase 05)**
    - Avoids asking a redundant single-option prioritization question while marking the derived value (`derived: true`) in `getDerivedAnswers`.
17. **Skip `experience_primary_challenge_severity` when `no_major_challenge` is chosen (Phase 05)**
    - Prevents asking a severity rating for a challenge the respondent stated they do not have.
18. **`sessionStorage` persistence with Zod envelope validation (`PERSISTENCE_VERSION = 1`) (Phase 06)**
    - Enables refresh recovery and gentle resume (`SessionGuard`) without leaving sensitive financial answers in long-lived `localStorage`.
19. **Remove hidden conditional answers and invalidate deselected dynamic priorities on reconciliation (Phase 06)**
    - `reconcileSurveyState` runs to a fixed point whenever answers change so hidden contact fields or stale priorities cannot leak into final payloads.
20. **Opaque `history.state` tokens for Browser Back synchronization (Phase 06)**
    - `useSurveyBrowserHistory` syncs steps with `pushState`/`popstate` while keeping URLs free of query strings, hashes, or participant answers.
21. **Unified motion config & directional `QuestionTransition` (Phase 07)**
    - Consolidated all durations/easings in `src/config/motion.ts` and replaced generic `LayoutTransition` in onboarding/survey flows with directional `QuestionTransition` keyed by stable IDs.
22. **Vendor chunking & lazy `SurveyFlow` loading (Phase 07)**
    - Split `react-vendor`, `motion-vendor`, `i18n-vendor`, and `zod-vendor` in `vite.config.ts` and lazy-loaded `SurveyFlow` in `App.tsx` to eliminate the >500 kB chunk warning.

## Proposed Decisions (Pending Future Phases)

- **Phase 01:** Complete CSS/Tailwind v4 design token system (`design/foundations/`).
- **Layout Refinement (Implemented):**
  - **Production survey now uses a unified centered editorial conversational layout. Split-screen layouts and large illustrations are no longer part of the approved participant experience.**
  - Replaced production `EditorialSplitLayout`, `BrandVisualPanel`, and decorative SVG illustrations with `BalancedSurveyLayout` (`640px` reflective, `720px` single/welcome/transition/completion, `840px` multiple-choice grids, `960px` max shell). Retained `EditorialSplitLayout` and graphic components only for archived dev showcases (`/layout-system`, `/experience-review`).
- **Phase 08 (Implemented):**
  - Added `backend/` alongside the existing root Vite frontend rather than moving frontend files into a `frontend/` subfolder to avoid disrupting established scripts and paths.
  - Selected FastAPI + Pydantic v2 (`extra="forbid"`) with server-side canonical question catalog validation and `SHEETS_MODE=fake` default for credential-free local development (explicitly rejected in production).
  - Protected all participant-entered text and contact values against spreadsheet formula injection via leading-quote escaping AND `valueInputOption="RAW"` in Google Sheets API v4.
  - Separated research responses (`Survey V2 Responses`, `Survey V2 Answers`) from follow-up contacts (`Follow-up Contacts`) and excluded `preferredName` from research storage (recording only `preferred_name_present`).
  - Implemented idempotent `responseId` handling and `processing -> complete / partial` status transitions to detect and repair Google Sheets partial writes on retry.

## Technical Assumptions

- Node.js `v24.13.1` and npm `11.8.0` in the development environment.
- Google Fonts (`Plus Jakarta Sans`, `Inter`) loaded via `<link>` in `index.html` with system font fallbacks for offline environments.
