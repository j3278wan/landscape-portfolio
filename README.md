# Jessie Wang — Landscape Portfolio

A landscape design portfolio built with HTML, CSS and plain JavaScript.

[Published website — earlier version](https://j3278wan.github.io/landscape-portfolio/) · [Previous preview](https://jessie-wang-landscape-preview.dyeddrum8.chatgpt.site/)

## Preview this version

This work is on **`feature/playground-studio-recommendations`**, an unpublished
review branch. It has not been merged into `main` or deployed. The public links
above do not show these new changes. GitHub Pages publishes `main`.

From the repository folder:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open **http://localhost:3000/index.html** to see the new homepage, then select
**Playground**. You can also open `dist/index.html` directly; keep the `dist` folder
intact. Manual planting and the default finder Demo need no backend or build step.

To make a downloadable review package:

```sh
python3 scripts/build_playground_preview.py
```

Unzip **`build/portfolio-studio-preview.zip`** and open **`index.html`**. Keep it
beside `about.html`, `contact.html` and `playground.html`. All four pages embed their required
assets, including the portrait and guide video. Home, About, Contact and Playground links
stay in this local preview; **Back to portfolio** returns to its homepage.
Project links open the existing published portfolio. The zip also
includes a generated example-yard photo and attribution. Building it does not deploy.
On About, drag the graduation card beyond its original column, tap to flip it,
or use Reset. The ordinary
portrait remains available if 3D cannot start. The package includes the React Bits
and Three.js license notices; the card runtime is bundled locally.
Contact is a custom HTML/CSS interpretation of the Contact3 reference; it does
not install the official Pro registry component.

## What changed

- The homepage has **white JESSIE WANG particles**, fitted to the available column
  on narrow screens and settled on entry. Small white flecks drift along the
  letter edges while the name stays fixed; reduced-motion mode stays still.
  Hover has a local enlarge/repel effect with a gentle spring return, and
  clicking does not scatter the name.
  The supplied React Bits effect runs as plain JavaScript, without React.
  The spring return is a custom interpretation of the Text Scatter reference;
  the official paid component is not installed.
- **Example backyard** is a photorealistic, AI-generated empty-yard image based
  on the supplied reference. It is a fixed mockup background, not a project
  photograph or a runtime AI feature. It shares the personal-photo editor, with
  independent layouts and undo histories.
- The prominent **Watch 50s guide** button opens the actual interface recording,
  with playback controls and text alternatives.
- **Surprise me** applies the reviewed 18-plant, two-bed design to **Example
  backyard only**. It is a fixed editable preset, not an AI-generated layout.
  Undo restores the previous example layout in one step; repeating the button
  without further edits does not duplicate items. Personal photos are untouched.
- The searchable library contains **67 plants**: 14 original entries, 52 screenshot
  additions and Canadian serviceberry. **Seven use AI-generated photorealistic
  transparent images; 60 still use stylized SVG illustrations.** The seven images
  are stored as lossless WebP assets, not photographs of real specimens.
- The collapsed **Planting beds** tool provides two original perspective mulch
  shapes. Place, move, resize, remove and undo them manually beneath the plants;
  each canvas allows up to six beds, separately from its 48-plant limit.
- Tightly fitted artwork and a contour highlight replace the oversized selection
  box. Plants can overlap the canvas edges while remaining recoverable.
- Personal photos remain in browser memory. Placement, resizing, removal and undo
  stay under the user's control.

See [the Playground guide](docs/playground.md), [plant names and sources](docs/plant-catalog.md)
and [example/video/particle attribution](docs/example-backyard.md).

## What the plant finder does

The default is **Demo — local rules, not live AI**. It understands a limited set
of English/Chinese expressions and matches local care tags. Only the original
**14 plants have verified care metadata**; the other 53 entries are available for
manual planting but excluded from care recommendations until reviewed.

The optional server adapter extracts light, care preference, quantity and region
from text. JavaScript validates the fields and matches catalog entries; the model
cannot introduce plants or edit a canvas. A region is remembered as text, not
verified climate suitability. **Add to canvas** selects a plant; the user chooses
its position. Neither finder mode analyzes photos or generates a layout. The
separate **Surprise me** button uses fixed local example-design data.

No model, API key or paid service is configured. Keys belong only in the optional
server's environment. See [AI setup, tests and limitations](docs/ai-recommendations.md)
for deliberate local opt-in; GitHub Pages cannot run that Node adapter.

## Files to inspect

| Files | Purpose |
| --- | --- |
| `dist/index.html`, `dist/home.css`, `dist/home.js` | Homepage copy, layout, Playground entrance and white JESSIE WANG particles |
| `dist/about.html`, `dist/about-lanyard.css`, `dist/about-lanyard.js` | Biography, graduation-card presentation, controls and flat-photo fallback |
| `dist/contact.html`, `dist/contact.css` | Contact page and its layout, including email, phone, LinkedIn and GitHub |
| `dist/vendor/lanyard.js`, `dist/vendor/THREE-LICENSE.txt` | Bundled 3D runtime and its Three.js license |
| `dist/playground.html` | Editor structure, mode buttons, library and video dialog |
| `dist/playground/photo-editor.js`, `photo-editor.css` | Shared editor, independent sessions, local photos, placement and reversible example preset |
| `dist/playground/example-design.js` | Reviewed preset positions and sizes shared by the editor and recording helper |
| `dist/playground/studio-guide.js`, `studio-guide.css` | Video dialog, pause/close behavior and return transition |
| `dist/playground/plant-catalog.js`, `dist/assets/plants/` | 67 names, seven generated cutouts, 60 SVGs, naming references and care metadata |
| `dist/assets/playground/` | Generated empty-yard PNG, manual bed shapes, UI walkthrough and poster |
| `scripts/generate_bed_shapes.py` | Creates the two original perspective mulch shapes |
| `dist/playground/recommendation-*.js`, `recommender.js`, `recommendation.css` | Finder configuration, validation, matching and UI |
| `server/` | Optional text-only model adapter; not part of the static deployment |
| `scripts/record_playground_demo.cjs` | Records the actual local UI and produces the guide video/poster |
| `scripts/build_playground_preview.py` | Packages the unpublished Home + About + Contact + Playground review |
| `scripts/test_playground.cjs`, `tests/` | Browser regression, Node tests and synthetic photo fixtures |

The old `dist/garden.js` overhead-scene code is not loaded by the current
Playground. The shared editor now owns both visible modes.

## Check and edit

The preceding Playground review passed **22 browser regression groups**, **18 homepage viewports**
and **4 preview-builder tests**. The extracted review package passed at
1440/1000/390 px over local HTTP, including the exact 18-plant/two-bed preset,
single-step Undo, photo isolation and 50-second guide. Real phones, Safari, a live
AI provider and `file://` were not verified. See [verification details](docs/playground.md#verification-and-publishing-boundary).

For the preceding About/Contact revision, Chromium checks verified the card's
30% scale increase at 1440/390/320 px, DPR 2 rendering, the entry animation and
reduced-motion behavior. Source interaction checks also passed mouse/touch drag,
tap and keyboard flip/reset, outside-card scrolling and the no-WebGL fallback.
Contact passed desktop and emulated mobile layouts
at 1440/900/390/320 px. Source and extracted-package checks passed
Home → About → Contact → Playground → Home navigation, real 3D readiness,
flip/reset, image loading and the exact email/phone/LinkedIn/GitHub links.
The package preserves the original portrait bytes and made no external requests.
Tests used loopback HTTP and SwiftShader WebGL2; Safari, physical phones and
opening the package with `file://` were not verified.

The current free-drag update passed viewport-edge mouse/touch checks at
1440/390/320 px, including release, resizing and offscreen pause/resume.
Homepage checks verified edge flecks, local spring overshoot and settling,
fixed distant dots and reduced-motion stillness. Its extracted four-page package
passed cross-column dragging, flip/reset, navigation, exact portrait bytes and
contact links, with no missing assets or unexpected external requests.

Run checks from the repository root:

```sh
node --test tests/recommendation-core.test.cjs tests/recommendation-server.test.cjs
node scripts/test_playground.cjs
python3 scripts/check_links.py
python3 scripts/test_build_preview.py
python3 scripts/build_public.py
```

Browser tests need Playwright and Chromium. They use local fixtures, desktop and
touch emulation, and mocked adapter responses. A real model provider, physical
phones and Safari are not verified by these tests. See [test setup](docs/ai-recommendations.md#modules-and-tests).

For a first edit, change the homepage subtitle in `dist/index.html`, adjust its
spacing in `dist/home.css`, or change the `text: 'JESSIE WANG'` particle setting in
`dist/home.js`. Reload the local preview after each change. Adding plants and
recording a new guide are covered in [the Playground guide](docs/playground.md).
