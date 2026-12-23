# Stepwell, design reference

The portfolio is a place: an Indian stepwell, rendered live in the browser. Scrolling walks the visitor down into it and through one day and night. Each project changes the well in a way that explains the project.

## Idea

A stepwell is public infrastructure. Everyone used it every day and it had to hold. Most of the work on this site is the same kind of thing.

## Chapters

The scroll position maps to one number, the world time. The whole part is the chapter, the fraction is the position inside it. `world/timeline.ts` holds every keyframe.

| Time | Chapter | What the well does |
| --- | --- | --- |
| 0 | Hero | Morning sun. The name is light projected on the stairs. It is only straight from the first camera position. |
| 1 | Apuni Sarkar | Dusk. One woman lights a lamp, then 10,000 lamps follow. Each lamp is a thousand people. |
| 2 | Chat Forge | Night. A line of light reads the wall row by row, then only the source steps stay lit. |
| 3 | AI Assistant | The lamps nearest to the pointer light up, like a vector search. Without a pointer the light wanders. |
| 4 | Haridwar Kumbh 2027 | The water rises, lamps float, and people fill the steps at dawn. |
| 5 | NHM Training | One day of sun crosses the well while the hours count up. |
| 6 | Stray Reporter | A trail of lamps climbs the stairs to a sleeping dog. |
| 7 | Bearing Fault Detection | From above, nine lamps turn on the water like balls in a bearing. One flickers and disturbs the ripples. |
| 8 | Experience, contact | All lamps lit, looking up at the stars. |

Each project chapter has two parts:

1. The moment: tall blocks with sticky text over the live world.
2. The record: scope, role, tags, links and a row of screenshots on a dark ground.

## Content

- Project facts, experience and contact come from `portfolio-data.ts`.
- The short lines over the scene are in `moments.ts`. They must not claim more than the data file.

## Colour

Tokens are in `apps/client/src/styles/globals.css`.

| Token | Use |
| --- | --- |
| `ink` | Page ground, scrims |
| `bone` | Text |
| `sand` | Secondary text: tags, captions, dates |
| `lamp` | Project names, project links, focus ring |
| `glow` | Large live numbers |

The world supplies all other colour. Do not add a second accent.

## Type

- `font-display`: Rozha One. The name, the lines over the scene, project titles in the index, numbers.
- `font-text`: Anek Latin at 92% width. Everything else.
- Scale: `note`, `body`, `lead`, `title`, `line`, `figure`, `name`. Sizes are fluid.
- Sentence case. No small uppercase labels.

## Interaction

- Native scroll. No scroll hijacking. Sections have ids, so links and the back button work.
- A jump of more than most of a chapter cuts through black. It does not fly the camera through the walls.
- The pointer leans the camera, stirs the water and moves the light in the AI Assistant chapter.
- The project index is a native popover. Escape closes it.

## States

- Loading: the name in plain type brightens as files arrive, then becomes the light on the wall at the same place.
- Reduced motion: fixed views with a fade between them. Water and flames stand still.
- No WebGL: still images of each chapter replace the world. All text, links and images stay.
- Slow machine: the render resolution drops in steps until frames are on time.

## World code

Everything is in `apps/client/src/routes/-components/world/`.

| File | Job |
| --- | --- |
| `layout.ts` | Dimensions, stone blocks and lamp places |
| `geometry.ts`, `figure.ts`, `crowd.ts`, `dog.ts`, `birds.ts`, `flames.ts` | Meshes, all generated |
| `shaders/` | GLSL |
| `pipeline.ts` | Render passes: shadow, reflection, scene, fog, bloom, grade |
| `timeline.ts` | Camera, sun, lamps, water and exposure over time |
| `scroll-clock.ts` | Scroll position to world time |
| `stage.ts` | Frame loop, input, adaptive resolution |

Run `bun run bake:world` in `apps/client` after a change to `layout.ts`. It path traces the indirect light into `public/world/light.gz`.

The `still-*.webp` files and `og.jpg` are captures of the live scene. Capture them again after a visible change.

## Sources

See `apps/client/public/licenses.txt`.
