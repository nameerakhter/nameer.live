# Theme

Tokens live in `apps/client/src/styles/globals.css`, in one `@theme` block. The site is dark only. `DESIGN.md` explains the design behind them.

## How it works

- Prefer utilities (`bg-ink`, `text-bone`, `text-title`, `px-gutter`, …) over raw CSS variables in JSX.
- Never hardcode hex or `oklch(...)` in components. If a value is missing, add a token to `globals.css`.
- The default Tailwind colors and text sizes are switched off, so only the tokens below exist.

## Tokens

| Group | Tokens / utilities |
|-------|-------------------|
| Colors | `ink` (ground), `bone` (text), `sand` (secondary text), `lamp` (accent), `glow` (large numbers) |
| Type | `font-text` (Anek Latin), `font-display` (Rozha One) |
| Type scale | `text-note`, `text-body`, `text-lead`, `text-title`, `text-line`, `text-figure`, `text-name` |
| Spacing | `gutter` (page side), `beat` (height of one scroll moment) |
| Effects | `text-shadow-well`, `shadow-plate` |

## Color rules

- **Build the neutrals first.** Page, surface, muted, border, and text levels are most of the pixels. If neutrals are right, one brand color is enough.
- **Give the brand hue one job.** Primary actions and at most one hero data series. Do not also paint logos, every icon, every badge, and the focus ring with the same saturated color.
- **Status colors are semantic, not decorative.** Green/healthy, amber/attention, red/failed. Do not tint neutral facts just to feel positive. When everything is fine, show no status color.
- **Tinted pills are loud.** Prefer a small dot + muted text. Reserve filled pills for the state the user must act on.
- **Portfolio** takes its color from the rendered world. Keep the interface to the five tokens above.

## Charts

- First categorical color is the hero series; the rest step toward neutrals.
- Grid lines almost invisible; axis/label colors from muted text.
- Prefer line style or weight before a second hue.
- Use red only on the point or series that is actually bad.

## Buttons and primitives

- Prefer shared components from `@/components/ui/` over hand-rolled controls when one exists.
- One primary button per view; ghost/secondary for the rest.
- Scrollable regions: prefer a dedicated scroll component when the design system provides one; bound the height explicitly.

## Before you finish

1. Confirm no `#`, `rgb(`, or bare `oklch(` in the component file (opacity modifiers on tokens are fine).
2. Check contrast of text over the brightest part of the scene behind it.
3. Hierarchy should come from weight and color before size.
