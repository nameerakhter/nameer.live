# Theme

Tokens live in `apps/client/src/styles/globals.css`. The look is described in `DESIGN.md`.

## How it works

- Each part of the portfolio has two colours, set under `[data-print='<id>']`: `--ground` and `--ink`, plus `--wall` and `--label`.
- The silk canvas reads the same variables, so a colour changes in one place.
- Prefer utilities (`bg-ground`, `text-ink`, `text-label`) over raw CSS variables in JSX.
- Never hardcode hex or `oklch(...)` in components. If a value is missing, add a token to `globals.css`.

## Tokens

| Group | Utilities |
|-------|-----------|
| Print colours | `ground`, `ink`, `label` |
| Type | `font-poster` (Rozha One), `font-text` (Hind) |
| Type scale | `text-lead`, `text-title`, `text-row`, `text-poster` |
| Variant | `flat:` applies when WebGL is not available |

## Color rules

- **Build the neutrals first.** Page, surface, muted, border, and text levels are most of the pixels. If neutrals are right, one brand color is enough.
- **Give the brand hue one job.** Primary actions and at most one hero data series. Do not also paint logos, every icon, every badge, and the focus ring with the same saturated color.
- **Status colors are semantic, not decorative.** Green/healthy, amber/attention, red/failed. Do not tint neutral facts just to feel positive. When everything is fine, show no status color.
- **Tinted pills are loud.** Prefer a small dot + muted text. Reserve filled pills for the state the user must act on.
- **Mono** only for character-by-character data (IDs, codes, timings) — not big KPIs or decorative eyebrows. Use `tabular-nums` on sans numbers.
- **Portfolio** prints use only their own ground and ink.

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
2. Check contrast on the print's ground colour for body and muted text.
3. Hierarchy should come from weight and color before size.
