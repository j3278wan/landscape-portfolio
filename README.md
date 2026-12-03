# Jessie Wang — Landscape Portfolio

A personal landscape design portfolio built with HTML, CSS, and JavaScript.

[View the website](https://j3278wan.github.io/landscape-portfolio/) · [Previous link](https://jessie-wang-landscape-preview.dyeddrum8.chatgpt.site/)

## Run locally

Download and unzip this repository, then open `dist/index.html` in your browser. Keep the `dist` folder intact so all pages and images load correctly.

For the Playground review, run this from the repository folder:

```sh
python3 -m http.server 3000 --directory dist
```

Open **http://localhost:3000/playground.html**. No build step or backend is needed
for manual planting or the default recommendation demo.

## Playground review branch

`feature/playground-studio-recommendations` is an unpublished review branch based
on the earlier local-photo Playground. It has not been merged into `main`.
The GitHub Pages workflow deploys `main`; building a preview does not deploy it.

- One searchable plant library serves the sample garden and local backyard photos.
- The photo canvas fits its original aspect ratio within a compact editing area.
- Placement, resize, removal and undo remain under the user's control.
- Photos stay in browser memory, including when text recommendations are enabled.

## What the plant finder does

The default is **Demo — local rules, not live AI**. It recognizes a limited set of
English/Chinese expressions and runs without a network connection. The optional
live mode uses a server-side model adapter to extract light, care preference,
quantity and region from typed messages. Neither mode reads the photo or generates
a layout. A region is remembered as text, not treated as verified climate suitability.

The responsibilities are deliberately separated:

1. **Text interpretation:** extract stated preferences, preserve earlier answers,
   and ask about missing light. Model output is treated as untrusted input.
2. **Ordinary JavaScript:** validate allowed fields and values, filter the local
   catalog's source-backed care tags, and build reasons from those tags. Unknown
   attributes do not count as matches; at most three catalog plants are shown.
3. **The user:** choose whether to relax a filter and whether to add a suggested
   plant. **Add to canvas** selects a plant; the user then chooses its position.
   Recommendations never directly modify either canvas.

The API key belongs only in the optional server's environment, never in `dist/`
or Git. No live model or paid service is configured on this branch. See
[AI setup and limitations](docs/ai-recommendations.md) and
[plant sources and tag rules](docs/plant-catalog.md).

## Files to inspect

| Files | Purpose |
| --- | --- |
| `dist/playground.html`, `dist/playground/photo-editor.css` | Shared compact workspace, search and controls |
| `dist/playground/photo-editor.js` | Local photos, normalized plant positions, editing and mode routing |
| `dist/garden.js` | Sample scene, shared plant artwork, atmosphere and return animation |
| `dist/playground/plant-catalog.js`, `dist/assets/plants/` | Local plants, care evidence and original SVG illustrations |
| `dist/playground/recommendation-*.js`, `recommender.js`, `recommendation.css` | Extraction validation, catalog matching, configuration and recommendation UI |
| `server/` | Optional text-only model adapter; excluded from the static deployment |
| `dist/index.html`, `dist/home.css` | Larger Playground entrance and explanatory subtitle |
| `scripts/test_playground.cjs`, `tests/` | Browser regression and synthetic backyard fixtures |

More editing details are in [the Playground guide](docs/playground.md).

## Verification and remaining limits

Checks run for this review branch:

- **29 Node tests passed:** preference extraction, follow-up state, missing light,
  no matches, explicit filter changes, catalog validation, and the optional adapter's
  request, credential, timeout and error boundaries. Provider responses were mocked.
- **13 browser regression groups passed** in Chromium at 1440×900, 1366×768,
  390×844 and 320×568, including touch emulation. Covered the sample garden;
  JPG/PNG/WebP selection; search; desktop drag/drop and phone tap placement; move,
  resize, undo, reset, replace/remove photo; recommendation confirmation; and
  portfolio navigation. Landscape and portrait fixtures preserved their aspect ratios.
- A separate simulated page-restoration check passed while a text request was
  pending. Photo and Demo flows made no unexpected network requests; the mocked
  adapter received only typed messages and conversation history.
- Local links and the static build passed. Preview-inliner tests passed **4/4**.

```sh
node --test tests/recommendation-core.test.cjs tests/recommendation-server.test.cjs
node scripts/test_playground.cjs
python3 scripts/check_links.py
python3 scripts/test_build_preview.py
python3 scripts/build_public.py
```

Browser tests require Playwright and Chromium; see [test setup](docs/ai-recommendations.md#modules-and-tests).
Only synthetic backyard images were used. Real phones, Safari, real browser
back/forward-cache restoration and a live model provider have **not** been verified.
The library remains at **14 plants with sourced care tags**: the supplied expanded
plant list has not yet been imported because its PDF could not be transferred.
A readable CSV or XLSX is needed to complete that expansion.

## Downloadable preview

```sh
python3 scripts/build_playground_preview.py
```

Unzip `build/playground-studio-preview.zip` and open its HTML file. It includes a
synthetic backyard image for testing. The sample garden and local demo work without
publishing the branch or connecting a real model.
