# The runner: design reference

The home page is one animated picture story. A Himalayan foot-post runner carries a letter down from the mountains, through eight projects, and hands it to the visitor. Each scene is a picture of what the project does, and its caption says so in plain words.

## Story

| Chapter   | Project                 | Scene                                                |
| --------- | ----------------------- | ---------------------------------------------------- |
| `cover`   | Name and role           | The runner leaves a mountain pass at sunset          |
| `taxi`    | Taxida                  | A taxi stand at dusk, where one bell wakes every cab |
| `doors`   | Apuni Sarkar            | A hill town of a thousand doors                      |
| `tree`    | Chat Forge              | A banyan full of birds that answer                   |
| `giant`   | AI Assistant            | A stone giant who reads before replying              |
| `river`   | Haridwar Kumbh 2027     | A pontoon bridge into a tent city                    |
| `sundial` | NHM Training Management | A stair-sized sundial that counts hours              |
| `rain`    | Stray Reporter          | The runner shelters and meets a stray dog            |
| `mill`    | Bearing Fault Detection | A giant bearing with one bad ball                    |
| `road`    | Experience              | Milestones in a mustard field                        |
| `home`    | Contact                 | The letter is addressed to the visitor               |

The dog joins in `rain` and stays until the end.

## Rules

1. Everything is drawn in code. Do not add stock illustrations, icon packs or model files.
2. One ink colour, `#231545`, for every line and all text. Never pure black.
3. Two tones per surface: lit colour and one violet shade. No gradients on objects and no glow.
4. Lines have changing width and redraw six times a second. Figures move twelve times a second.
5. Each scene has its own sky and palette. Neighbouring scenes must not share a main colour.
6. The runner is always the red scarf, yellow turban and white coat. Keep red scarce around them.
7. Project images stay unfiltered and in their own colours.
8. No small uppercase labels, monospace text, rounded cards or soft shadows.

## Words

1. A caption says what the drawing has to do with the real project.
2. A description says what the thing does, who uses it and what Nameer did, in one to three short sentences.
3. No em dashes, no buzzwords, and no lines that only set a mood.
4. Taxida has no pictures. Its panel shows three short points instead.

## Colour

| Token         | Value     | Use                                   |
| ------------- | --------- | ------------------------------------- |
| `ink`         | `#231545` | Lines, text, borders                  |
| `paper-cream` | `#fff3d6` | Captions, dialogs, two project panels |
| `paper-mint`  | `#b9ead2` | Taxida                                |
| `paper-rose`  | `#ffc4c6` | Chat Forge                            |
| `paper-wheat` | `#ffe39a` | AI Assistant                          |
| `paper-sky`   | `#b9dcf8` | NHM Training Management               |
| `paper-lamp`  | `#ffd94d` | Stray Reporter                        |
| `paper-peach` | `#ffbfa3` | Bearing Fault Detection               |

Scene palettes sit in the `look` object at the top of each file in `story/scenes/`.

## Type

- **Yatra One** for names, titles and years. It comes from hand-painted Indian railway signs.
- **Laila** 400, 500 and 600 for everything else.

Both fonts use the SIL Open Font License and ship with the site through Fontsource.

## Logo

- The logo is نمیر, Nameer in Urdu, drawn as the runner. The dot of ن is the turban, the two dots of ی are the feet, and ر ends as the scarf.
- The mark is `public/logo/mark.svg`. Its ink outline works on paper and on the coloured scenes.
- `public/favicons/favicon.svg` is a simpler drawing for small sizes. Do not use it above 48px.
- The letters are hand-drawn, with Noto Nastaliq Urdu Bold as the guide. Do not flip or rotate them.

## Layout

- Each project holds the screen for three heights: scene first, then a slanted paper panel with the work.
- Wide screens: the panel takes 47% of the width and swaps sides. Phones: it rises to 62% of the height.
- Scenes change through a slanted comic-panel cut with a cream gutter.
- The header shows the logo on the left. It links to the cover.
- The header always offers All work, Experience and Contact. All work lists the eight projects at once.

## How the drawing works

Code lives in `apps/client/src/routes/-components/story/`.

1. `figure-worker.ts` models the characters from soft shapes and bakes one mesh per pose, away from the main thread.
2. `ink-material.ts` paints flat tones, hatching and surface strokes. It also writes normal, depth and object id.
3. `stage.ts` finds edges in those values and inks them. It also draws the sky, rain, paper grain and panel cuts.
4. `player.ts` maps scroll to a scene and lowers the drawing size when frames run slow.

To add a chapter: add a file in `scenes/`, register it in `player.ts`, and map the project in `story-data.ts`. Then add its two stills.

## Fallbacks

- `public/story/<scene>.webp` and `<scene>-tall.webp` are stills of the real scenes. The cover still shows while the drawing loads. All of them replace the canvas when WebGL is missing.
- Reduced motion: one still pose per scene, no panel cuts, and each section is one screen high.
- Keyboard focus inside a hidden panel scrolls that panel into view. Picture dialogs take the arrow keys.
