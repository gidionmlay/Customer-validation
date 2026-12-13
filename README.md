# My Steward — Financial Discovery Survey

Technical foundation for the **My Steward Customer Problem & Market Segment Validation Survey**.

## Prerequisites

- Node.js `v24.13.1` (or compatible LTS)
- npm `11.8.0`

## Installation

```bash
npm install
```

## Development Commands

```bash
npm run dev          # Start Vite development server
npm run build        # Typecheck and build production bundle
npm run preview      # Preview production build locally
npm run lint         # Run ESLint across the repository
npm run typecheck    # Run TypeScript strict type-checking
npm run format       # Format files with Prettier
npm run format:check # Verify Prettier formatting
npm run test         # Run Vitest unit & component tests
npm run test:e2e     # Run Playwright end-to-end tests
```

## Environment Configuration

Copy `.env.example` to `.env` if you need local overrides:

```env
VITE_APP_NAME=My Steward
VITE_SURVEY_VERSION=2.0.0
VITE_DEFAULT_LANGUAGE=en
VITE_API_BASE_URL=
```

> **Security Notice:** All `VITE_*` environment variables are embedded into the public frontend bundle. Never store API keys, service account credentials, or secrets in `.env` or `VITE_*` variables.

## Project Architecture Summary

- Feature-based React + TypeScript architecture under `src/` (`app/`, `components/`, `features/`, `config/`, `constants/`, `data/`, `hooks/`, `stores/`, `services/`, `schemas/`, `types/`, `locales/`, `styles/`, `utils/`).
- Absolute imports via `@/` mapped to `src/`.
- Bilingual i18n foundation (`en` and `sw`) powered by `i18next` and `react-i18next`.
- Zustand state boundary (`src/stores/surveyStore.ts`) with no default browser storage persistence.

## Documentation References

- [Project Brief](docs/PROJECT_BRIEF.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Design Direction](docs/DESIGN_DIRECTION.md)
- [Survey Specification](docs/SURVEY_SPECIFICATION.md)
- [Decision Log](docs/DECISION_LOG.md)
- [Component Inventory](docs/COMPONENT_INVENTORY.md)
- [Progress](docs/PROGRESS.md)
