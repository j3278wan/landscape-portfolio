# Shared plant catalog

`dist/playground/plant-catalog.js` is a classic script. It exposes
`window.PlaygroundPlants` for the sample garden, photo editor and local
recommendation matcher. It requires no build step or remote data request.

The current library contains 14 curated plants. The user's external plant
spreadsheet/PDF has **not** been imported into this version; no unseen rows or
cultivars have been inferred. Its catalog can be expanded once the source list
is readable.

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
- `defaultWidth` is a starting fraction of the displayed photo width. It is not
  mature width, planting distance, or real-world scale.
- `care.light` contains only supported values: `full-sun`, `part-shade`, `shade`.
  A plant can have more than one supported light category.
- `care.maintenance` is `low`, `moderate`, or `high`. A source rating of
  **Medium** maps to **moderate**. A low rating does not mean no watering,
  pruning, establishment work, or pest management.
- Each verified attribute has a source in `careSources`. Unknown attributes
  are omitted; a missing value must never count as satisfying that constraint.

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

## Evidence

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

## Adding a plant

1. Confirm the taxon and cultivar from the supplied source list. Keep unresolved
   names separate until they can be identified; do not invent a cultivar.
2. Add an original or appropriately licensed transparent SVG in
   `dist/assets/plants/`, with an accessible title and no external resources.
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
