# KALAR PHARMA design reference

Studied in a real browser at 1440 and 390 px: [bioagelabs.com](https://bioagelabs.com/) and the agency's [case study](https://zajno.com/work/bioage).

## What BioAge does well

| Observation | Principle we take |
| --- | --- |
| The page is one drifting colour field. Sections have no edges, boxes or rules. | Continuity comes from the ground, not from dividers. |
| Each topic gets one large graphic that pairs two scales: a body and its cells, a patient and a tablet. | Graphics explain something, and move from what you see to what is underneath. |
| One loud headline, then small, quiet copy with a lot of air. | Spend scale once per screen. |
| Text and graphic swap sides down the page. | Asymmetry with a rhythm. |
| One classical figure carries the brand (case study: "modern eternity"). | One signature object. Ours is the DNA. |
| Mobile restacks each topic, graphic first, at full width. | Mobile is composed, not shrunk. |

We do not take its purple palette, circular vignettes, orbit rings, statue, typeface or copy.

## What was weak in the previous Kalar site

- The DNA was drawn at 20 to 40% opacity behind the words, so it read as a watermark and hurt legibility.
- White, ivory and navy sections met at hard edges, which broke the journey.
- Every section opened with the same numbered capital label, headline, link and hairline.
- Large blue beads on the backbone looked like a toy model.
- Stock photographs came in mismatched shapes and crops, so they did not look like one set.
- Decorative 3D capsules, vials and crosses explained nothing.
- The image for browsers without WebGL was referenced but missing.

## Concept: one field, one molecule

The page moves night, dawn, day, night, dawn, day, night. The molecule is one object that travels through the homepage; inner pages have their own drawings and load no 3D. It is always behind the content: ground, background photograph, molecule (z 10), content (`.above`, z 20), footer (z 40), header (z 50). Behind words (`data-clear`) it recedes softly into the ground. There is never a glow, shadow or panel around text. Each shot also has its own coverage for day and night, so it is quieter where the content needs the attention.

**Photographs.** Plain frames with 20 px rounded corners, in a few set proportions: a stepped pair of upright photos on the home page, then wide and upright frames on alternating sides. The molecule passes behind them.

**Molecule.** A slim oval band for each strand, thin rounded base plates, fine rods and small nodes. Satin surfaces, off-white and deep blue strands, neutral grey and blue-grey bases. No gloss, no thick tubes, no large beads.

**Rendering.** Procedural geometry and surface maps, physically based materials, instancing, soft shadows, ambient occlusion, a faint light along the bonds, a shaft of light and fine particles at night. Shadows are redrawn on every second frame, and pixels only test the text blocks that are on screen; keep both, they pay for the rest. Water, planar reflections, flow maps and fractal trees are left out: they would add cost without explaining anything.

**Grounds.** The passages run navy, slate, cool grey, ivory over 0.84 of a screen (0.6 on phones, `--fade`). Empty scrolling is kept short on purpose: from the end of the hero copy to the next headline the camera makes its one long pull back, about 2 screens (`.hero-track`), and no other stretch without content is taller than about one screen. Long daylight stretches drift between ivory and a light cool grey (`.ground-cool`).

**Background light.** Soft lights drift slowly behind each main section and follow the scroll. They sit below the molecule, rest while off screen, and only follow the scroll with reduced motion. The scenes are defined in `src/components/ambient/scenes.ts`.

### Colour

| Token | Value | Use |
| --- | --- | --- |
| `night` | `#0B1730` | Dark ground |
| `deep` | `#10264A` | Dark ground on Business and Distribution |
| `midnight` | `#192B45` | Headlines and fills on light |
| `cobalt` | `#3158A5` | Actions, active state, second strand |
| `sky` | `#A9C0EC` | Cobalt's partner on dark ground |
| `mist` | `#E3E7EC` | Neutral grey ground |
| `ivory` | `#F5F3ED` | Light ground, text on dark |
| `ink` | `#181A1C` | Text on light |

Photographs keep their natural colour. Never tint them blue. Where a stock photo has a strong colour cast, use a corrected copy (file name ending in `-neutral`).

### Type

- **Host Grotesk** says what Kalar does. Display weight 300, body 400.
- **Newsreader** says why, and sets the brand names. Weight 300, whole lines only, never one word in a sans headline.

### Motion

**Audit.** Studied for this version: [Trilobio](https://trilo.bio), BioAge and the [Anime.js editor](https://animejs.com/editor).

| Seen | What it does for the reader | How we use it |
| --- | --- | --- |
| Trilobio holds one picture still while numbered points scroll past it | Four things read as one connected system | "Our business": a pinned picture, chapters 01 to 04, one progress line each |
| Trilobio's subject fills the frame, wide shots included | It never looks like a small ornament | The complete DNA runs from corner to corner of the screen |
| Trilobio's statements light up as they are read | Sets the reading pace without hiding text | `Reading`, for the few long statements |
| BioAge has one colour field, with copy and visual side by side | Calm, and nothing competes | Grounds and lanes, as described above |
| Anime.js draws lines first, then places marks and labels | A diagram explains itself in order | Diagrams and the Tamil Nadu map |

**System.** Anime.js is the only animation engine and the only clock: it also drives Lenis and the 3D frame. Do not add a second one.

| Kind | Pace | Used for |
| --- | --- | --- |
| Cinematic | 1200 to 2800 ms | Hero DNA, large pictures, section openings |
| Editorial | 700 to 1200 ms, stagger 40 to 120 | Headlines, copy, numbers |
| Interaction | 200 to 500 ms | Hover, menu, selection |
| Scientific | 900 to 1600 ms | Lines that draw, then their marks |

Things arrive on `out(4)` and change places on `inOut(3)`. Anything tied to the scroll is linear, because the scroll has its own glide.

- Use `useMotion` from `src/lib/motion.ts`. It cleans up after itself and does nothing with reduced motion, so the markup must be the finished state.
- Never hide the main headline until a script runs.
- Give each important animation a plain, unique `id`, and write its values in the call.

**Editing motion visually** (development only):

1. Run `npm run dev`, and `npm run editor` in a second terminal.
2. Open `http://localhost:3000/?motion`.
3. Pick an animation from the folder icon, change it, and save. The change is written to the source file, which stays the source of truth. Review it with `git diff`.

The free editor is installed. Tuning `stagger()`, `onScroll()` and springs visually needs the paid [Editor Kit](https://animejs.com/animatorkit); in the source they can be edited freely. "DNA camera story" is generated from the storyboard: view it in the editor, but edit it in `dnaChoreography.ts` or with `?camera`.

### Directing the camera

The storyboard is `src/components/three/dnaChoreography.ts`; the path is built and flown by `cameraRig.ts`.

| Part | Shots on the home page | What it shows |
| --- | --- | --- |
| 1. Discovery | `hero`, `macro`, `establish`, `approach` | A close-up of strand and bonds, then one long pull back, through a three-quarter view, to the complete structure, corner to corner over the sunrise. Only here: no other section repeats it |
| 2. Tracking | `introduction` to `formulations` | Slowly down the ladder, upright, beside the copy |
| 3. Inspection | `inspect`, `therapeutic` | A second, quieter close-up: base plates, nodes, rods and arms |
| 4. Orbit | `segments`, `emerge`, `brands` | A slow part of a turn while the four segments play |
| 5. Reveal | `distribution`, `reveal`, `mission`, `contact` | Back out to the complete structure |

Rules:

1. **The camera moves, not the molecule.** Closer means a real dolly; the lens stays at 30°, except in the shot that fills the screen with the complete molecule (`approach`: 46°, 38° on small screens). That framing is worked out from the molecule's size, the window and the menu (`fillFrame` in `cameraRig.ts`), never typed in.
2. **It always looks at its subject.** Making room for copy is a lens shift, so the subject never distorts.
3. **It keeps gliding, and it is never late.** Shots are control points of one long curve, not stops: the speed between them is even and every change of it is spread over 1.5 screens (`GLIDE`). The curve smooths the path over the page, not over time. Lenis (`lerp: 0.1`) is the only inertia. No spring or damping follows the scroll.
4. **One way round, and less than one full turn over the whole page.** Neighbouring shots under a screen apart differ in one thing, not in four. It never swings back, and scrolling up retraces the same flight.
5. **Give copy its own space.** Place the molecule in the gap between columns; receding behind words is for the moments in between.

To adjust a shot, run `next dev` and open the homepage with `?camera`. The panel shows position, target, distance and shot name, and edits the current shot live. It is not part of the production build.

Studied for this: Apple's AirPods Pro page (one object, held shots, changes of scale), igloo.inc (one continuous push and orbit), and the scroll-camera tutorials by [Codrops](https://tympanus.net/codrops/?p=103299) and [Builder.io](https://www.builder.io/blog/webgl-scroll-animation).

### Responsive

From 1024 px the molecule has a lane beside the content. Below that it is at full strength in openings between blocks of copy, and stays faintly present behind them.

## Content rules

- No packaging, certification, statistic or clinical claim is shown that the client has not supplied.
- Diagrams show textbook structures and are captioned as illustrations. They do not describe a Kalar product.
- Brand photographs are stock, and the page says so.
