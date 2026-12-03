# Plant finder: Demo rules and the optional text adapter

The Playground ships in **Demo — local rules, not live AI** mode. It uses a small
English/Chinese parser and the local plant catalog. No model, provider, API key or
paid service is configured. Manual planting and Demo work without a backend.

The optional server adapter is implemented for local review. It has not been
verified against a real model. Configuring it does not turn the project into a
photo-analysis tool or an automatic landscape designer.

## How the pieces work

```text
Typed message + previous preferences
                 |
      Demo: local text rules
                 OR
      Optional adapter: model extracts fields
                 |
      Validate fields and current-message evidence
                 |
      Match the local catalog's care tags
                 |
      Show up to three options and tag-based reasons
                 |
      User selects Add to canvas, then chooses a position
```

These are three separate responsibilities:

1. **Interpret text.** Record explicit preferences and ask for missing sunlight.
   Demo recognizes supported phrases; server mode requests structured extraction
   from a configured model. Neither route reads a photograph.
2. **Apply ordinary JavaScript rules.** Validate the allowed fields, merge stated
   changes with earlier preferences, and filter known catalog entries. Plant IDs,
   illustrations and explanations come from local data and code, not model output.
3. **Let the user edit.** A recommendation does not insert, resize, move, delete or
   arrange plants. **Add to canvas** selects a catalog plant in the active editor.
   The user then chooses where to place it. Changing filters or resetting the chat
   leaves both canvases unchanged.

### Fixed example preset is separate

The editor's **Surprise me** button applies a reviewed local composition of
18 plants and two beds only to **Example backyard**. It is not part of the finder
or model adapter: no prompt, API call or photo interpretation is involved. The
result stays editable, one Undo restores the prior example layout, and applying
the same unchanged preset again does not duplicate items. The personal-photo
session is untouched. Its data lives in `example-design.js`, shared with the
recording helper; the finder cannot call this preset.

### Supported preferences

| Field | Accepted values | What it controls |
| --- | --- | --- |
| `light` | `full-sun`, `part-shade`, `shade` | Required catalog filter. Without it, the finder asks one sunlight question. |
| `maintenance` | `low`, `moderate`, `high`, or unspecified | Exact match to a recorded care tag. Unspecified means no care filter. |
| `count` | An integer from 1 to 48, or unspecified | Remembers the requested count; displays at most three candidate options. It is not an automatic planting quantity. |
| `location` | Literal location text, up to 120 characters | Displays a region note. It does not verify climate or change catalog matches. |

The sunlight convention is full sun at six or more hours, part shade from two to
under six hours, and shade below two hours. The parser supports some literal
phrases and hour statements, not arbitrary natural-language descriptions.
Negations and conflicting statements are handled conservatively rather than
converted into guessed preferences. For example, “not low maintenance” does not
mean “high maintenance”.

The shared library contains **67 manually selectable plants**: the original 14,
52 additions transcribed and deduplicated from the supplied screenshots, and
Canadian serviceberry. **Only the original 14 have verified care metadata.** The
other 53 entries have naming and visual references but intentionally omit care
fields; they are excluded from recommendation matches until those fields are
reviewed. Matching checks recorded
light and, when requested, maintenance tags. Unknown tags do not satisfy a filter.
The first matching entries in catalog order are shown; this is not a horticultural
ranking or a claim that these are the best plants for the site. A no-match response
keeps the filters and offers explicit ways to change them.

Soil, drainage, available space, hardiness, toxicity, local invasiveness, container
conditions and establishment care are not evaluated. “Toronto” is a remembered
location, not evidence of Toronto suitability. See [catalog scope and care
sources](plant-catalog.md) and [artwork provenance](../dist/assets/plants/SOURCES.md).
Illustrations are representative mockups, not species-identification evidence or
to-scale planting symbols.

### The model is deliberately constrained

The server asks for a JSON-schema response containing only the four preferences
and evidence quotes. It ignores model-supplied plants, IDs, HTML, reasons and
scene instructions. Each non-null extracted value must also:

- use an allowed value and type;
- include an exact evidence substring from the **current** user message;
- agree with the local parser's interpretation of that current message.

Earlier conversation is supplied as context, but an old quotation cannot revive a
preference the user has since changed. Explicit local changes and conflicts take
precedence. Existing preferences are kept by the local state merger when the new
message does not change them.

This guard also limits the optional model's usefulness: an otherwise reasonable
paraphrase that the local parser cannot corroborate is rejected. Server mode is
an integration boundary to review, not a promise of broader language coverage.
It has no authority to invent plant facts or silently relax a filter. A provider
failure shows an error and preserves previous preferences; it does not silently
switch to Demo while claiming live AI worked.

## Photos, messages and browser state

The **Example backyard** and **Use my backyard photo** modes share one editor
with independent temporary layouts. The example is an AI-generated empty-yard
image used as a fixed local asset. The local photo picker decodes a selected photo in the
browser and keeps it in the current tab's memory. “No photo upload” means
there is no photo transmission to the recommendation service; it does not mean
the local photo-editing feature was removed.

In Demo, the finder makes no model or recommendation API requests. Local website
assets still load normally, and opening a care-reference link visits its external
source.

In server mode, the browser sends exactly this shape to the adapter:

```json
{
  "message": "3 low-maintenance plants for shade in Toronto",
  "history": [
    { "role": "user", "content": "Earlier typed message" },
    { "role": "assistant", "content": "Earlier finder reply" }
  ]
}
```

There is no image, file, photo URL, canvas export, plant position or scene state in
this request. The adapter forwards the text conversation and its extraction
instructions to the configured provider. Messages are limited to 1,000 characters;
up to eight previous user/assistant entries are retained for the request. The
server accepts only the documented text fields and has no photo-processing route.

The conversation, preferences and photo-editing session are not saved to a
project database or browser storage. Refreshing or closing the page clears them.
**Reset chat** clears only the finder state. Once a provider is enabled, its own
handling of the text is outside the browser's local-memory behavior.

## Run the default Demo

From the repository root:

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open `http://localhost:3000/playground.html` and choose **Plant finder · Demo**.
Opening `dist/playground.html` directly also supports the local Demo. The adapter
setup below requires the HTTP origin instead of a `file://` page.

Try these messages in order:

1. `I am in Toronto. I want 3 low-maintenance plants.`
2. `Shade.`
3. `Actually full sun.`

The first message should ask about sunlight without inventing it. The second
should retain the count, care preference and region. The third should change
only the stated light preference. `我在多伦多，光照是阴地，想要3种低维护植物。` is a
supported Chinese example. Try `High-maintenance plants for shade` to inspect the
current catalog's no-match flow; filters remain unchanged until you choose to
change them.

## Optional local server setup

These steps are for a later, deliberate opt-in. They are **not required for Demo**,
and no provider has been activated as part of this implementation. Submitting a
message after enabling a paid provider may incur that provider's charges.

Use Node.js 20.6 or later for the built-in `--env-file` option; a current Node LTS
is suitable. The adapter itself uses Node built-ins and needs no npm packages.

1. Keep the static frontend running at `http://localhost:3000` as above.
2. Create the local environment file once, without replacing an existing file:

   ```sh
   cp -n server/.env.example server/.env
   ```

   `server/.env` is ignored by Git. The template contains no credentials.
   Keep the real key exclusively in this server-side file or the server's process
   environment. Never put it in `dist/`, a browser script, a URL, or a committed file.

3. Edit `server/.env` in an editor:

   | Setting | Purpose |
   | --- | --- |
   | `RECOMMENDATION_HOST=127.0.0.1` | Bind only to this computer's loopback interface. |
   | `RECOMMENDATION_PORT=8787` | Local adapter port. |
   | `RECOMMENDATION_ALLOWED_ORIGIN=http://localhost:3000` | Exact frontend origin; `localhost` and `127.0.0.1` are different origins. |
   | `RECOMMENDATION_TIMEOUT_MS=8000` | Provider timeout; accepted range is 100–20,000 ms. |
   | `RECOMMENDATION_API_URL` | Your provider's full HTTPS Chat Completions endpoint, typically ending in `/v1/chat/completions`. |
   | `RECOMMENDATION_MODEL` | The exact model ID you choose from that provider. |
   | `RECOMMENDATION_API_KEY` | Your provider key, used as a server-side Bearer credential. |

   The provider and selected model must support an OpenAI-compatible Chat
   Completions request, `response_format.type: "json_schema"`, strict JSON-schema
   output, and the `choices[0].message.content` response shape. Compatibility is
   not established merely by offering an “OpenAI-compatible” endpoint. The URL
   must use HTTPS and cannot contain URL credentials, query parameters or a
   fragment. The code does not choose a provider or model for you.

   Leave the URL, model and key empty to keep the adapter unconfigured. With any
   of the three absent, extraction returns `503` without contacting a provider.

4. Start the adapter in a second terminal, from the repository root:

   ```sh
   node --env-file=server/.env server/recommendations-server.js
   ```

   `http://127.0.0.1:8787/health` reports `ok` and whether all three settings are
   present. `configured: true` checks configuration presence only; it is not a
   successful model call or a credential validation.

5. Only when ready to send text to that provider, edit
   `dist/playground/recommendation-config.js`:

   ```js
   window.PlaygroundRecommendationConfig = Object.freeze({
     mode: 'server',
     endpoint: 'http://127.0.0.1:8787/api/recommendations/extract'
   });
   ```

   This public configuration contains an endpoint, **never a key**. Reload the
   frontend. The panel identifies server mode as **AI text parsing · local catalog
   matching**. Its first submitted message can contact the configured provider.

To return to the default, set `mode: 'demo'` and `endpoint: ''`, reload, and stop
the adapter with Ctrl+C. Do not ship a localhost endpoint to public visitors.

### Troubleshooting and deployment boundary

- **Not configured / 503:** supply all three provider settings, or restore Demo.
- **Origin error:** open the exact frontend origin in
  `RECOMMENDATION_ALLOWED_ORIGIN`; do not use a file preview for live mode.
- **Cannot be reached:** confirm the adapter process is running and its port
  matches the public endpoint configuration.
- **Timeout or provider error:** check your selected provider/model's structured
  output support. The UI preserves the prior preferences. Error responses do not
  expose the provider key or raw provider response.
- **429:** the local adapter allows 20 extraction requests per client address per
  minute. Wait before retrying.

The adapter also bounds request bodies and provider responses, checks the local
Host header and exact Origin, and rejects unexpected request fields. These are
local-review controls, not a production authentication or billing system.

The adapter intentionally binds only to loopback. GitHub Pages can serve the
static frontend but cannot run this Node process. No public API hosting,
authentication, account management, billing limits or production monitoring is
deployed. A future public integration needs a separately hosted API and those
controls; the frontend's support for an HTTPS endpoint does not provide them.

## Modules and tests

| File | Responsibility |
| --- | --- |
| [`recommendation-config.js`](../dist/playground/recommendation-config.js) | Public mode and endpoint; defaults to Demo. |
| [`recommendation-core.js`](../dist/playground/recommendation-core.js) | Shared parser, field/evidence validation, state merging and deterministic catalog matching; usable in browser and Node. |
| [`recommender.js`](../dist/playground/recommender.js) | Accessible panel, conversation, explicit filter choices, text-only request, errors and manual Add action. |
| [`recommendation.css`](../dist/playground/recommendation.css) | Finder layout and responsive controls. |
| [`plant-catalog.js`](../dist/playground/plant-catalog.js) | Local plant IDs, labels, SVG paths and source-backed care tags. |
| [`photo-editor.js`](../dist/playground/photo-editor.js) | Shared library and active-editor selection boundary; photo manipulation remains separate from recommendations. |
| [`recommendations-server.js`](../server/recommendations-server.js) | Optional local HTTP adapter, provider request and response validation. |
| [`server/.env.example`](../server/.env.example) | Empty provider configuration template, with local defaults. |

Run the checks from the repository root:

```sh
node --test tests/recommendation-core.test.cjs tests/recommendation-server.test.cjs
node scripts/test_playground.cjs
python3 scripts/check_links.py
```

The Node tests cover parser/state/catalog rules and the adapter with a mocked
provider. The Playwright regression covers both editor modes, finder interactions,
responsive layouts, explicit insertion, and an intercepted local adapter response.
Its request checks include the text-only payload after selecting a synthetic
backyard photo. These tests do not contact a real model or incur model charges.

The browser script requires the `playwright` Node package and Chromium. It uses
`/usr/bin/chromium` by default; set `CHROMIUM_PATH` to your installed executable if
needed. `PLAYGROUND_TEST_PORT` can change its temporary local server port and
`PLAYGROUND_TEST_OUTPUT` can change where screenshots and results are written.
The script header documents these settings. Test commands and mocked coverage
are not evidence that a real provider's credentials, schema support or language
quality have been verified.

## Explaining the project in an interview

> I built an interactive landscape portfolio with a shared local plant library
> and one manual editor with independent example-backyard and personal-photo
> layouts. All 67 library plants can be placed manually; only 14 currently have
> verified care metadata for recommendations. The plant finder defaults to a deterministic
> bilingual demo. I also implemented an optional server-side model adapter for
> extracting four text preferences, with strict validation and local catalog
> matching. The model cannot choose new plant IDs or edit the canvas. A separate
> Surprise me button applies an authored, reversible preset only to the example
> backyard. Personal photos stay in the browser and outside that preset.
> The real model integration still needs provider-specific verification.

Useful code to walk through is `extractLocal` → `turn` → `catalogMatches` in the
core, followed by the explicit `selectPlant` call in the UI. For the optional
adapter, explain the JSON schema and `validateEvidenceExtraction`: a structured
response alone is not enough; the value must be supported by the current message
and the permitted local vocabulary.

## Possible later work

Broader text understanding requires a deliberate revision of the evidence checks
and new contradiction/correction tests. More useful horticultural matching needs
reviewed catalog fields and sources for climate, soil and other relevant factors.
Public model use requires separate hosting, authentication and spending controls.
Photo analysis or model-generated layouts for arbitrary personal photos would
be distinct features with new data flows and user choices. The fixed, reversible
example preset does not provide these capabilities.
