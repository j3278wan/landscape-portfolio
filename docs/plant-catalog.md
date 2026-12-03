# Shared plant catalog

`dist/playground/plant-catalog.js` is a classic script. It exposes
`window.PlaygroundPlants` for the sample garden, photo editor and local
recommendation matcher. It requires no build step or remote data request.

The current library contains **67 entries**: the original 14 plants, 52
additions based on the visible names in the user's three spreadsheet
screenshots, and a Canadian serviceberry added during the visual-quality
iteration. The screenshot transcription contains one further recognizable
concept, Black-eyed Susan, which uses the existing representative Goldsturm
entry. Repeated screenshot rows are not added twice. The original Google Sheet
and oversized PDF have not been imported as structured data; this is a
screenshot-based expansion, not a claim of reading unseen spreadsheet rows.

All 67 entries can be chosen manually in the shared library. **Only the original
14 currently carry verified care tags.** The other 53 entries intentionally omit
`care` and `careSources`, so the recommendation matcher cannot present them as
matches for light or maintenance constraints. Their separate `referenceSources`
verify naming and provide visual reference pages, not site-suitability ratings.

## Photorealistic visual assets

The catalog now selects **7 transparent WebPs and 60 original SVGs**. The WebPs
live under `dist/assets/plants/photo/`: Canadian serviceberry, Green Velvet boxwood,
English lavender, Karl Foerster feather reed grass, Fragrant Bouquet hosta,
bigleaf hydrangea and an unspecified Endless Summer hydrangea selection.
These are **AI-generated photorealistic illustrations**, created with the image
generation tool for visual mockups. They are not real-plant photographs,
photographic cutouts, botanical identification records or proof of a cultivar's
appearance. Their realistic texture does not change the catalog's evidence
rules or establish real-world size. The six existing plants keep their stable
IDs; their original SVGs remain available in `dist/assets/plants/`.

The generated PNG originals are retained in the generation workspace
(`/workspace/generated_images/`), not shipped a second time in `dist`.
The site serves lossless WebP conversions: dimensions, all alpha values and
visible RGB pixels were checked against the PNG originals and match exactly.
The encoder may change invisible RGB values beneath fully transparent pixels;
that does not change the visible imagery. This is a delivery-format conversion,
not a crop, retouch or new generation.

Canadian serviceberry is a species-level entry, `Amelanchier canadensis`. Its
common and botanical names were verified against the
[NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/amelanchier-canadensis/).
The source's photographs were not downloaded, traced or reused. No care tags
were added: serviceberry is manually selectable and cannot be returned by the
light/maintenance matcher. It is separate from the screenshot-derived list.

WebP dimensions, generation provenance and the retained SVG paths are recorded
in [`SOURCES.md`](../dist/assets/plants/SOURCES.md).

## Entry format

```js
{
  id: 'purple-coneflower',
  commonName: 'Purple coneflower',
  botanicalName: 'Echinacea purpurea',
  asset: 'assets/plants/purple-coneflower.svg',
  defaultWidth: 0.17,
  care: {
    light: ['full-sun', 'part-shade'],
    maintenance: 'low'
  },
  careSources: [{
    title: 'Source page title',
    url: 'https://example.org/exact-plant-entry',
    attributes: ['light', 'maintenance'],
    note: 'The source lists the light categories and maintenance rating.',
    checkedOn: '2026-12-02'
  }]
}
```

- `id` stays stable when labels change; placed items refer to this ID.
- `asset` is relative to `dist/playground.html`, including when opened from disk.
  It can reference an original SVG or an AI-generated transparent WebP.
- `artworkType: 'ai-generated-visualization'` marks generated raster artwork; it is
  not evidence of botanical identity, cultivar appearance or care suitability.
- `defaultWidth` is a starting fraction of the displayed photo width. It is not
  mature width, planting distance, or real-world scale.
- `care.light` contains only supported values: `full-sun`, `part-shade`, `shade`.
  A plant can have more than one supported light category.
- `care.maintenance` is `low`, `moderate`, or `high`. A source rating of
  **Medium** maps to **moderate**. A low rating does not mean no watering,
  pruning, establishment work, or pest management.
- Each verified care attribute has a source in `careSources`. Unknown attributes
  are omitted; a missing value must never count as satisfying that constraint.
- `referenceSources` documents taxon naming and visual-reference pages for new
  illustrations. It is deliberately separate from `careSources`.
- `identityStatus` is `verified` for an identifiable taxon/cultivar or
  `representative-selection` for a general species, series or unspecified
  selection. It does not describe care verification.
- `aliases` retains recognizable sheet labels and corrected spellings for search;
  an alias is not an accepted botanical name.

## Scope of matching

These tags support a small, explainable library filter. They do not establish
plant suitability from a photograph. Soil, drainage, moisture, available root
space, local hardiness, pests, toxicity, invasiveness and container winter
protection are not evaluated by these two tags. Regional names in free text
must not be treated as verified suitability data.

`location` is intentionally absent: the existing care review does not certify
these plants for a requested city, planting bed, indoor location or container.
The application should show that constraint as unverified if it is supplied.

Only explicit light categories are normalized. Dappled light is not mapped to
`shade`, and `part-shade` is not treated as full/deep shade. Where an authority
lists only part shade, the catalog retains that conservative category rather
than adding full sun from a general impression of the plant.

## Care evidence — original 14

Care fields were checked on 2 December 2026 using the exact taxon/cultivar
entries linked below. Missouri Botanical Garden evidence was available in
indexed page text; its full Plant Finder pages were not retrievable in this
session. NC State entries were available as indexed or full page text. The KPU, RHS and
Chicago Botanic Garden pages cited here were opened and inspected. These
are horticultural reference ratings, not measured performance of the plants in
Jessie's projects.

| Plant | Verified light | Maintenance | Evidence |
| --- | --- | --- | --- |
| Annabelle hydrangea | `part-shade` | `low` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?basic=hydrangea+arborescens&isprofile=1&taxonid=249034) |
| Limelight hydrangea | `full-sun`, `part-shade` | `moderate` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?adv=hydrangea+paniculata&isprofile=1&pm=1&taxonid=259054) |
| Bigleaf hydrangea | `part-shade` | `moderate` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=4&taxonid=286874&z=6) |
| Green Velvet boxwood | `full-sun`, `part-shade` | `moderate` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/buxus-green-velvet/)<br>[Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=1&pm=1&pt=2&taxonid=243327&tt=1&z=6) |
| Red-osier dogwood | `full-sun`, `part-shade` | `moderate` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279363) |
| Goldmound spirea | `full-sun`, `part-shade` | `low` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/spiraea-japonica-goldmound/) |
| Purple coneflower | `full-sun`, `part-shade` | `low` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&letter=E&taxonid=277422) |
| Black-eyed Susan | `full-sun`, `part-shade` | `low` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/rudbeckia-sullivantii-goldsturm/common-name/coneflower-goldstrum/) |
| June hosta | `part-shade`, `shade` | `low` | [Kwantlen Polytechnic University Plant Database](https://plantdatabase.kpu.ca/Plant/hoju) |
| Caradonna woodland sage | `full-sun`, `part-shade` | `low` | [Royal Horticultural Society](https://www.rhs.org.uk/plants/194596/salvia-nemorosa-caradonna/details)<br>[Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=8&taxonid=258897) |
| Walker's Low catmint | `full-sun`, `part-shade` | `low` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/nepeta-x-faassenii-walkers-low/) |
| Karl Foerster feather reed grass | `full-sun`, `part-shade` | `low` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/calamagrostis-x-acutiflora-karl-foerster/)<br>[Chicago Botanic Garden](https://www.chicagobotanic.org/plant-information/plant-finder/calamagrostis-x-acutiflora-karl-foerster-feather-reed-grass) |
| Northwind switchgrass | `full-sun` | `low` | [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/panicum-virgatum-northwind/) |
| Emerald cedar | `full-sun`, `part-shade` | `low` | [Missouri Botanical Garden Plant Finder](https://plantfinder.mobot.org/PlantFinderDetails.aspx?basic=Thuja+occidentalis+%27Smaragd%27&isprofile=1&taxonid=254004) |

Green Velvet boxwood has a source disagreement: NC State lists low maintenance,
while Missouri Botanical Garden lists medium. The catalog conservatively uses
`moderate` and records both sources. The bigleaf hydrangea illustration and care
entry are species-level; they do not claim a specific cultivar's hardiness or
reblooming characteristics.

## Screenshot expansion and taxonomy decisions

`scripts/plant-expansion.json` is the working inventory: stable IDs, normalized
names, visual habit notes, aliases, and the actually consulted reference URLs.
The original screenshots supplied names, not reliable care fields. Sources
include RHS, extension/botanical-garden databases, breeder cultivar pages and
nurseries. Some were accessible as indexed page text or image captions; these
reference pages were used for naming and visual form, never copied into artwork.
No third-party plant photos are bundled, traced, or displayed in the app.

Important normalization decisions:

- **All Golden** becomes the recognized **All Gold** Hakone grass cultivar.
- **Green Gem** is retained as `Buxus 'Green Gem'`; the sheet's species-level
  `B. microphylla` is not asserted for that hybrid cultivar.
- **Suffruticosa** belongs to `Buxus sempervirens`, correcting the sheet's
  `B. microphylla` label.
- The globe spruce shrub and its **standard** form are separate visual assets
  for the same cultivar. Standard means a trunk-supported/grafted form, not a
  second species.
- Trade names are mapped where verified: Let's Dance Diva → **SMHMLDD**;
  Incrediball → **Abetwo**; Let's Dance Sky View → **SMNHSME**; Eternity →
  **Youmetwo**; Tiny Tuff Stuff → **MAKD**; Windermere → **Aushomer**;
  Desdemona → **Auskindling**; Black Lace → **Eva**; Lavender Ice → **Tan04249**;
  Eden Climber → **Meiviolin**; Younique Pink → **Verspink**.
- **Endless Summer** names a collection. The reference page illustrates The
  Original (`Bailmer`), but the screenshot does not identify that cultivar;
  the catalog preserves an unspecified series selection.
- **Northern Exposure** is a multi-colour Heuchera group. Its cultivar and leaf
  colour are unresolved; the artwork is explicitly representative.
- **Mini Stars** is a mixed-colour New Zealand delphinium strain. Its rendered
  flowers are illustrative, not a promise of one fixed colour.
- **Rose Quartz** is hybrid creeping phlox, not tall garden phlox.
- **Osreich fern** is corrected to **ostrich fern** using its supplied botanical
  name. **Hicks Yew 47** becomes Hicks yew (`Taxus × media 'Hicksii'`); `47` is
  unexplained and is not treated as a cultivar, height or spacing.
- **Angel Face / Lavender Ice** contains two independently verified rose names,
  so it becomes two distinct assets. They are not synonyms.
- **Lifelong saxifrage** is a recognized common name of `Saxifraga paniculata`.
  Purple mountain saxifrage resolves to `Saxifraga oppositifolia`.
- White astilbe, moss phlox, blue fescue, Frikart's aster, garden phlox, Single
  Late tulips, panicle hydrangea and pink peony remain general selections.
  The pink peony's species, cultivar and flower form are unresolved. No
  popular cultivar was silently substituted for any generic row.
- The generic **Black-eyed Susan / Rudbeckia** row is represented by the
  pre-existing Goldsturm illustration. The screenshot is not evidence that
  the user's plant was that cultivar.

Duplicate source labels collapsed include Blue Emerald, Moss Phlox, Green Gem,
Astilbe, Goblet daffodil, Incrediball, Blue Globe Spruce, Sky View, Endless Summer,
Mini Stars, Fireglow, Windermere and Fragrant Bouquet. Repeated names do not
create multiple library entries.

| New catalog entry | Normalized botanical name | Scope | Naming / visual reference |
| --- | --- | --- | --- |
| English lavender | Lavandula angustifolia | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/91398/lavandula-angustifolia/details) |
| All Gold Japanese forest grass | Hakonechloa macra 'All Gold' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/198566/hakonechloa-macra-all-gold/details) |
| Green Gem boxwood | Buxus 'Green Gem' | Identified taxon / cultivar | [Reference](https://plants.ces.ncsu.edu/plants/buxus-green-gem/) |
| Green Mountain boxwood | Buxus 'Green Mountain' | Identified taxon / cultivar | [Reference](https://plants.ces.ncsu.edu/plants/buxus-green-mountain/) |
| Blue globe spruce | Picea pungens 'Glauca Globosa' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/91537/picea-pungens-glauca-group-globosa/details) |
| Blue globe spruce — standard | Picea pungens 'Glauca Globosa' (standard form) | Identified taxon / cultivar | [Reference](https://www.loennursery.com/collections/on-sale/products/pca-pn-glb) |
| Let's Dance Diva hydrangea | Hydrangea macrophylla 'SMHMLDD' | Identified taxon / cultivar | [Reference](https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=4&taxonid=366288&z=6) |
| Incrediball hydrangea | Hydrangea arborescens 'Abetwo' | Identified taxon / cultivar | [Reference](https://www.avknursery.com/product/incrediballr-hydrangea) |
| Let's Dance Sky View hydrangea | Hydrangea macrophylla × serrata 'SMNHSME' | Identified taxon / cultivar | [Reference](https://springmeadownursery.com/plantfinder/lets-dance-sky-view/) |
| Endless Summer hydrangea | Hydrangea macrophylla (Endless Summer series; cultivar unspecified) | Representative selection | [Reference](https://endlesssummerhydrangeas.com/product/the-original-reblooming-hydrangea/) |
| Eternity hydrangea | Hydrangea macrophylla 'Youmetwo' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/243634/hydrangea-macrophylla-youmetwo/details) |
| Big Daddy hydrangea | Hydrangea macrophylla 'Big Daddy' | Identified taxon / cultivar | [Reference](https://rountreenurseryandsupply.com/plant-name/Hydrangea-macrophylla-Big-Daddy) |
| Zorro hydrangea | Hydrangea macrophylla 'Zorro' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/229063/hydrangea-macrophylla-zorro-l/details) |
| Tiny Tuff Stuff hydrangea | Hydrangea serrata 'MAKD' | Identified taxon / cultivar | [Reference](https://active.inspection.gc.ca/english/plaveg/pbrpov/cropreport/hydr/app00008900e.shtml?wbdisable=false) |
| Windermere rose | Rosa 'Aushomer' | Identified taxon / cultivar | [Reference](https://www.davidaustinroses.com/products/windermere) |
| Desdemona rose | Rosa 'Auskindling' | Identified taxon / cultivar | [Reference](https://www.wagnersrosenursery.com.au/products/desdemona-auskindling) |
| Mini Stars delphinium | Delphinium 'Mini Stars' | Representative selection | [Reference](https://www.waltersgardens.com/variety.php?ID=DELDW) |
| Fireglow Japanese maple | Acer palmatum 'Fireglow' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/51073/acer-palmatum-fireglow-a/details) |
| Black Lace elderberry | Sambucus nigra f. porphyrophylla 'Eva' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/197771/sambucus-nigra-f-porphyrophylla-eva/details) |
| Erica astilbe | Astilbe 'Erica' (× arendsii) | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/1799/astilbe-erica-%C3%97-arendsii/details) |
| White garden astilbe | Astilbe (white-flowered hybrid; cultivar unspecified) | Representative selection | [Reference](https://www.rhsplants.co.uk/plants/_/astilbe-white/classid.2000047982/) |
| Whoops-a-Daisy Shasta daisy | Leucanthemum × superbum 'Whoops-a-Daisy' | Identified taxon / cultivar | [Reference](https://www.whiteflowerfarm.com/products/leucanthemum-x-superbum-whoops-a-daisy) |
| Charming Billy Siberian iris | Iris 'Charming Billy' (Siberian Group) | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/367367/iris-charming-billy-sib/details) |
| Golden Irish yew | Taxus baccata Fastigiata Aurea Group | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/144184/taxus-baccata-fastigiata-aurea-group/details) |
| Silver Bullet hosta | Hosta 'Silver Bullet' | Identified taxon / cultivar | [Reference](https://www.waltersgardens.com/variety.php?ID=HSSBU) |
| Fragrant Bouquet hosta | Hosta 'Fragrant Bouquet' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/102561/hosta-fragrant-bouquet-v/details) |
| Northern Exposure coral bells | Heuchera Northern Exposure Group | Representative selection | [Reference](https://plants.ces.ncsu.edu/plants/heuchera-northern-exposuretm-group/common-name/coral-bells/) |
| Ostrich fern | Matteuccia struthiopteris | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/10920/matteuccia-struthiopteris/details) |
| Goblet daffodil | Narcissus 'Goblet' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/154301/narcissus-goblet-1/details) |
| Hicks yew | Taxus × media 'Hicksii' | Identified taxon / cultivar | [Reference](https://dawesarb.arboretumexplorer.org/taxon-2594.aspx) |
| Moss phlox | Phlox subulata | Representative selection | [Reference](https://www.rhs.org.uk/plants/97337/phlox-subulata/details) |
| Blue Emerald creeping phlox | Phlox subulata 'Blue Emerald' | Identified taxon / cultivar | [Reference](https://www.waltersgardens.com/variety.php?ID=PHSBE) |
| Rose Quartz phlox | Phlox 'Rose Quartz' | Identified taxon / cultivar | [Reference](https://www.waltersgardens.com/variety.php?ID=PHSRQ) |
| Blue fescue | Festuca glauca | Representative selection | [Reference](https://www.rhs.org.uk/plants/7181/festuca-glauca-vill/details) |
| Purple mountain saxifrage | Saxifraga oppositifolia | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/16684/saxifraga-oppositifolia-7/details) |
| Lifelong saxifrage | Saxifraga paniculata | Identified taxon / cultivar | [Reference](https://hortflora.rbg.vic.gov.au/taxon/ad94c1ac-5340-11e7-b82b-005056b0018f) |
| Frikart's aster | Aster × frikartii | Representative selection | [Reference](https://www.rhs.org.uk/plants/98260/aster-%C3%97-frikartii/details) |
| Coronation Gold yarrow | Achillea 'Coronation Gold' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/95560/achillea-coronation-gold/details) |
| Garden phlox | Phlox paniculata | Representative selection | [Reference](https://www.rhs.org.uk/plants/12736/phlox-paniculata/details) |
| Summer Blues delphinium | Delphinium grandiflorum 'Summer Blues' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/207803/delphinium-grandiflorum-summer-blues-summer-series/details) |
| Bleu Aimable tulip | Tulipa 'Bleu Aimable' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/51166/tulipa-bleu-aimable-5/details) |
| Cool Crystal tulip | Tulipa 'Cool Crystal' | Identified taxon / cultivar | [Reference](https://www.farmergracy.co.uk/products/tulip-cool-crystal-bulbs-uk) |
| Single late tulip | Tulipa (Single Late Group; cultivar unspecified) | Representative selection | [Reference](https://pacificbulbsociety.org/pbswiki/index.php/TulipaHybrids) |
| Angel Face rose | Rosa 'Angel Face' | Identified taxon / cultivar | [Reference](https://artsnursery.com/products/rosa-angel-face-2790) |
| Lavender Ice rose | Rosa 'Tan04249' | Identified taxon / cultivar | [Reference](https://knightsroses.com.au/product/lavender-ice/) |
| Eden climbing rose | Rosa 'Meiviolin' | Identified taxon / cultivar | [Reference](https://starrosesandplants.com/plants/eden-climber/) |
| Amber Waves coral bells | Heuchera 'Amber Waves' | Identified taxon / cultivar | [Reference](https://www.terranovanurseries.com/product/heuchera-amber-waves/) |
| Angelina's Teacup stonecrop | Sedum 'Angelina’s Teacup' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/505475/sedum-angelinas-teacup/details) |
| Younique Pink astilbe | Astilbe 'Verspink' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/298968/astilbe-younique-pink-verspink-younique-series/details) |
| Suffruticosa boxwood | Buxus sempervirens 'Suffruticosa' | Identified taxon / cultivar | [Reference](https://www.rhs.org.uk/plants/99372/buxus-sempervirens-suffruticosa/details) |
| Panicle hydrangea | Hydrangea paniculata | Representative selection | [Reference](https://www.rhs.org.uk/plants/trials-awards/plant-trial-results/hydrangea-paniculata) |
| Pink peony | Paeonia (pink-flowered selection; species unspecified) | Representative selection | [Reference](https://homegarden.cahnr.uconn.edu/factsheets/peonies/) |

## Adding a plant

1. Confirm the taxon and cultivar from the supplied source list. Keep unresolved
   names separate until they can be identified; do not invent a cultivar.
2. Add an original or appropriately licensed transparent SVG, WebP or PNG in
   `dist/assets/plants/`. Include an accessible title in SVGs, keep resources
   local, and document the media type and provenance. Clearly label any
   AI-generated artwork as a visualization rather than a photograph.
3. Add a unique catalog entry. Copy existing field names; keep unsupported care
   fields absent until checked.
4. Consult the exact taxon's authoritative care entry. Add its URL, the
   attributes it supports, a short evidence note and review date. Do not infer
   maintenance from the illustration or from a generic genus description.
5. Check the SVG loads in both editing modes and can be exported without a
   cross-origin request. Check catalog IDs and asset paths remain unique.

Artwork provenance is documented in
[`dist/assets/plants/SOURCES.md`](../dist/assets/plants/SOURCES.md). The SVGs are
representative visual mockups and not copied plant photographs.
