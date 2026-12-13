# Motion System — My Steward Financial Discovery Survey

## 1. Motion Philosophy

Motion in My Steward exists solely to clarify state transitions, guide attention calmly, confirm interactions, and preserve continuity. Decorative animations never loop continuously, and sensitive financial questions never use playful bounce or overshoot.

## 2. Duration Tokens & Easing Curves

Single source of truth in [src/config/motion.ts](file:///home/gidion/Desktop/Customer%20%20validation/src/config/motion.ts) and [src/styles/motion.css](file:///home/gidion/Desktop/Customer%20%20validation/src/styles/motion.css):

| Interaction                            | Duration                  | Easing                                   | Behaviour                                                            |
| -------------------------------------- | ------------------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| Instant / Reduced fallback             | `0ms`                     | —                                        | Immediate state updates when `prefers-reduced-motion` is enabled     |
| Button & card press (`micro`)          | `120ms`                   | `[0.4, 0, 0.2, 1]`                       | Subtle `0.98` / `0.99` tap scale; disabled in reduced motion         |
| Answer card border/surface (`fast`)    | `180ms`                   | `[0.4, 0, 0.2, 1]`                       | Immediate border & background tint with neutral weight               |
| Question transition (`fast` / `micro`) | `180ms` in / `120ms` exit | `[0.22, 1, 0.36, 1]` / `[0.4, 0, 1, 1]`  | Forward `+10px → 0` / `-6px` exit; Backward `-8px → 0` / `+6px` exit |
| Expandable & validation (`fast`)       | `180ms`                   | `[0.4, 0, 0.2, 1]`                       | Smooth opacity + height (`ExpandableContent` / `FeedbackReveal`)     |
| Progress & section reveal (`standard`) | `250ms`                   | `[0.4, 0, 0.2, 1]` / `[0.16, 1, 0.3, 1]` | Smooth bar width & editorial section entrance                        |
| Graphic reveal (`editorial`)           | `450ms`                   | `[0.16, 1, 0.3, 1]`                      | One-time `0.96 → 1` scale & opacity reveal; halts on completion      |

## 3. Reusable Motion Primitives (`src/components/motion/`)

- `MotionProvider`: Root `MotionConfig reducedMotion="user"`.
- `QuestionTransition`: Directional `AnimatePresence mode="wait"` keyed by stable step/question IDs (never keyed by language or answer value).
- `SectionReveal`: Editorial entrance for section transitions and graphic groups.
- `FeedbackReveal`: Gentle non-shaking reveal for validation `Alert` messages.
- `ExpandableContent`: Unmounts collapsed conditional inputs/disclosures so no hidden focusable elements remain.

## 4. Accessibility & Performance

- Animates `opacity` and `transform` (`y`, `scale`) primarily; avoids continuous loops or heavy SVG filters.
- `prefers-reduced-motion: reduce` collapses spatial movement to opacity-only or `0ms` instant updates.
- Headings (`<h1>`) receive non-disruptive programmatic focus (`preventScroll: true`) after navigation transitions.
