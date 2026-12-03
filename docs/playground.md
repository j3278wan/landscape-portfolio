# Planting Playground

`dist/playground.html` offers **Example backyard** and **Use my backyard photo**.
Both use the same perspective editor and searchable 66-plant library. The default
example is a fictional eye-level backyard illustration, replacing the old overhead
scene. It is not a client photograph, completed design or to-scale plan.

## Open the current preview

From the repository root:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open `http://localhost:3000/index.html` to see the white JESSIE WANG particle homepage, then
follow **Playground**. For the editor alone, open
`http://localhost:3000/playground.html`. Directly opening `dist/index.html` also
works for the static pages and local finder Demo.

For a review zip:

```sh
python3 scripts/build_playground_preview.py
```

Open **`index.html` inside the unzipped `build/portfolio-studio-preview.zip`**.
Keep `index.html` and `playground.html` together. Both contain embedded assets,
including the walkthrough; **Back to portfolio** stays within this local preview.
Project, About and Contact links deliberately open the existing published site,
which does not yet show these changes. A synthetic `sample-backyard.png` is
included for trying the local photo picker. No page is published by this command.

## Editing a backyard

Choose a library plant, then click or tap the canvas, drag it from the library on
desktop, or use **Place in centre**. Search recognizes common names, botanical
names and available aliases. Selecting a plant does not place it automatically.

Click a placed plant to select it. Drag it to move it, use the size slider, or
choose **Remove plant**. Selected artwork has a contour highlight; keyboard focus
retains a small visible focus outline. SVG viewBoxes fit the visible plant rather
than a large empty square. You can partly overlap an edge, and enough of the plant
remains visible to drag it back. This is an intentional composition choice, not a
requirement that the entire plant stay inside the image.

**Undo** reverses plant changes. **Reset plants** affects the current view only and
can be undone. Switching between the example and personal photo preserves separate
plants, selections and undo histories during the session. Replacing or removing a
personal photo starts a new personal-photo layout; it does not reset the example.

Keyboard controls: choose a plant and use **Place in centre**; focus a placed plant
and use arrow keys to move it, Delete to remove it, or Ctrl/⌘ + Z to undo. Escape
finishes placement/selection without removing plants. The page's editing-tips
section repeats these controls.

The canvas keeps the background's natural aspect ratio within a viewport-height
limit. Plant positions use normalized bottom-centre anchors and widths, so browser
resizing preserves the composition. Size is a fraction of the photo, not a real
plant measurement. This is a **visual mockup**, not a planting plan, a 3D
reconstruction, or a prediction of future growth.

## Local photos and privacy

JPG, PNG and WebP are accepted up to 20 MiB. The editor rejects images over
12,000 pixels on either side or 60 megapixels. Invalid files or cancelled file
selection preserve the existing layout.

Photos are decoded through browser-local object URLs. There is no photo upload,
analytics, account or persistent photo storage. The optional recommendation
adapter receives text messages and conversation history only; it cannot read the
photo or canvas. Refreshing or closing the page clears the editing session.

## The 30-second guide

**Watch 30s guide** opens a recording of the actual local interface, demonstrating
photo selection, search, placement, dragging, resizing, undo and reset. It uses a
rasterized copy of the original fictional example for the photo-picker step, not
customer material or generated transformation footage. Captions and a pointer
marker are added only in the recording session.

The video has playback controls and no audio. It starts only when requested;
closing the dialog or pressing Esc pauses it and returns focus. Equivalent text
steps remain available, including when video loading fails. Background-tab
visibility changes pause playback.

To regenerate the assets after changing the interface:

```sh
node scripts/record_playground_demo.cjs
```

This development helper requires Node, Playwright with its video recorder,
Chromium, `ffmpeg` and `ffprobe`. It writes
`dist/assets/playground/walkthrough.mp4` and `walkthrough-poster.jpg`.
`CHROMIUM_PATH`, `PLAYGROUND_DEMO_PORT` and `PLAYGROUND_DEMO_OUTPUT` customize the
browser path, local recording-server port and temporary recording directory.
Run the guide through once after recording, then rebuild the review zip.

The background can be regenerated separately with
`python3 scripts/create_example_backyard.py`. See
[the example and particle attribution](example-backyard.md).

## The catalog and finder

The library has **66 manually selectable entries**. The 52 additions were
transcribed and deduplicated from the supplied spreadsheet screenshots and
researched for naming and visual form. Reference photos are not bundled or copied
into the artwork. The original SVG illustrations have cropped viewBoxes that fit
the visible plant.

Only the original **14 entries have source-backed light and maintenance tags**.
The new 52 intentionally have no verified care fields, so the finder excludes
them from care matches. Naming/visual-reference sources do not establish care or
regional suitability. See [catalog evidence and normalization](plant-catalog.md)
and [artwork provenance](../dist/assets/plants/SOURCES.md).

The finder defaults to **Demo — local rules, not live AI**. Its suggestions never
change either canvas. **Add to canvas** selects a plant for the current view and
leaves placement to the user. The model adapter remains optional and unconfigured;
see [AI configuration and boundaries](ai-recommendations.md).

## Where to edit

| File | Responsibility |
| --- | --- |
| `dist/index.html`, `dist/home.css`, `dist/home.js` | Homepage entry and plain-JavaScript white JESSIE WANG particles |
| `dist/playground.html` | Editor structure, text, mode controls and guide dialog |
| `dist/playground/photo-editor.js` | Shared canvas, independent example/photo state, search and editing |
| `dist/playground/photo-editor.css` | Compact layout, image sizing, contour selection and mobile controls |
| `dist/playground/studio-guide.js`, `studio-guide.css` | Video controls, accessible dialog and return-to-home transition |
| `dist/playground/plant-catalog.js` | Stable IDs, names, aliases, SVG paths, care tags and references |
| `dist/assets/plants/` | Original transparent plant illustrations and sources |
| `dist/assets/playground/` | Example background, guide recording and poster |
| `dist/playground/recommendation-*`, `recommender.js` | Validated text-based plant suggestions |
| `server/` | Optional local text-only model adapter |

The current page still uses `garden.css` for shared base styles, but no longer
loads `garden.js` or the old overhead canvas. Internally, the mode key `sample`
means **Example backyard**; both modes route through `photo-editor.js`.

To add a plant, create an SVG and a catalog entry with a unique `id`, `commonName`,
`botanicalName`, `asset` and `defaultWidth`. Paths are relative to `playground.html`.
Document naming/artwork provenance and keep unsupported care tags absent. Consult
[the catalog guide](plant-catalog.md) before adding verified recommendation fields.

## Verification and publishing boundary

The final automated review passed:

- **17 Chromium regression groups:** example editing (2), personal photos at
  1440×900, 1366×768, 390×844 and 320×568 (4), portrait layouts (2), recoverable
  edge placement (2), video controls (2), Demo finder (3), mocked adapter (1) and
  portfolio navigation (1). No JavaScript errors or horizontal overflow were
  observed. Photo and Demo flows made no unexpected network requests.
- **29 Node tests** covering recommendation rules and the mocked server adapter,
  plus **4 preview-builder tests**.
- Local link/image checks across **8 HTML pages, 165 references and 31 images**.

The browser checks also assert 66 manually selectable entries with 14 verified
care entries, alias search, separate example/photo state and text-only adapter
requests. The guide was verified as a 30-second recording; opening the page does
not autoplay it, while Watch starts playback and Close/Esc pause and reset it.
Tests use fictional/synthetic images, not client photographs.

```sh
node --test tests/recommendation-core.test.cjs tests/recommendation-server.test.cjs
node scripts/test_playground.cjs
python3 scripts/check_links.py
python3 scripts/test_build_preview.py
```

The browser script needs Playwright and Chromium; its header lists path, port and
output options. Desktop/touch behavior was tested through browser emulation;
physical phones, Safari and a real AI provider remain unverified. Pending-request
page restoration was simulated, not proof of actual back/forward-cache admission.

This work remains on `feature/playground-studio-recommendations`. GitHub Pages
publishes `main`; the branch is for review and has not been merged or deployed.
The review zip is local. The optional Node adapter is not included in static
hosting, and no paid model service is enabled.
