# Design System — My Steward Financial Discovery Survey

## 1. Design Philosophy

**Editorial Conversational Experience** — The My Steward design system pairs calm editorial typography, generous negative space, and restrained geometric forms so financial discovery feels like a thoughtful conversation rather than a generic form.

## 2. Brand Identity

| Brand Token      | Hex       | Purpose                                   |
| ---------------- | --------- | ----------------------------------------- |
| Primary Lavender | `#CCCCFF` | Brand surfaces and editorial compositions |
| Secondary Indigo | `#6666CC` | Primary actions and interactive emphasis  |
| Neutral Mist     | `#F8F8FF` | Main application background               |
| Accent Mint      | `#B2F0E8` | Positive and supportive visual surfaces   |
| Energy Yellow    | `#FFD580` | Expressive decorative highlights          |

## 3. Three-Layer Token Architecture

Implemented in `src/styles/tokens.css` and bridged into Tailwind CSS v4 via `@theme` in `src/styles/globals.css`:

1. **Primitive tokens:** Raw palette hex values, 4px-based spacing (`4px`–`120px`), radii (`4px`–`9999px`), shadows, and font stacks.
2. **Semantic tokens:** Purpose-driven roles (`--color-bg-page`, `--color-surface-*`, `--color-text-*`, `--color-border-*`, `--color-action-primary*`, `--color-selected-*`, `--color-disabled-*`, `--color-success-*`, `--color-error-*`, `--color-warning-*`).
3. **Component-level tokens:** `--btn-radius`, `--input-radius`, `--card-radius`, `--panel-radius`, `--progress-radius`.

### Token Usage Rules

- Components must consume semantic tokens, not raw hex values.
- **Prohibited:** Do not use Energy Yellow (`#FFD580`) or Accent Mint (`#B2F0E8`) as primary body text colours.

## 4. Typography

- **Headings:** `Plus Jakarta Sans`
- **Body & UI:** `Inter`
- Loaded via Google Fonts in `index.html` with system-ui fallbacks (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`).
- Fluid scaling via CSS `clamp()` in `src/styles/typography.css` across 13 styles (`Display XL` through `Editorial Label`).

## 5. Spacing, Shape & Surface Treatments

- **Spacing:** 4px base scale (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120px`).
- **Shape:** 1px borders (`#DDDDE8` / `#E8E8F0`), `12px` radius on buttons/inputs, `16px` on answer cards, `24px` on editorial panels, `9999px` on progress indicators and badges.
- **Elevation:** Flat (1px border, no shadow), Elevated (`--shadow-subtle`), Floating (`--shadow-floating`), Overlay (`--shadow-overlay`).

## 6. Iconography & Graphic Language

- **Icons:** Lucide React (`1.5px` stroke width; `16px` small, `20px` default, `24px` large, `32px` expressive).
- **SVG Primitives (`src/assets/graphics/`):** `StewardBalanceMark`, `StewardGrowthArcs`, `StewardPathway` — abstract geometric forms expressing balance, growth, and personal pathways.

## 7. Motion Principles

- Defined in `src/styles/motion.css` and `src/components/motion/tokens.ts` (`0ms`, `120ms`, `180ms`, `250ms`, `350ms`, `450ms`).
- `MotionConfig reducedMotion="user"` at root plus CSS `@media (prefers-reduced-motion: reduce)` ensure non-essential animations are disabled when requested.

## 8. Accessibility

- Targets WCAG 2.2 AA: semantic HTML, `useId()` label/error associations, 2px `#6666CC` `:focus-visible` ring, >=44px touch targets on primary interactive controls, non-colour selection indicators on `SelectionCard`, and bilingual (`en` / `sw`) text reflow.

## 9. Dev-Only Showcase Access

- Available in development mode at `/design-system` (`src/features/design-system/DesignSystemPage.tsx`).
- Guarded by `import.meta.env.DEV` and lazy-loaded in `src/app/App.tsx` so it is excluded from production builds and the production survey journey.
