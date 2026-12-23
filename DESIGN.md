# Portfolio design: Crowd

> The page is a floor seen from above. A crowd of tiny people lives on it.

The owner builds software that crowds of people use, so the crowd is the interface. The page is normal HTML. A transparent canvas lies on top of it and draws people, their shadows, a river and one dog.

## Rules

1. The HTML is the floor. Text, links and screenshots stay real, selectable and readable. The crowd never carries information alone.
2. Each project gets one floor colour and one crowd behaviour that explains it. Do not reuse a behaviour.
3. Only people, shadows, water and floor paint. No cards, glass, glow borders or decorative icons.
4. People walk around text. An element with `data-solid` is an obstacle for walkers.
5. Do not dive the camera into the crowd after the opening, and do not turn the crowd into image tiles.

## Sections

| Section | Floor | Crowd behaviour | Visitor can |
| --- | --- | --- | --- |
| Hero | `floor-sun` | Spells NAMEER | Type a name. The crowd spells it. |
| Apuni Sarkar | `floor-teal` | One queue that walks into the portal | Change the screen |
| Chat Forge | `floor-pink` | Stands as a speech bubble | Change the screen |
| AI Assistant | `floor-sky` | A field of people. The matches step forward. | Ask a question |
| Haridwar Kumbh 2027 | `floor-clay` | Two-way traffic over three floating bridges | Change the screen |
| NHM Training | `floor-slate` | A class. Raised hands move through the rows. | Change the screen |
| Stray Reporter | `floor-grass` | A ring around the dog | Move the dog with the pointer |
| Bearing Fault Detection | `floor-lilac` | Sorts itself by clothes into four classes | Mix and sort |
| Experience | `floor-road` | Zebra crossings | |
| Contact | `floor-dusk` | Spells SAY HI, or HI and the visitor's name | Hover the email. They wave. |

The dog follows the visitor down the whole page and is a link to Stray Reporter. The crowd steps aside for the pointer and gathers when the visitor presses.

## Daylight

The sun follows the scroll position. Shadows point right in the morning, get short at noon, and turn left and long at dusk. In the last fifth of the page people carry lamps. See `crowd/daylight.ts`.

## Colour

Tokens are in `apps/client/src/styles/globals.css`.

- `ink` is text on light and middle floors. `paint` is text on dark floors and large titles on middle floors.
- Middle floors have a luminance near 0.26. This gives `ink` body text at least 4.5:1 and large `paint` titles at least 3:1.
- Clothes come in four families: red, yellow, blue and white. A formation can refuse a family that disappears on its floor.

## Type

Anek Latin, one variable family by Ek Type.

| Token | Use |
| --- | --- |
| `text-title` | Section titles, weight 800, width 88% |
| `text-hero` | The line under the name |
| `text-lead` | One sentence that connects the crowd to the project |
| `text-mail` | The email address |

Body text is 17 to 20px. The smallest text is 16px.

## Layout

- `FloorSection` owns the floor, the gutter and a sticky band in the floor colour. Content slides under the band, so the fixed header buttons never sit on top of a title.
- `ProjectCopy` renders title, lead, scope, role, tags and links from `portfolio-data.ts`.
- `ScreenMat` shows one screenshot at a time. Text buttons change it. Only the visible screenshot is downloaded.

## Crowd code

The code is in `apps/client/src/routes/-components/crowd/`. It has no 3D library.

| File | Job |
| --- | --- |
| `use-crowd.ts` | Starts and stops the engine from React |
| `engine.ts` | Frame loop, opening, scroll, public actions |
| `layout.ts` | Reads `data-crowd` elements and builds the formations |
| `formations.ts`, `letters.ts` | Places and paths for each behaviour |
| `people.ts`, `neighbours.ts` | Movement and personal space |
| `renderer.ts`, `shaders.ts`, `mesh.ts` | WebGL2 drawing |

To add a project: add it to `portfolio-data.ts`, make a section with a `data-crowd` element, write one formation, and register it in `layout.ts`.

## Fallbacks

- Reduced motion: no opening and no walking. People stand in their final places. The same mode runs when the visitor pauses the crowd in "All work".
- No WebGL2: `data-status="off"` on the page. The words show as normal text, and `crowd-off:` styles hide empty areas.
- Phone: fewer and smaller people, two bridges, the name on two lines.

## Assets

- Anek Latin: SIL Open Font License 1.1.
- People, dog, water, bridges and floor texture: made in code in this repository.
- Screenshots: the owner's project screens in `apps/client/public/work`.
