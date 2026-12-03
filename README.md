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
beside `playground.html`. Both pages embed their required assets, including the
guide video. **Back to portfolio** returns to this local preview homepage;
project, About and Contact links open the existing published portfolio. The zip
also includes a synthetic test photo and attribution. Building it does not deploy.

## What changed

- The homepage has interactive **white JESSIE WANG particles** and a larger Playground
  entrance with “Design your own garden.” The supplied React Bits ParticleText
  effect is adapted to plain JavaScript; there is no React runtime.
- **Example backyard** is a fictional perspective illustration. It uses the same
  editor as **Use my backyard photo**, with independent layouts and undo histories.
- **Watch 30s guide** demonstrates the actual interface: choose a photo, search,
  place, drag, resize, undo and reset. It plays on request and has text alternatives.
- The searchable library contains **66 plants**: 14 existing entries plus 52
  deduplicated additions transcribed from the supplied screenshots. New SVGs are
  original illustrations informed by researched naming and visual references.
- Tightly fitted SVG bounds and a contour highlight replace the oversized
  selection box. Plants can overlap the canvas edges while remaining recoverable.
- Personal photos remain in browser memory. Placement, resizing, removal and undo
  stay under the user's control.

See [the Playground guide](docs/playground.md), [plant names and sources](docs/plant-catalog.md)
and [example/video/particle attribution](docs/example-backyard.md).

## What the plant finder does

The default is **Demo — local rules, not live AI**. It understands a limited set
of English/Chinese expressions and matches local care tags. Only the original
**14 plants have verified care metadata**; the 52 additions are available for
manual planting but excluded from care recommendations until reviewed.

The optional server adapter extracts light, care preference, quantity and region
from text. JavaScript validates the fields and matches catalog entries; the model
cannot introduce plants or edit a canvas. A region is remembered as text, not
verified climate suitability. **Add to canvas** selects a plant; the user chooses
its position. Neither mode analyzes photos or generates a layout.

No model, API key or paid service is configured. Keys belong only in the optional
server's environment. See [AI setup, tests and limitations](docs/ai-recommendations.md)
for deliberate local opt-in; GitHub Pages cannot run that Node adapter.

## Files to inspect

| Files | Purpose |
| --- | --- |
| `dist/index.html`, `dist/home.css`, `dist/home.js` | Homepage copy, layout, Playground entrance and white JESSIE WANG particles |
| `dist/playground.html` | Editor structure, mode buttons, library and video dialog |
| `dist/playground/photo-editor.js`, `photo-editor.css` | Shared editor, independent sessions, local photos, placement and responsive controls |
| `dist/playground/studio-guide.js`, `studio-guide.css` | Video dialog, pause/close behavior and return transition |
| `dist/playground/plant-catalog.js`, `dist/assets/plants/` | All 66 names, SVGs, naming references and verified care metadata |
| `dist/assets/playground/` | Original example backyard, walkthrough video and poster |
| `dist/playground/recommendation-*.js`, `recommender.js`, `recommendation.css` | Finder configuration, validation, matching and UI |
| `server/` | Optional text-only model adapter; not part of the static deployment |
| `scripts/record_playground_demo.cjs` | Records the actual local UI and produces the guide video/poster |
| `scripts/build_playground_preview.py` | Packages the unpublished Home + Playground review |
| `scripts/test_playground.cjs`, `tests/` | Browser regression, Node tests and synthetic photo fixtures |

The old `dist/garden.js` overhead-scene code is not loaded by the current
Playground. The shared editor now owns both visible modes.

## Check and edit

Verified for this review: **17 Chromium regression groups**, **29 Node tests** and
**4 preview-builder tests** passed. Local checks covered **8 HTML pages, 165
references and 31 images**. See [the Playground verification notes](docs/playground.md#verification-and-publishing-boundary)
for the tested flows and limits.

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
