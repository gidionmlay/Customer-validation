# Layout System — My Steward Financial Discovery Survey

## 1. Layout Philosophy

**Production survey now uses a unified centered editorial conversational layout. Split-screen layouts and large illustrations are no longer part of the approved participant experience.**

Screens rely on editorial typography (`Plus Jakarta Sans` + `Inter`), intentional whitespace, subtle geometric accent bars, and content-appropriate widths rather than 40:60 visual side panels.

## 2. Core Layout Components (`src/components/layout/`)

| Component                 | Recommended Usage                                                         | Content Width                     |
| ------------------------- | ------------------------------------------------------------------------- | --------------------------------- |
| `SurveyShell`             | Top-level viewport, header, progress, `<main>`, and navigation wrapper    | `960px` (`--layout-balanced-max`) |
| `BalancedSurveyLayout`    | Primary unified production layout for onboarding & questions              | `640px` / `720px` / `840px`       |
| `ConversationalLayout`    | Focused question layout (supported alongside `BalancedSurveyLayout`)      | `720px` (`--content-default`)     |
| `ModularSelectionLayout`  | Single & unlimited multiple-selection card grids                          | `840px` (`--content-wide`)        |
| `WrittenResponseLayout`   | Open-ended reflective text questions                                      | `640px` (`--content-narrow`)      |
| `SectionTransitionLayout` | Brief centered editorial transitions between survey sections              | `720px` (`--content-default`)     |
| `CompletionLayout`        | Calm appreciation, personalization, and server submission status          | `720px` (`--content-default`)     |
| `SurveyHeader`            | Minimal wordmark, section context, `LanguageToggle`, optional exit        | `1440px`                          |
| `SurveyProgress`          | Global `LinearProgress` + optional section `SegmentedProgress`            | `1440px`                          |
| `SurveyNavigation`        | Back, Skip, Continue, Finish with mobile-first ergonomics                 | Inherits parent                   |
| `ContentFrame`            | Reusable width constraint (`narrow`, `default`, `wide`, `full`)           | Configurable                      |
| `EditorialSplitLayout`    | _Archived exploration_ — no longer used in production participant screens | Split (`4fr : 6fr`)               |
| `BrandVisualPanel`        | _Archived exploration_ — no longer used in production participant screens | `4fr` column                      |

## 3. Content-Width & Spacing System

Defined in `src/styles/tokens.css`:

- `--content-narrow: 640px` — Reflective / text-heavy questions (`600–680px`)
- `--content-default: 720px` — Single-choice, welcome, transitions, completion (`680–760px`)
- `--content-wide: 840px` — Multiple-choice grids (`760–900px`)
- `--layout-balanced-max: 960px` — Production `SurveyShell` max page width

Screen padding uses `16px–24px` on mobile (`px-4 sm:px-6`) and `32px` on desktop (`lg:px-8`).

## 4. Responsive Behaviour

- **Editorial Split Layout:** Below `lg` (`1024px`), `BrandVisualPanel` collapses into a compact editorial header with an inline `64px` graphic, keeping the question above the fold for one-handed mobile use.
- **Navigation (`SurveyNavigation`):** On mobile, the primary `Continue` / `Finish` button appears first (`w-full`) above `Skip` and `Back` with `env(safe-area-inset-bottom)` padding. On `sm+`, `Back` aligns left and `Skip` / `Continue` align right.
- **Modular Selection:** Automatically collapses from 2–3 columns on desktop to 1 column on mobile, with no fixed card heights so longer Kiswahili labels wrap cleanly.

## 5. Graphic Composition & Motion

- **Graphic Compositions (`src/assets/graphics/`):** `JourneyGraphic`, `BalanceGraphic`, `GrowthGraphic`, and `ConnectionGraphic` compose Phase 01 primitives and are strictly decorative (`aria-hidden="true"`).
- **Motion (`src/components/motion/`):** `ContentReveal` and `LayoutTransition` use subtle `opacity: 0 → 1` and `translateY: 8px → 0` (`180ms–250ms` editorial easing) and respect `prefers-reduced-motion`.

## 6. Dev-Only Showcase

- Accessible in development mode at `/layout-system` ([LayoutSystemPage.tsx](file:///home/gidion/Desktop/Customer%20%20validation/src/features/layout-system/LayoutSystemPage.tsx)), guarded by `import.meta.env.DEV`.
