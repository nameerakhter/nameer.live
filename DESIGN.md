# The runner: design reference

The site has two pages: the story at `/` and the work at `/work`.

The home page is one animated picture story. A Himalayan foot-post runner carries a letter down from the mountains, through eight projects, and hands it to the visitor. Each scene is a picture of what the project does, and its caption says so in plain words.

## Story

| Chapter   | Project                 | Scene                                                |
| --------- | ----------------------- | ---------------------------------------------------- |
| `cover`   | Name and role           | The runner leaves a mountain pass at sunset          |
| `taxi`    | Taxida                  | A taxi stand at dusk, where one bell wakes every cab |
| `doors`   | Apuni Sarkar            | A hill town of a thousand doors                      |
| `giant`   | AI Assistant            | A stone giant who reads before replying              |
| `mill`    | Bearing Fault Detection | A giant bearing with one bad ball                    |
| `sundial` | NHM Training Management | A stair-sized sundial that counts hours              |
| `tree`    | Chat Forge              | A banyan full of birds that answer                   |
| `river`   | Haridwar Kumbh 2027     | A pontoon bridge into a tent city                    |
| `rain`    | Stray Reporter          | The runner shelters and meets a stray dog            |
| `road`    | Experience              | Milestones in a mustard field                        |
| `home`    | Contact                 | The letter is addressed to the visitor               |

The order is for a recruiter: the strongest project comes first and the weakest last. Judge Nameer's own share, a measured result, real users, a link that opens now, and how recent it is. `CASE_STUDIES` sets the order here. `STRONGEST_FIRST` in `work/-components/projects/mail-data.ts` sets it on `/work`.

The dog joins in `rain` and stays until the end, so no scene before `rain` may show it.

## Rules

1. Everything is drawn in code. Do not add stock illustrations, icon packs or model files.
2. One ink colour, `#231545`, for every line and all text. Never pure black.
3. Two tones per surface: lit colour and one violet shade. No gradients on objects and no glow.
4. Lines have changing width and redraw six times a second. Figures move twelve times a second.
5. Each scene has its own sky and palette. Neighbouring scenes must not share a main colour.
6. The runner is always the red scarf, yellow turban and white coat. Keep red scarce around them.
7. A project panel never shows a raw screenshot. It shows a drawn demo. Real screenshots open from the "Real screens" link, unfiltered.
8. No small uppercase labels, monospace text, rounded cards or soft shadows.

## Words

1. A caption says what the drawing has to do with the real project.
2. A description says what the thing does, who uses it and what Nameer did, in one to three short sentences.
3. No em dashes, no buzzwords, and no lines that only set a mood.
4. A demo says when something is made up. Numbers in a demo come from the real product or paper.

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
- Wide screens: the panel takes 47% of the width and swaps sides, by its place in the order. Upright screens: it is as tall as its content, at most 65% of the height, and never starts above y 104.
- When a phone has no room (a frame up to 780px high), the panel shows `short`, one sentence, in place of `scope`. The full text is on taller screens and on `/work`. The links stay in one row, 44px high. Upright tablets put the text beside the demo.
- `.slab-page` holds the content of a panel. With large text it scrolls, and the demo keeps a minimum height, so every link can be reached. At normal text size it must not scroll on the sizes we check.
- Upright screens: `story/framing.ts` measures the free area between the header and the caption or panel. Each scene names its `subject`, the box that must stay whole there: the runner, and what the caption is about. Do not add fixed shifts to a camera to make room for a panel.
- A caption drops out when its panel comes. It returns only when the reader scrolls back to the start of the scene.
- Cover on upright and short screens: the name starts under the header, the runner stands on the card, and the peak shrinks to fit between them.
- Story layout uses `svh` and the canvas `lvh`. Every section uses `.story-frame`, and the paper of a panel runs on below its box by `100lvh - 100svh`, so that no strip of scene shows when Safari hides its bars. Do not use `dvh`.
- Scenes change through a slanted comic-panel cut with a cream gutter.
- **Chapters** is a tag of its own in wheat paper, not part of the header. Only the story has it. It lists the eight projects of the story at once: on phones without their text, with Close always on screen. Wide screens: beside the logo. Below 34rem: under the logo, as a list icon with its name for screen readers. On upright and short screens it appears at the first project, so it does not cover the name on the cover.
- The road card shows all five jobs on wide screens, on upright tablets and with the stills. On phones (the `compact:` variant) it shows only the job of the current stone. The other jobs stay there for screen readers. On upright screens the stones stand on a base, so the year is above the runner's head and scarf.
- The letter lies at the bottom on upright screens and at the left on wide ones. Its links cannot be tapped before it can be seen.
- `/work` ends with one line that links to the letter.
- Ways to `/work`: Projects and Career in the header, a line at the top of Chapters, "More on this project" at the end of each panel, and "See every job up close" beside "How I got here".

## Header

One header for the whole site: `-components/site-header.tsx`, drawn in `__root.tsx`. It stays in place when the page changes, and so does the sound.

| Item     | Goes to        | Marked when                                |
| -------- | -------------- | ------------------------------------------ |
| Logo     | `/`            | never                                      |
| Story    | `/`            | on the story, before the letter at the end |
| Projects | `/work`        | on the work page, before the climb         |
| Career   | `/work#career` | in the climb                               |
| Contact  | `/#contact`    | at the letter at the end of the story      |

1. The items, their order and their place are the same on every page and every width. Do not hide one on small screens.
2. The mark is lamp yellow and an ink line, so it does not depend on colour. It comes with `aria-current`.
3. A move that only one page needs does not go in the header. The page draws it as its own tag, as Chapters does.
4. With large text the items wrap to a second line. Nothing leaves the screen.
5. A click on the item you are at brings you back to its start. After a click, keyboard focus moves to the place that opened.

## Demos

Each panel holds one small drawing that works like the product. Code: `apps/client/src/routes/-components/demos/`.

| Project                 | Demo                                                 | Source of its facts                                                                                                                          |
| ----------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Taxida                  | Five operator app prototypes, playable in a dialog   | Design studies, all data is made up                                                                                                          |
| Apuni Sarkar            | Open a department's door to count its services       | Department page                                                                                                                              |
| AI Assistant            | The giant finds the line, then answers               | Real PGETA answers, shortened                                                                                                                |
| Bearing Fault Detection | Damage a part and see how often it knocks            | Strike rates from vsa.nameer.live at 1,796 rpm, recall from the paper at 0 hp. Ring, ball and shaft sizes are to scale. The wave is a sketch |
| NHM Training Management | Book a day as an admin, get refused as a participant | Real roles, made-up dates                                                                                                                    |
| Chat Forge              | A bird reads a website and answers                   | Made-up shop                                                                                                                                 |
| Haridwar Kumbh 2027     | Turn map layers on and off                           | Counts from the live map, pins are by eye                                                                                                    |
| Stray Reporter          | Photo, report, van, rescue closed                    | The app's real steps                                                                                                                         |

- `demo-stage.tsx` draws on a 560 by 390 board that scales to the panel. Keep text at 18 units or more.
- Upright and short screens show a lower board, 560 by 275, cut from the same drawing at `phoneTop`. It always has the full width of its space. Keep text at 23 units or more there.
- `choices` are the buttons with words. Wide screens place them on the board. Phones put them in a row under it, 44px high.
- A phone hint is one line at 320px, up to about 45 characters, so the board does not change size after a tap.
- The calendar shows two working weeks on a phone, so that a finger can hit a day.
- `use-phone.ts` and the phone rules in `globals.css` use the same media query. Change both together.
- Art goes in `art` and gets the moving ink line. A part that never stops moving goes in `moving` as an `InkLayer`: the ink filter is slow, so it must not be redrawn in every frame. Text goes in `words` and stays still.
- Every control is a real `button` placed by `Hotspot`. The hint under the drawing is read out to screen readers.
- On an upright phone a prototype fills the screen at the full width, with its name, "All data is made up" and one row for Previous, Next and Close. The prototypes fit any height from 600px up, and scroll below that. Their rules for short screens are at 760px and 800px.
- On a phone "Real screens" has a fixed picture area and fixed buttons. A tap shows the picture at a size that can be read and dragged.
- The prototypes are in `public/lab/`, copied from the design-lab repository. Three have one extra style tag that hides their side notes. Their fonts are in `public/lab/fonts/`, all under the SIL Open Font License, with each licence in `licences/`. They load only when a prototype opens. The key board's own sounds are off on the site.

## Sound

Sound is off until the visitor asks for it. Before that the site loads no audio file and no audio code.

1. **Bed**: one quiet background in D for the whole site, made in the browser. Seven reed voices rise and fall at different speeds, with a few plucked notes and soft wind. It does not loop. It dips 4 dB inside a scene and returns between scenes.
2. **Place**: each scene has its own sound, faded by scroll position.
3. **Moments**: short sounds locked to the drawing. A scene calls `cue('door')` in the same frame that it moves the door.
4. **Paper**: follows scroll speed and direction, and is silent when the reader stops.

| Scene     | You hear                                                                  |
| --------- | ------------------------------------------------------------------------- |
| `cover`   | Open hill wind and the runner's steps                                     |
| `taxi`    | A telephone bell, then horns as each lamp lights, over idling engines     |
| `doors`   | Wooden doors opening, creaks and knocks                                   |
| `giant`   | One slow breath, in time with the head, and heavy pages                   |
| `mill`    | A wooden mill shaft turning, with a knock from the cracked ball           |
| `sundial` | A slow wooden tick in an empty courtyard                                  |
| `tree`    | A tree full of birds, and wings as they leave                             |
| `river`   | Moving water, temple bells and a far crowd                                |
| `rain`    | Rain on a roof, and the dog's small whine when it sits up                 |
| `road`    | Sparrows, steps, and a rising strum at each milestone                     |
| `home`    | Evening crickets, the letter sliding out, and the bed's last rising chord |

Rules:

- Keep pitched sounds in D, on D, E, F sharp, A or B. Files are already tuned.
- The bed stays below the scene. Moments stay gentle: no sudden loud sound.
- New cue: add it to `sound/cues.ts` and `sound/samples.ts`. New place sound: `sound/places.ts`.
- Loop files hold a little more than one round, so the loop points sit inside the file and MP3 padding is never heard.
- Without a moving canvas, a timer plays each scene's own moments instead.

### Sound for another section

A section outside the home page brings its own world. It never edits the home files.

1. Put the data in the section's `sound/` folder: `places`, `samples`, `motions`, `bed` and `paper`, as a `WorldSound`. A file path that starts with `/` is read as it is, without `.mp3`. Other names are home files.
2. Create it once with `new World(() => import('./world-sound').then(({ SOUND }) => SOUND))`, and put `ref={world.attach}` on the section element. The data and files load only when sound is on and the section is near.
3. Two sections on one page crossfade while the edge between them crosses the screen.

| Call                                     | Use                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `cue(name, { rate, level, pan, delay })` | One short sound, in the same frame as the drawing                         |
| `run(name, amount, rate)`                | A held loop that follows a movement. Call each frame. It stops by itself  |
| `blend({ place: weight })`               | Set the places by hand. Without it, `data-place` marks or the first place |
| `note(degree, force)`                    | One soft string note from the bed's scale                                 |
| `hush(amount)`                           | 1 is near silence for a live window. 0 returns                            |

A place can have a `scatter` and a second, `rare` one. A sample with the name of a home cue, such as `step`, replaces that cue while the section is on screen. This keeps the shared runner at the section's own level.

`bed` sets how loud each of the seven reed voices, the strings and the air are, where 1 is the home level. `paper` sets the scroll rustle, where 0 is off.

### Sound of the post office

The world is in `work/-components/projects/sound/`. Files are in `public/work/sound/post/`.

- **Office**: morning birds in a Himalayan village, a slow wooden clock, and a pen now and then.
- **Letter**: the birds stay, quieter. The clock and the pen stop, so reading is calm.
- **Paper**: each crease has its own fold sound as it starts to swing, placed left or right where the crease is. Telegram and cards are crisp, inland letter and stamps are thin, parcel and book post are kraft, the map and the cloth sample are wide and soft. Folding back plays the creases again, lower.
- **Parcel**: the string comes off first. **Back on the table**: a soft stamp.
- **Live site**: everything falls to near silence, and returns on close.

All recordings were checked on their source pages on 25 December 2026.

| File                             | Source                                                | Author                                     | Licence                |
| -------------------------------- | ----------------------------------------------------- | ------------------------------------------ | ---------------------- |
| hill                             | https://archive.org/details/aporee_43628_49678        | matherinep                                 | Public domain mark 1.0 |
| tick, tock                       | https://archive.org/details/Red_Library_Machines_2    | USC Cinema and Sunset Editorial Collection | CC0 1.0                |
| crisp, thin, kraft, photo, stamp | https://archive.org/details/Red_Library_Foley_Props_2 | USC Cinema and Sunset Editorial Collection | CC0 1.0                |
| map, pen, string                 | https://archive.org/details/Red_Library_Foley_Props_1 | USC Cinema and Sunset Editorial Collection | CC0 1.0                |

### Home sound files

Files are mono MP3 in `apps/client/public/story/sound/`. All recordings are CC0, checked on each source page on 24 December 2026. They were cut, filtered, tuned and levelled.

| File                      | Source                                                             | Author                 | Licence |
| ------------------------- | ------------------------------------------------------------------ | ---------------------- | ------- |
| wind                      | https://freesound.org/people/felix.blume/sounds/135193/            | felix.blume            | CC0 1.0 |
| engine                    | https://freesound.org/people/jerry.berumen/sounds/511676/          | jerry.berumen          | CC0 1.0 |
| birds                     | https://freesound.org/people/hargissssound/sounds/345851/          | hargissssound          | CC0 1.0 |
| sparrows                  | https://freesound.org/people/straget/sounds/404663/                | straget                | CC0 1.0 |
| river                     | https://freesound.org/people/AudioPapkin/sounds/815124/            | AudioPapkin            | CC0 1.0 |
| river                     | https://freesound.org/people/TheFlyFishingFilmmaker/sounds/614299/ | TheFlyFishingFilmmaker | CC0 1.0 |
| crowd                     | https://freesound.org/people/IENBA/sounds/653920/                  | IENBA                  | CC0 1.0 |
| rain                      | https://freesound.org/people/Duasun/sounds/468024/                 | Duasun                 | CC0 1.0 |
| mill                      | https://freesound.org/people/phonoflora/sounds/535013/             | phonoflora             | CC0 1.0 |
| crickets                  | https://freesound.org/people/AppleCorey/sounds/689087/             | AppleCorey             | CC0 1.0 |
| paper                     | https://freesound.org/people/cabled_mess/sounds/563987/            | cabled_mess            | CC0 1.0 |
| paper, letter             | https://freesound.org/people/Tomoyo%20Ichijouji/sounds/211246/     | Tomoyo Ichijouji       | CC0 1.0 |
| page-1, page-heavy        | https://freesound.org/people/xkeril/sounds/856497/                 | xkeril                 | CC0 1.0 |
| page-2                    | https://freesound.org/people/OwlStorm/sounds/320148/               | OwlStorm               | CC0 1.0 |
| page-3                    | https://freesound.org/people/OwlStorm/sounds/320149/               | OwlStorm               | CC0 1.0 |
| step-1 to step-5          | https://freesound.org/people/monte32/sounds/353799/                | monte32                | CC0 1.0 |
| bell-1, bell-2            | https://freesound.org/people/Hano_van_Dalen/sounds/767307/         | Hano_van_Dalen         | CC0 1.0 |
| horn-1, horn-2            | https://freesound.org/people/craigsmith/sounds/438609/             | craigsmith             | CC0 1.0 |
| horn-3                    | https://freesound.org/people/Breviceps/sounds/468441/              | Breviceps              | CC0 1.0 |
| door-1 to door-3, creak-2 | https://opengameart.org/content/50-rpg-sound-effects               | Kenney                 | CC0 1.0 |
| creak-1                   | https://freesound.org/people/TampaJoey/sounds/588509/              | TampaJoey              | CC0 1.0 |
| knock, fault              | https://freesound.org/people/sukondi/sounds/553297/                | sukondi                | CC0 1.0 |
| wings                     | https://freesound.org/people/TRP/sounds/616623/                    | TRP                    | CC0 1.0 |
| temple-1, temple-2        | https://freesound.org/people/barryshamir/sounds/876448/            | barryshamir            | CC0 1.0 |
| whine                     | https://freesound.org/people/haulaway/sounds/735365/               | haulaway               | CC0 1.0 |

`tick`, `breath` and the cricket chirps were made for this site. Nobody else's music is used.

## The work page

`/work` is the deep version of the story, with the real products and the whole career. It is one page with three parts:

| Part         | Link        | What it is                                                       |
| ------------ | ----------- | ---------------------------------------------------------------- |
| Post office  | `#projects` | Ten pieces of post on a table. Each unfolds into the product     |
| The crossing | none        | The runner leaves the post office and takes the road to the peak |
| The climb    | `#career`   | The career as a mountain, cut open                               |

- Links: `?project=` opens one letter, `?find=` opens one piece of work, `#climb-prodios` goes to one job. Only one dialog is open at a time.
- An entry made on this page carries `fromPage`, so closing goes back one step. A direct link has no step to go back to, so closing changes the address instead. `stepBack` uses the browser's Navigation API to jump past any links followed inside a live site.
- `work.css` holds what the parts share: the raised title `work-name`, the yellow `work-button` and the paper grain.
- `src/pages.ts` holds the title, description, address and share picture of both pages. The build writes them into `index.html` and `work/index.html`, so they are right without JavaScript.

### The post office

Code lives in `work/-components/projects/`. The scene is drawn with the story's own stage. The letters fold with three.js and fall back to a plain sheet without WebGL. Letters lie in rows and wrap, so the order in `STRONGEST_FIRST` is the order on the table, for the keyboard and for screen readers. A letter sets only its width `--w` and turn `--r`. Each letter says if it holds the live site, a replay or pictures. A live site loads only after a click, in a sandbox, one at a time.

1. On upright and short screens the runner and the dog already stand at the counter. The walk-in is for wide screens only. The still and the first live frame must match.
2. The upright camera shows both figures and the whole sign. Below an aspect of 0.8 it keeps the width and shows more height. So there are two upright stills: `scene-small.webp` up to 374px wide, and `scene-tall.webp` up to 480px. `scene-mid.webp` is for wider upright screens. Make all three again from the first live frame, with reduced motion on and the title and header hidden, when the scene changes.
3. On phones and upright tablets Close has its own strip above the letter. Nothing scrolls under it.
4. The bar under the picture keeps room for the longest note, so its buttons never move. On phones the buttons come before the note.
5. `tall` holds the phone picture: 780x900, cropped from the real screenshot so that its text can be read. The note must be true for the wide picture and for the tall one.
6. The paper stays inside the screen while it folds, and it is flat when it turns into the page.

### The crossing

Code lives in `work/-components/crossing/`.

1. It is one comic panel with the slanted cut and cream gutter of the story. One cloud breaks the lower edge.
2. `way.ts` is the road. Each stop has a place and a size, so the runner gets smaller with distance. The road has the same scale.
3. Scroll moves the runner. Below 1024px the walk starts when the feet enter the screen and ends below the header. With reduced motion the runner stands halfway.
4. The mountain is the climb seen from far: blank snow, a tent at today, and the same trail. The road ends where that trail begins, and no tree stands near the road. On phones the runner never gets smaller than half size.
5. It is flat SVG made with the climb's `ink.ts`. It loads no picture except the runner.
6. Sound: the office fades out as the panel rises. Wind and far goat bells come in, and turn into the wind and flags of the ridge as the runner nears the mountain. `approach()` in `career/sound/height.ts` does this.

## The climb

The second half of `/work` shows the career as one mountain, cut open. Code lives in `apps/client/src/routes/work/-components/career/`.

1. Height is time. `time.ts` turns a month into a number and `mountain.ts` turns that number into a height. Never place a dated thing by hand.
2. The top is today, read from the clock. The page grows a little every day.
3. Everything above today is blank paper. Current work stands on the ridge. Older work sits in hollows in the rock.
4. The internships are pockets inside the degree layer, because they happened during it.
5. A project without an exact date must not sit next to a date. Prodios Labs says this in words. Personal projects lie below the foot.
6. `ink.ts` draws every line in code. `drawn.tsx` gives `Shape`, `Line` and `Shade`. Machines are drawn on a 400 by 240 sheet with the floor at 214.
7. `public/work/climb/runner.webp` holds 17 frames of the real story figures: 12 running, 4 standing, then the dog. They were rendered from `story/figures.ts` with a clear background.

### Room for the runner on phones

The runner sets the layout. `mountain.ts` holds every number.

1. The runner is 17% of the screen width tall, from 62 to 82px. The ruler and the date tag are both 40px wide. The feet stay between the tag and the text, so the tag never covers them.
2. The spear reaches 27px to the right of the feet. The trail stays that far from the text, which starts 16px after the cut.
3. At each camp and at the tent the trail swings right, and the building stands small against the ruler. A new job needs its start month in `CAMP_STARTS`.
4. No clouds on phones: the mountain is too narrow. Trees keep a body's width from the trail.
5. Below 1024px the runner turns around only where the scarf does not reach the text. At the foot the trail ends left of the town.

To add a job, add it to `career-data.ts`. To add a machine, add a find there and a drawing in `machines/`.

### Sound of the climb

Code: `career/sound/` in the work section. Files: `public/work/climb/sound/`.

- **Height** comes from the runner. Ridge: thin wind and flags. Prodios Labs: lower wind and a far herd. Internships: forest and a stream. First years: garden birds, then a far town. `sound/height.ts` blends them.
- **Opening a find** slides the stone and moves the listener into a dry cave room. Taxida tents open with cloth, and the ridge stays outside, softer.
- **Machines** each have one working sound. `sound/works.ts` lists it, and `sound/machine-sound.ts` reads the CSS animation clock of the drawing, so a hammer sounds when the hammer lands. After 10 seconds a machine slowly gets quieter.
- **Pages**: Previous and Next turn a page. Closing slides the stone back.
- With reduced motion the machines are still, so they are silent. The room and the stone remain.

| File         | Source on archive.org                                 | Recording                                   | Author                                     | Licence            |
| ------------ | ----------------------------------------------------- | ------------------------------------------- | ------------------------------------------ | ------------------ |
| flags        | https://archive.org/details/Red_Library_Foley_Props_5 | R27-32 Heavy Cloth Fluttering or Torch      | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| stream       | https://archive.org/details/SSE_Library_WATER         | Gentle river or stream flowing              | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| garden       | https://archive.org/details/aporee_58685_67336        | Punakha, Bhutan, ambient                    | mrpantherchanglu1995                       | Public domain mark |
| herd         | https://archive.org/details/aporee_73060_85291        | Chaudes-Aigues, cowbells and grasshoppers   | Toto Godefroy                              | Public domain mark |
| stone, shut  | https://archive.org/details/Red_Library_Foley_Props_5 | R30-08 Big Wooden Scrape and Quick Movement | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| stone, shut  | https://archive.org/details/SSE_Library_ROCKS         | Heavy stone falling onto stone              | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| fire         | https://archive.org/details/Red_Library_Fire          | R09-68 Slightly Muffled Fire                | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| hammer       | https://archive.org/details/SSE_Library_METAL         | Blacksmith hitting anvil with hammer        | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| press        | https://archive.org/details/SSE_Library_TOOLS         | Striking chisel with wooden hammer          | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| press, latch | https://archive.org/details/SSE_Library_DOORS         | Short door latch                            | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| rope         | https://archive.org/details/Red_Library_Foley_Props_1 | R12-62 Bridle and Leather Foley             | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| drawer       | https://archive.org/details/Red_Library_Foley_Props_2 | R21-44 Bureau Drawer                        | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| coin         | https://archive.org/details/Red_Library_Foley_Props_1 | R15-81 Metal Clanking Coins                 | USC Cinema and Sunset Editorial Collection | CC0 1.0            |
| cloth        | https://archive.org/details/Red_Library_Foley_Props_3 | R24-18 Tent or Tarp Whoosh                  | USC Cinema and Sunset Editorial Collection | CC0 1.0            |

Checked on 25 December 2026. `bell`, `bubbles` and `cave` were made for this site.

## How the drawing works

Code lives in `apps/client/src/routes/-components/story/`.

1. `figure-worker.ts` models the characters from soft shapes and bakes one mesh per pose, away from the main thread. It starts with the figures of the scene on screen. `figures.ts` keeps finished figures for the whole visit, on both pages.
2. `ink-material.ts` paints flat tones, hatching and surface strokes. It also writes normal, depth and object id.
3. `stage.ts` finds edges in those values and inks them. It also draws the sky, rain, paper grain and panel cuts.
4. `player.ts` maps scroll to a scene and lowers the drawing size when frames run slow.

To add a chapter: add a file in `scenes/`, register it in `player.ts`, and map the project in `story-data.ts`. Then add its three stills.

## Fallbacks

- `public/story/<scene>.webp`, `<scene>-tall.webp` and `<scene>-short.webp` are stills of the real scenes. `-short` is for upright screens wider than 1:2, such as an iPhone with the bars of Safari on screen. The still of a scene lies over the canvas until the player has built that scene, so the page is never dark and never shows the wrong scene. All of them replace the canvas when WebGL is missing or motion is reduced. A wide still leaves room for the panel, so make it again when its project changes side.
- Reduced motion: the stills, no panel cuts, and each section is one screen high. The caption has a strip of its own above the picture.
- To make a still: open the built site with normal motion, at 390x844 and pixel ratio 2 for `-tall`, or at 1680x1050 and ratio 1 for the wide one. Scroll to the project's Chapters link, wait 3 seconds, hide everything in `main`, the header and the Chapters button with `visibility: hidden`, and take a screenshot as WebP. For `-short`, use 390x745 and ratio 2, with 664px for `100svh` and 745px for `100lvh` in the built CSS. In screen heights after the top of the section, the places are: cover 0, projects 0.88, mill and rain 1.15, road 1.29, home 1.3.
- Keyboard focus inside a hidden panel scrolls that panel into view. Picture dialogs take the arrow keys.
