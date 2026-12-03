# Planting Playground

`dist/playground.html` offers **Example backyard** and **Use my backyard photo**.
Both use the same perspective editor and searchable 67-plant library. The default
example is a photorealistic **AI-generated empty backyard**, prepared from the
reference image supplied for this task. It shows the grey house and glass doors
on the left, a brown fence on the right, a plain lawn and a patio. It is not an
original site photograph, completed project or to-scale plan. The PNG is a bundled
asset; the website does not generate or analyze images at runtime.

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
retains a small visible focus outline. Plant SVG viewBoxes and transparent-image
bounds fit the artwork rather than a large empty square. You can partly overlap an edge, and enough of the plant
remains visible to drag it back. This is an intentional composition choice, not a
requirement that the entire plant stay inside the image.

**Undo** reverses plant and bed changes. **Reset layout** clears both plants and
beds in the current view and can be undone. Switching between the example and
personal photo preserves separate layouts, selections and undo histories during
the session. Replacing or removing a personal photo starts a new personal-photo
layout; it does not reset the example.

Keyboard controls: choose a plant and use **Place in centre**; focus a placed plant
and use arrow keys to move it, Delete to remove it, or Ctrl/⌘ + Z to undo. Escape
finishes placement/selection without removing plants. The page's editing-tips
section repeats these controls.

The canvas keeps the background's natural aspect ratio within a viewport-height
limit. Plant positions use normalized bottom-centre anchors and widths, so browser
resizing preserves the composition. Size is a fraction of the photo, not a real
plant measurement. This is a **visual mockup**, not a planting plan, a 3D
reconstruction, or a prediction of future growth.

## Manual planting beds

Open **Planting beds** below the plant search. This section is collapsed by
default and contains **Left curved bed** and **Right curved bed**, two original
perspective mulch shapes. Choose one, then click or tap the canvas, drag it from
the tool on desktop, or use **Place in centre**. The shape is an editable overlay;
it does not detect the lawn, excavate soil or generate a planting design.

Resize a newly placed bed with the size slider. Choose **Finish placing** before
selecting or dragging an existing bed, so bed overlays do not intercept plant
placement. The selected bed's removal button reads **Remove bed**. Beds use the
same movement, removal and undo controls as plants, but always render underneath
them, including when added after the plants.

Each canvas allows **six beds and 48 plants**, with separate limits. Beds are not
plant-catalog entries and cannot be suggested by the finder. They are included
in the active layout's undo/reset history and remain separate between example
and personal-photo modes.

`python3 scripts/generate_bed_shapes.py` regenerates
`dist/assets/playground/bed-left.svg` and `bed-right.svg`. Their curves and mulch
texture are original procedural artwork; the shapes are visual aids, not measured
landscape details or construction specifications.

## Local photos and privacy

JPG, PNG and WebP are accepted up to 20 MiB. The editor rejects images over
12,000 pixels on either side or 60 megapixels. Invalid files or cancelled file
selection preserve the existing layout.

Photos are decoded through browser-local object URLs. There is no photo upload,
analytics, account or persistent photo storage. The optional recommendation
adapter receives text messages and conversation history only; it cannot read the
photo or canvas. Refreshing or closing the page clears the editing session.

## The video guide

**Watch 50s guide** opens a recording of the actual local interface. It builds
**18 plants and two manually placed beds**, with lavender along the left border,
pink hydrangea toward the rear left and two blue hydrangeas on the right. The
central lawn and patio remain open. The completed composition is held for at
least 5.2 seconds at the end, rather than disappearing immediately after planting.

The recording is 50.000 seconds at 1440 × 900, encoded as H.264 with no audio and
fast-start playback. An equivalent written guide appears below the player. The
positions and visual sizes were chosen for this example; they are not a landscape
recommendation or an automatic arrangement.

The photo-picker step uses the bundled AI-generated empty-yard PNG. The background
was generated; the recorded editing actions are real browser interactions, not
generated footage of a garden transformation. The demonstration positions were
chosen for this example and entered through the controls; they do not represent
an automatic layout feature. Captions and a pointer marker are added only in the
recording session.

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

The background is `dist/assets/playground/example-backyard.png` (1448 × 1086).
Replacing it requires updating its dimensions and description in the Playground
markup and re-recording the guide. The former SVG background and its drawing
generator are obsolete. See [the example and particle attribution](example-backyard.md).

## The catalog and finder

The library has **67 manually selectable entries**: the original 14, 52 additions
transcribed and deduplicated from the supplied screenshots, and Canadian
serviceberry (`Amelanchier canadensis`). Naming and visual-reference sources are
recorded separately from care evidence.

**Seven entries use AI-generated photorealistic transparent images**: Canadian
serviceberry, Green Velvet boxwood, English lavender, Karl Foerster feather reed
grass, Fragrant Bouquet hosta, Bigleaf hydrangea and Endless Summer hydrangea.
They are stored as lossless WebP files under `dist/assets/plants/photo/`; they are
not photographs cut from real specimens. The blue Bigleaf and pink Endless Summer
flowers are visual representations, not guarantees of cultivar or growing colour.
**The other 60 entries still use stylized SVG illustrations.** The library is not
uniformly photorealistic, and no asset establishes botanical identification,
real-world size or a cultivar's exact appearance.

Only the original **14 entries have source-backed light and maintenance tags**.
The other 53 intentionally have no verified care fields, so the finder excludes
them from care matches. Replacing an image does not add or change care metadata.
Naming/visual-reference sources do not establish care or regional suitability. See [catalog evidence and normalization](plant-catalog.md)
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
| `dist/playground/photo-editor.js` | Shared plant/bed canvas, independent example/photo state, search and editing |
| `dist/playground/photo-editor.css` | Compact layout, image sizing, contour selection and mobile controls |
| `dist/playground/studio-guide.js`, `studio-guide.css` | Video controls, accessible dialog and return-to-home transition |
| `dist/playground/plant-catalog.js` | Stable IDs, names, aliases, asset paths, care tags and references |
| `dist/assets/plants/` | 60 active SVG illustrations, seven generated transparent images and sources |
| `dist/assets/playground/` | Example background, manual mulch shapes, guide recording and poster |
| `scripts/generate_bed_shapes.py` | Original procedural bed shapes |
| `dist/playground/recommendation-*`, `recommender.js` | Validated text-based plant suggestions |
| `server/` | Optional local text-only model adapter |

The current page still uses `garden.css` for shared base styles, but no longer
loads `garden.js` or the old overhead canvas. Internally, the mode key `sample`
means **Example backyard**; both modes route through `photo-editor.js`.

To add a plant, create a suitable transparent SVG or image and a catalog entry
with a unique `id`, `commonName`, `botanicalName`, `asset` and `defaultWidth`. Paths are relative to `playground.html`.
Document naming/artwork provenance and keep unsupported care tags absent. Consult
[the catalog guide](plant-catalog.md) before adding verified recommendation fields.

## Verification and publishing boundary

The updated homepage interaction passed checks at 1440 px desktop and 390 px
mobile widths: repeated hover/click interactions left distant particles fixed,
nearby particles enlarged by at most 1.8×, and reduced-motion mode stayed static.
This is a homepage-specific check, separate from the editor and guide regression.

Confirmed checks for the current assets and guide:

- **19 Chromium regression groups** passed at desktop widths 1440/1366 and
  touch-emulated widths 390/320. They covered example/photo editing, search,
  portrait proportions, edges, manual bed placement/layering/movement/resize,
  planting over beds, undo/reset and mode separation, 50-second video controls,
  Demo finder, mocked text-only adapter and portfolio navigation. Close/Esc reset
  video time to zero. No JavaScript errors, horizontal overflow or unexpected
  photo/Demo network requests were observed.
- **11 recommendation-core tests** and **4 preview-builder tests** passed,
  including embedded bed assets.
- Source link/image checks covered **8 HTML pages, 167 references and 33 images**.
  The public-build output passed with **7 pages, 159 references and 32 images**;
  checking that output does not deploy it.
- The extracted review zip passed at **1440 px and 390 px**: 67 catalog entries,
  embedded beds/lavender/both hydrangeas, 1448 × 1086 photo dimensions,
  placement/undo, video playback and seeking to 45 seconds, close/reset, and
  Home ↔ Playground navigation. No JavaScript errors or external requests were
  observed. This package was served over local HTTP; `file://` was not tested.

The automated checks cover the example and personal-photo editors, original
image proportions, recoverable edge placement, manual beds, video controls, catalog search,
Demo finder, text-only adapter requests and portfolio navigation. Fixtures are
synthetic or generated; no client photographs are used in the tests.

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
