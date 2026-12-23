# Theme

Tokens live in `apps/client/src/styles/globals.css`. The live site uses the **crowd portfolio tokens** from `DESIGN.md`.

## How it works

- Raw values are declared once in `@theme`, which creates the Tailwind utilities.
- Prefer utilities (`bg-floor-sun`, `text-ink`, `bg-paint`, `text-title`, …) over raw CSS variables in JSX.
- Never hardcode hex or `oklch(...)` in components. If a value is missing, add a token to `globals.css`.

## Portfolio tokens

| Group | Tokens / utilities |
|-------|-------------------|
| Text | `ink`, `paint` |
| Floors | `floor-sun`, `floor-teal`, `floor-pink`, `floor-sky`, `floor-clay`, `floor-slate`, `floor-grass`, `floor-lilac`, `floor-road`, `floor-dusk` |
| Crowd | `crowd-red`, `crowd-yellow`, `crowd-blue` |
| Type scale | `text-title`, `text-hero`, `text-lead`, `text-mail` |
| Spacing | `gutter` |
| Utilities | `floor`, `mat`, `floor-button`, `floor-tab`, `zebra` |

## Color rules

- **Build the neutrals first.** Page, surface, muted, border, and text levels are most of the pixels. If neutrals are right, one brand color is enough.
- **Give the brand hue one job.** Primary actions and at most one hero data series. Do not also paint logos, every icon, every badge, and the focus ring with the same saturated color.
- **Status colors are semantic, not decorative.** Green/healthy, amber/attention, red/failed. Do not tint neutral facts just to feel positive. When everything is fine, show no status color.
- **Tinted pills are loud.** Prefer a small dot + muted text. Reserve filled pills for the state the user must act on.
- Use `tabular-nums` for years and numbers in columns.
- **Portfolio floors**: one flat colour per section. Check `ink` and `paint` contrast before you add a floor.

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
2. Check contrast on the section floor for body and muted text.
3. Hierarchy should come from weight and color before size.
