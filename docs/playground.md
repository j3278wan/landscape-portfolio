# Planting Playground

The illustrated garden and backyard-photo editor share one page,
`dist/playground.html`, and one searchable plant library. The sample garden remains
the default mode. Photo dimensions are capped by viewport height so the canvas,
size slider, and library fit together on desktop.

## Run and test

Open `dist/playground.html` directly in a browser, or run
`python3 -m http.server 3000 --directory dist` and open
`http://localhost:3000/playground.html` on the same computer.

Checks:

```sh
python3 scripts/check_links.py
python3 scripts/test_build_preview.py
node scripts/test_playground.cjs
```

The browser regression needs Playwright and Chromium; see the script header for
configuration. Its backyard fixtures are synthetic test images, not client photos.

## Where to edit

- `dist/garden.js` and `dist/garden.css`: sample garden, atmosphere, and return transition.
- `dist/playground/photo-editor.js`: photo selection, library search and editing controls.
- `dist/playground/photo-editor.css`: the mode selector and photo editor layout.
- `dist/playground/plant-catalog.js`: the local plant list.
- `dist/assets/plants/`: original transparent SVG illustrations and `SOURCES.md`.
- `dist/playground/recommendation-*` and `recommender.js`: validated plant suggestions.
- `server/`: optional text-only model adapter; never included in the static website.

To add a plant, add an SVG and a catalog entry with a unique `id`, `commonName`,
`botanicalName`, `asset` and `defaultWidth`. Asset paths are relative to
`playground.html`. The width is a visual fraction of the photo, not a physical
dimension. Document the source and permission for any replacement artwork.
Recommendations also require verified `care` tags and `careSources`; see
[the catalog notes](plant-catalog.md). Missing tags are unknown, never a match.

## Local photos and editing

Photos are decoded with browser-local object URLs. There is no photo upload,
analytics, login, database or persistent photo storage. The optional recommendation
adapter receives text only; it has no access to the photo. Closing or
refreshing the page clears the photo and editing session. JPG, PNG and WebP are
accepted up to 20 MiB; very large or invalid images produce an error while keeping
the current layout.

Choose a library plant and click or tap the canvas, drag it in on desktop, or use
**Place in centre**. Select a placed plant to move, resize or remove it. Arrow
keys move a focused plant; Delete removes it. Undo reverses planting changes.
**Reset plants** clears the overlay and can be undone. Replacing or removing the
photo starts a new layout.

The editor stores normalized positions and widths rather than screen pixels;
the background image keeps its original aspect ratio. Photo behavior is isolated
from the sample garden and plant catalog, leaving room for a separate overhead view.
This version does not convert photos into plans or reconstruct 3D geometry.

Plant artwork is illustrative. The result is a **visual mockup, not a to-scale
plan** or a guarantee of plant size, suitability or future appearance.

## Preview and deployment

Development is on `feature/playground-studio-recommendations`. The live GitHub Pages
workflow publishes changes on `main`; this feature branch must not be merged or
manually deployed until reviewed. The existing Sites deployment is unchanged.

`python3 scripts/build_preview.py /tmp/portfolio-preview.html` creates a complete
offline portfolio preview, including the local plant illustrations. It does not
publish anything.

`python3 scripts/build_playground_preview.py` creates the smaller
`build/playground-studio-preview.zip` with a standalone Playground and a synthetic
test image. The default recommendation demo is entirely local. See
[AI configuration and boundaries](ai-recommendations.md) before enabling a live model.
