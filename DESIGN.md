# Portfolio design

One bolt of silk hangs in front of the visitor. Everything is printed on it.

## The idea

- The cloth is a real simulation, not a video. It hangs, folds, catches light and reacts to the pointer.
- Each print is one part of the site: the name, seven projects, experience and contact.
- Scrolling between prints twists the cloth half a turn. The next print is on the lining.
- Scrolling inside a project sends a snap across the cloth. The next picture lands on the crest.
- When a picture arrives, the giant title sinks into the weave as a tone-on-tone pattern.

## Rules

1. Type is the image. A title fills the full cloth and stretches to fit it.
2. Two colours for each print: ground and ink. No third accent.
3. Neighbouring prints must contrast strongly, because the visitor sees both sides during a twist.
4. Clickable things are sewn labels: flat ink rectangles with square corners. They stay readable over any print.
5. Text appears only when the cloth under it is calm.
6. No cards, gradients, glows, borders or drop shadows in the HTML. The cloth makes all the light and shadow.

## Prints

Colours live in `apps/client/src/styles/globals.css` under `[data-print='…']`. The cloth reads the same values.

| Print | Ground | Ink |
| --- | --- | --- |
| hero | rani pink `#e5126f` | cream `#ffe0b2` |
| apuni-sarkar | bottle green `#00614f` | lime `#c9f04d` |
| chat-forge | ink blue `#17256f` | peach `#ffb27d` |
| ai-assistant | lilac `#cbbcff` | brick `#a3180a` |
| kumbh-2027 | saffron `#ff8a00` | maroon `#7a0c1e` |
| nhm | sky `#a6d6f5` | forest `#0d4a36` |
| stray-reporter | rose `#ffc4d6` | red `#b3120c` |
| research | bone `#ebe0cc` | black `#17130f` |
| experience | burgundy `#5b0f2e` | apricot `#ffb38a` |
| contact | yellow `#ffcf1f` | magenta `#b80058` |

`--wall` is the colour behind the cloth. `--label` is the text colour on sewn labels.

## Type

- **Rozha One** for titles, leads and the giant prints. Utility: `font-poster`.
- **Hind** 500 for body text and labels. It is the default.
- Sizes: `text-lead`, `text-title`, `text-row`, `text-poster`.
- Both fonts are self-hosted. Licence: SIL Open Font License 1.1, Indian Type Foundry.

## Motion

- A twist takes one screen of scroll. A picture takes half a screen.
- Top edge leads, bottom edge follows.
- Reduced motion: the cloth is still, and prints change with a cut.

## Layouts

- Landscape: one picture at a time, or a row of small ones.
- Portrait: wide pictures stack in pairs, phone screens sit side by side.
- Short landscape screens: text on the left, picture on the right.
- `spreads` in `portfolio-data.ts` sets how many pictures share one step.

## Fallback

Without WebGL, the same sections become a normal page with flat colours and real images.

## Where things live

| File | Job |
| --- | --- |
| `routes/-components/portfolio-data.ts` | All content |
| `routes/-components/silk/prints.ts` | Order and lettering of the prints |
| `routes/-components/silk/cloth.ts` | Cloth simulation |
| `routes/-components/silk/shaders.ts` | Satin light, weave, printing |
| `routes/-components/silk/stage.ts` | Choreography |
| `routes/-components/silk/run-silk.ts` | Scroll, pointer and focus |

To add a project: add it to `CASE_STUDIES`, then add its `[data-print]` colours.
