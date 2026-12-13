# Design Direction — My Steward Financial Discovery Survey

## 1. Brand Colours

| Token     | Hex       | Intended Usage                            |
| --------- | --------- | ----------------------------------------- |
| Primary   | `#CCCCFF` | Brand surfaces and editorial compositions |
| Secondary | `#6666CC` | Primary actions and selected states       |
| Neutral   | `#F8F8FF` | Main background                           |
| Accent    | `#B2F0E8` | Positive feedback and supportive surfaces |
| Energy    | `#FFD580` | Expressive visual highlights              |
| Ink       | `#202035` | Primary text colour                       |

## 2. Typography Direction

- **Headings:** `Plus Jakarta Sans`
- **Body & Interface:** `Inter`

## 3. Framer-Inspired Visual Approach

The interface should feel like a calm, editorial conversation—never like a generic form builder or administrative dashboard.

Core design principles:

- Generous whitespace and breathing room
- Editorial typography with clear, calm hierarchy
- Minimal visual noise
- Asymmetrical layouts where appropriate
- Creative, intentional use of brand colour
- Subtle, purposeful transitions (respecting `prefers-reduced-motion`)
- Mobile-first accessibility

## 4. Production Layout Direction (Updated)

**Production survey now uses a unified centered editorial conversational layout. Split-screen layouts and large illustrations are no longer part of the approved participant experience.**

1. **Balanced Survey Layout (`BalancedSurveyLayout`):** Single-column centered composition with content-aware widths (reflective: `640px`, single-choice/welcome: `720px`, multiple-choice grids: `840px`) inside a `960px` max shell.
2. **Editorial Transition Layout (`SectionTransitionLayout`):** Compact centered section transitions using typography and subtle accent bars without decorative illustrations.
3. **Completion Layout (`CompletionLayout`):** Calm, focused confirmation and follow-up notice without decorative illustrations.

_(Historical exploration: `EditorialSplitLayout` and `BrandVisualPanel` are archived for dev showcase reference only.)_

## 5. Responsive Principles

- Mobile-first layout scaling cleanly across mobile, tablet, and desktop viewports.
- Touch-friendly interactive targets and comfortable thumb reach on mobile.
- Single-column focused flow on narrow screens; editorial split-screen on desktop where appropriate.

## 6. Accessibility Requirements

- Semantic HTML landmarks (`<main>`, `<section>`, `<header>`, `<fieldset>`, `<legend>`).
- WCAG AA contrast compliance against `#F8F8FF` and `#FFFFFF` surfaces.
- Full keyboard navigation and visible focus indicators.
- Screen reader support via `aria-labelledby`, `aria-describedby`, `aria-live`, and `aria-pressed` states.
- Respect `prefers-reduced-motion` via Motion's `<MotionConfig reducedMotion="user">`.
