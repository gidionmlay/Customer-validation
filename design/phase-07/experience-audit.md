# Phase 07 — Experience & Interaction Audit

**Baseline Verification:** `typecheck` (0 errors), `lint` (0 errors), `format:check` (passed), `test` (7 files, 32 tests passed), `build` (`635.38 kB` main chunk, `191.89 kB` gzip).

## 1. High Priority Findings

1. **Fragmented Motion Configuration:** Motion durations and easings are split across `src/components/motion/tokens.ts`, `src/styles/motion.css`, and inline transition props. A single authoritative `src/config/motion.ts` with standardized durations (`0ms`, `120ms`, `180ms`, `250ms`, `350ms`, `450ms`), curves, and reusable primitives (`QuestionTransition`, `SectionReveal`, `FeedbackReveal`, `ExpandableContent`, `InteractivePress`, `MotionProvider`) is needed.
2. **Document Language Metadata (`<html lang>`) Not Synced:** `LanguageToggle` updates `i18next` and Zustand, but `document.documentElement.lang` remains `"en"` when switching to Kiswahili (`sw`), affecting screen reader pronunciation and browser hyphenation.
3. **Focus Continuity After Navigation:** Moving between onboarding steps and survey questions via `Continue` / `Back` / `Skip` leaves focus on the clicked button or `<body>` rather than moving focus non-disruptively to the incoming step's `<h1>` heading.
4. **Abrupt Expandable & Validation Reveals:** "Other" text inputs, privacy disclosures, and validation `Alert` messages mount/unmount abruptly. They need gentle opacity/height transitions (`ExpandableContent` / `FeedbackReveal`) with immediate reduced-motion fallbacks.
5. **Production Main Chunk Size (`635.38 kB`):** `App.tsx` eagerly imports `SurveyFlow`, while `motion`, `zod`, and `react-i18next` are bundled into a single entry chunk, triggering Vite's `>500 kB` chunk warning.

## 2. Medium Priority Findings

1. **Directional Question Transitions:** `LayoutTransition` uses a single upward fade regardless of Back vs. Forward navigation. Subtle directional awareness (`+10px` forward, `-8px` backward, `6px` exit) improves spatial orientation without carousel sliding.
2. **Frequency Sequence Context:** The 9 items in `experience_frequency_30d` share identical titles and scales; adding a subtle item indicator (`1 of 9` .. `9 of 9`) reduces perceived repetition.
3. **One-Time Graphic Storytelling Reveals:** Original SVG compositions (`JourneyGraphic`, `BalanceGraphic`, `GrowthGraphic`, `ConnectionGraphic`) are static; subtle one-time entrance reveals (halting after reveal and disabled in reduced motion) enhance editorial polish.

## 3. Optional Refinements

1. **Dev Experience Review Route (`/experience-review`):** Provide a single dev-only route reusing production components to inspect motion curves, micro-interactions, expandable states, graphics, and reduced-motion behaviour.
