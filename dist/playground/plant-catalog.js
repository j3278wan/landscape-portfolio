/* Local illustration catalog. Paths are relative to dist/playground.html.
   defaultWidth is a starting fraction of the photo width, not a mature plant size.
   care contains only source-backed tags. Missing fields are unknown, not matches.
   See docs/plant-catalog.md for evidence and normalization rules. */
'use strict';
window.PlaygroundPlants = [
  {
    "id": "annabelle-hydrangea",
    "commonName": "Annabelle hydrangea",
    "botanicalName": "Hydrangea arborescens 'Annabelle'",
    "asset": "assets/plants/annabelle-hydrangea.svg",
    "defaultWidth": 0.22,
    "care": {
      "light": [
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Hydrangea arborescens 'Annabelle'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?basic=hydrangea+arborescens&isprofile=1&taxonid=249034",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists part shade and low maintenance. This catalog uses the listed light category conservatively.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "limelight-hydrangea",
    "commonName": "Limelight hydrangea",
    "botanicalName": "Hydrangea paniculata 'Limelight'",
    "asset": "assets/plants/limelight-hydrangea.svg",
    "defaultWidth": 0.22,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "moderate"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Hydrangea paniculata 'Limelight'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?adv=hydrangea+paniculata&isprofile=1&pm=1&taxonid=259054",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun to part shade and medium maintenance; medium maps to moderate.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "bigleaf-hydrangea",
    "commonName": "Bigleaf hydrangea",
    "botanicalName": "Hydrangea macrophylla",
    "asset": "assets/plants/photo/bigleaf-hydrangea.webp",
    "defaultWidth": 0.22,
    "care": {
      "light": [
        "part-shade"
      ],
      "maintenance": "moderate"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Hydrangea macrophylla",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=4&taxonid=286874&z=6",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists part shade and medium maintenance; medium maps to moderate. Species-level entry, not a named cultivar.",
        "checkedOn": "2026-12-02"
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "green-velvet-boxwood",
    "commonName": "Green Velvet boxwood",
    "botanicalName": "Buxus 'Green Velvet'",
    "asset": "assets/plants/photo/green-velvet-boxwood.webp",
    "defaultWidth": 0.18,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "moderate"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Buxus 'Green Velvet'",
        "url": "https://plants.ces.ncsu.edu/plants/buxus-green-velvet/",
        "attributes": [
          "light"
        ],
        "note": "Lists full sun and partial shade, plus dappled sunlight. Dappled sunlight is not treated as deep shade.",
        "checkedOn": "2026-12-02"
      },
      {
        "title": "Missouri Botanical Garden Plant Finder — Buxus 'Green Velvet'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=1&pm=1&pt=2&taxonid=243327&tt=1&z=6",
        "attributes": [
          "maintenance"
        ],
        "note": "Lists medium maintenance. NC State rates it low; this catalog conservatively retains moderate where the sources differ.",
        "checkedOn": "2026-12-02"
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "red-osier-dogwood",
    "commonName": "Red-osier dogwood",
    "botanicalName": "Cornus sericea",
    "asset": "assets/plants/red-osier-dogwood.svg",
    "defaultWidth": 0.23,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "moderate"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Cornus sericea",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279363",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun to part shade and medium maintenance; medium maps to moderate.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "goldmound-spirea",
    "commonName": "Goldmound spirea",
    "botanicalName": "Spiraea japonica 'Goldmound'",
    "asset": "assets/plants/goldmound-spirea.svg",
    "defaultWidth": 0.18,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Spiraea japonica 'Goldmound'",
        "url": "https://plants.ces.ncsu.edu/plants/spiraea-japonica-goldmound/",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun, partial shade and low maintenance. The same entry notes potential self-seeding and suckering.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "purple-coneflower",
    "commonName": "Purple coneflower",
    "botanicalName": "Echinacea purpurea",
    "asset": "assets/plants/purple-coneflower.svg",
    "defaultWidth": 0.17,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Echinacea purpurea",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&letter=E&taxonid=277422",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun to part shade and low maintenance.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "black-eyed-susan",
    "commonName": "Black-eyed Susan",
    "botanicalName": "Rudbeckia fulgida 'Goldsturm'",
    "asset": "assets/plants/black-eyed-susan.svg",
    "defaultWidth": 0.17,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Rudbeckia sullivantii 'Goldsturm'",
        "url": "https://plants.ces.ncsu.edu/plants/rudbeckia-sullivantii-goldsturm/common-name/coneflower-goldstrum/",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists low maintenance; best in full sun and tolerant of partial shade. The source treats the same Goldsturm cultivar under Rudbeckia sullivantii.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "june-hosta",
    "commonName": "June hosta",
    "botanicalName": "Hosta 'June'",
    "asset": "assets/plants/june-hosta.svg",
    "defaultWidth": 0.19,
    "care": {
      "light": [
        "part-shade",
        "shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "Kwantlen Polytechnic University Plant Database — Hosta 'June'",
        "url": "https://plantdatabase.kpu.ca/Plant/hoju",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists part sun/part shade, filtered shade, deep shade and low maintenance.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "caradonna-sage",
    "commonName": "Caradonna woodland sage",
    "botanicalName": "Salvia nemorosa 'Caradonna'",
    "asset": "assets/plants/caradonna-sage.svg",
    "defaultWidth": 0.16,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "Royal Horticultural Society — Salvia nemorosa 'Caradonna'",
        "url": "https://www.rhs.org.uk/plants/194596/salvia-nemorosa-caradonna/details",
        "attributes": [
          "light"
        ],
        "note": "Lists full sun and partial shade.",
        "checkedOn": "2026-12-02"
      },
      {
        "title": "Missouri Botanical Garden Plant Finder — Salvia nemorosa 'Caradonna'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=8&taxonid=258897",
        "attributes": [
          "maintenance"
        ],
        "note": "Lists low maintenance.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "walkers-low-catmint",
    "commonName": "Walker's Low catmint",
    "botanicalName": "Nepeta × faassenii 'Walker's Low'",
    "asset": "assets/plants/walkers-low-catmint.svg",
    "defaultWidth": 0.18,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Nepeta × faassenii 'Walker's Low'",
        "url": "https://plants.ces.ncsu.edu/plants/nepeta-x-faassenii-walkers-low/",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun, partial shade and low maintenance. The source also records Nepeta racemosa as a previous name.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "feather-reed-grass",
    "commonName": "Karl Foerster feather reed grass",
    "botanicalName": "Calamagrostis × acutiflora 'Karl Foerster'",
    "asset": "assets/plants/photo/feather-reed-grass.webp",
    "defaultWidth": 0.17,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Calamagrostis × acutiflora 'Karl Foerster'",
        "url": "https://plants.ces.ncsu.edu/plants/calamagrostis-x-acutiflora-karl-foerster/",
        "attributes": [
          "light"
        ],
        "note": "Lists full sun and partial shade.",
        "checkedOn": "2026-12-02"
      },
      {
        "title": "Chicago Botanic Garden — Calamagrostis × acutiflora 'Karl Foerster'",
        "url": "https://www.chicagobotanic.org/plant-information/plant-finder/calamagrostis-x-acutiflora-karl-foerster-feather-reed-grass",
        "attributes": [
          "maintenance"
        ],
        "note": "Explicitly describes this cultivar as low maintenance.",
        "checkedOn": "2026-12-02"
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "northwind-switchgrass",
    "commonName": "Northwind switchgrass",
    "botanicalName": "Panicum virgatum 'Northwind'",
    "asset": "assets/plants/northwind-switchgrass.svg",
    "defaultWidth": 0.17,
    "care": {
      "light": [
        "full-sun"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "NC State Extension Plant Toolbox — Panicum virgatum 'Northwind'",
        "url": "https://plants.ces.ncsu.edu/plants/panicum-virgatum-northwind/",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun and low maintenance; warns that excessive shade can cause loss of form.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "emerald-cedar",
    "commonName": "Emerald cedar",
    "botanicalName": "Thuja occidentalis 'Smaragd'",
    "asset": "assets/plants/emerald-cedar.svg",
    "defaultWidth": 0.18,
    "care": {
      "light": [
        "full-sun",
        "part-shade"
      ],
      "maintenance": "low"
    },
    "careSources": [
      {
        "title": "Missouri Botanical Garden Plant Finder — Thuja occidentalis 'Smaragd'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?basic=Thuja+occidentalis+%27Smaragd%27&isprofile=1&taxonid=254004",
        "attributes": [
          "light",
          "maintenance"
        ],
        "note": "Lists full sun to part shade and low maintenance.",
        "checkedOn": "2026-12-02"
      }
    ]
  },
  {
    "id": "english-lavender",
    "commonName": "English lavender",
    "botanicalName": "Lavandula angustifolia",
    "asset": "assets/plants/photo/english-lavender.webp",
    "defaultWidth": 0.18,
    "aliases": [
      "England Lavender"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Lavandula angustifolia",
        "url": "https://www.rhs.org.uk/plants/91398/lavandula-angustifolia/details",
        "note": "English lavender normalized from the common name; no cultivar supplied."
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "all-gold-hakone-grass",
    "commonName": "All Gold Japanese forest grass",
    "botanicalName": "Hakonechloa macra 'All Gold'",
    "asset": "assets/plants/all-gold-hakone-grass.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Hakone Grass All Golden",
      "Hakone grass"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hakonechloa macra 'All Gold'",
        "url": "https://www.rhs.org.uk/plants/198566/hakonechloa-macra-all-gold/details",
        "note": "All Golden normalized to the recognized cultivar All Gold."
      }
    ]
  },
  {
    "id": "green-gem-boxwood",
    "commonName": "Green Gem boxwood",
    "botanicalName": "Buxus 'Green Gem'",
    "asset": "assets/plants/green-gem-boxwood.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Buxus 'Green Gem'",
        "url": "https://plants.ces.ncsu.edu/plants/buxus-green-gem/",
        "note": "Hybrid cultivar retained at genus level; the screenshot species B. microphylla is not asserted."
      }
    ]
  },
  {
    "id": "green-mountain-boxwood",
    "commonName": "Green Mountain boxwood",
    "botanicalName": "Buxus 'Green Mountain'",
    "asset": "assets/plants/green-mountain-boxwood.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Buxus 'Green Mountain'",
        "url": "https://plants.ces.ncsu.edu/plants/buxus-green-mountain/",
        "note": "Verified hybrid cultivar; upright pyramidal habit."
      }
    ]
  },
  {
    "id": "blue-globe-spruce",
    "commonName": "Blue globe spruce",
    "botanicalName": "Picea pungens 'Glauca Globosa'",
    "asset": "assets/plants/blue-globe-spruce.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Picea pungens 'Glauca Globosa'",
        "url": "https://www.rhs.org.uk/plants/91537/picea-pungens-glauca-group-globosa/details",
        "note": "RHS styles this cultivar Picea pungens (Glauca Group) Globosa; Glauca Globosa is its common trade spelling."
      }
    ]
  },
  {
    "id": "standard-blue-globe-spruce",
    "commonName": "Blue globe spruce — standard",
    "botanicalName": "Picea pungens 'Glauca Globosa' (standard form)",
    "asset": "assets/plants/standard-blue-globe-spruce.svg",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Picea pungens 'Glauca Globosa' (standard form)",
        "url": "https://www.loennursery.com/collections/on-sale/products/pca-pn-glb",
        "note": "The same blue globe cultivar trained/grafted as a standard; retained as a distinct visual form, not a different species."
      }
    ]
  },
  {
    "id": "lets-dance-diva-hydrangea",
    "commonName": "Let's Dance Diva hydrangea",
    "botanicalName": "Hydrangea macrophylla 'SMHMLDD'",
    "asset": "assets/plants/lets-dance-diva-hydrangea.svg",
    "defaultWidth": 0.2,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla 'SMHMLDD'",
        "url": "https://plantfinder.mobot.org/PlantFinderDetails.aspx?isprofile=0&pt=4&taxonid=366288&z=6",
        "note": "Lets Dance Diva is the trade name for SMHMLDD; lacecap cultivar."
      }
    ]
  },
  {
    "id": "incrediball-hydrangea",
    "commonName": "Incrediball hydrangea",
    "botanicalName": "Hydrangea arborescens 'Abetwo'",
    "asset": "assets/plants/incrediball-hydrangea.svg",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea arborescens 'Abetwo'",
        "url": "https://www.avknursery.com/product/incrediballr-hydrangea",
        "note": "Incrediball is the trade name for Abetwo; large white ball-shaped inflorescences."
      }
    ]
  },
  {
    "id": "lets-dance-sky-view-hydrangea",
    "commonName": "Let's Dance Sky View hydrangea",
    "botanicalName": "Hydrangea macrophylla × serrata 'SMNHSME'",
    "asset": "assets/plants/lets-dance-sky-view-hydrangea.svg",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla × serrata 'SMNHSME'",
        "url": "https://springmeadownursery.com/plantfinder/lets-dance-sky-view/",
        "note": "Breeder page identifies cultivar and blue flowers opening with green eyes."
      }
    ]
  },
  {
    "id": "endless-summer-hydrangea",
    "commonName": "Endless Summer hydrangea",
    "botanicalName": "Hydrangea macrophylla (Endless Summer series; cultivar unspecified)",
    "asset": "assets/plants/photo/endless-summer-hydrangea.webp",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla (Endless Summer series; cultivar unspecified)",
        "url": "https://endlesssummerhydrangeas.com/product/the-original-reblooming-hydrangea/",
        "note": "The brand includes named cultivars; the reference shows The Original Bailmer, but the sheet does not specify The Original, so that cultivar is not assigned."
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "eternity-hydrangea",
    "commonName": "Eternity hydrangea",
    "botanicalName": "Hydrangea macrophylla 'Youmetwo'",
    "asset": "assets/plants/eternity-hydrangea.svg",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla 'Youmetwo'",
        "url": "https://www.rhs.org.uk/plants/243634/hydrangea-macrophylla-youmetwo/details",
        "note": "RHS records Eternity as Youmetwo, not Youmeone/Forever; double-flowered mophead."
      }
    ]
  },
  {
    "id": "big-daddy-hydrangea",
    "commonName": "Big Daddy hydrangea",
    "botanicalName": "Hydrangea macrophylla 'Big Daddy'",
    "asset": "assets/plants/big-daddy-hydrangea.svg",
    "defaultWidth": 0.22,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla 'Big Daddy'",
        "url": "https://rountreenurseryandsupply.com/plant-name/Hydrangea-macrophylla-Big-Daddy",
        "note": "Named cultivar confirmed on nursery reference page with plant images."
      }
    ]
  },
  {
    "id": "zorro-hydrangea",
    "commonName": "Zorro hydrangea",
    "botanicalName": "Hydrangea macrophylla 'Zorro'",
    "asset": "assets/plants/zorro-hydrangea.svg",
    "defaultWidth": 0.2,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea macrophylla 'Zorro'",
        "url": "https://www.rhs.org.uk/plants/229063/hydrangea-macrophylla-zorro-l/details",
        "note": "Named lacecap cultivar confirmed by RHS."
      }
    ]
  },
  {
    "id": "tiny-tuff-stuff-hydrangea",
    "commonName": "Tiny Tuff Stuff hydrangea",
    "botanicalName": "Hydrangea serrata 'MAKD'",
    "asset": "assets/plants/tiny-tuff-stuff-hydrangea.svg",
    "defaultWidth": 0.2,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hydrangea serrata 'MAKD'",
        "url": "https://active.inspection.gc.ca/english/plaveg/pbrpov/cropreport/hydr/app00008900e.shtml?wbdisable=false",
        "note": "Canadian plant breeders rights record maps trade name to MAKD and describes small habit and double sterile lacecap flowers."
      },
      {
        "title": "Tiny Tuff Stuff photo reference",
        "url": "https://hydrangea.com/products/tiny-tuff-stuff-mountain-hydrangea",
        "note": "Photo search reference for the low shrub and pale lacecap clusters; image not downloaded or reused."
      }
    ]
  },
  {
    "id": "windermere-rose",
    "commonName": "Windermere rose",
    "botanicalName": "Rosa 'Aushomer'",
    "asset": "assets/plants/windermere-rose.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Rosa 'Aushomer'",
        "url": "https://www.davidaustinroses.com/products/windermere",
        "note": "Breeder identifies Windermere as Aushomer; a shrub rose, not the optional standard form."
      }
    ]
  },
  {
    "id": "desdemona-rose",
    "commonName": "Desdemona rose",
    "botanicalName": "Rosa 'Auskindling'",
    "asset": "assets/plants/desdemona-rose.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Rosa 'Auskindling'",
        "url": "https://www.wagnersrosenursery.com.au/products/desdemona-auskindling",
        "note": "Desdemona trade name maps to Auskindling; peach-pink buds opening white."
      }
    ]
  },
  {
    "id": "mini-stars-delphinium",
    "commonName": "Mini Stars delphinium",
    "botanicalName": "Delphinium 'Mini Stars'",
    "asset": "assets/plants/mini-stars-delphinium.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Candle larkspur Mini Stars"
    ],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Delphinium 'Mini Stars'",
        "url": "https://www.waltersgardens.com/variety.php?ID=DELDW",
        "note": "New Zealand hybrid seed strain with multiple flower colours; not a single fixed-colour cultivar."
      }
    ]
  },
  {
    "id": "fireglow-japanese-maple",
    "commonName": "Fireglow Japanese maple",
    "botanicalName": "Acer palmatum 'Fireglow'",
    "asset": "assets/plants/fireglow-japanese-maple.svg",
    "defaultWidth": 0.28,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Acer palmatum 'Fireglow'",
        "url": "https://www.rhs.org.uk/plants/51073/acer-palmatum-fireglow-a/details",
        "note": "Verified cultivar with pointed palmate leaves and red seasonal foliage."
      }
    ]
  },
  {
    "id": "black-lace-elderberry",
    "commonName": "Black Lace elderberry",
    "botanicalName": "Sambucus nigra f. porphyrophylla 'Eva'",
    "asset": "assets/plants/black-lace-elderberry.svg",
    "defaultWidth": 0.24,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Sambucus nigra f. porphyrophylla 'Eva'",
        "url": "https://www.rhs.org.uk/plants/197771/sambucus-nigra-f-porphyrophylla-eva/details",
        "note": "Black Lace is a trade name/synonym for Eva; finely dissected dark leaves and pink flower umbels."
      }
    ]
  },
  {
    "id": "erica-astilbe",
    "commonName": "Erica astilbe",
    "botanicalName": "Astilbe 'Erica' (× arendsii)",
    "asset": "assets/plants/erica-astilbe.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "False spirea",
      "Arendsii hybrid astilbe"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Astilbe 'Erica' (× arendsii)",
        "url": "https://www.rhs.org.uk/plants/1799/astilbe-erica-%C3%97-arendsii/details",
        "note": "RHS accepted name for the Arendsii hybrid; pale purplish-pink plumes."
      }
    ]
  },
  {
    "id": "white-astilbe",
    "commonName": "White garden astilbe",
    "botanicalName": "Astilbe (white-flowered hybrid; cultivar unspecified)",
    "asset": "assets/plants/white-astilbe.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Garden Astilbe White"
    ],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Astilbe (white-flowered hybrid; cultivar unspecified)",
        "url": "https://www.rhsplants.co.uk/plants/_/astilbe-white/classid.2000047982/",
        "note": "Generic white-flowered selection only; Saxifragaceae in the sheet is a family, not a cultivar."
      }
    ]
  },
  {
    "id": "whoops-a-daisy",
    "commonName": "Whoops-a-Daisy Shasta daisy",
    "botanicalName": "Leucanthemum × superbum 'Whoops-a-Daisy'",
    "asset": "assets/plants/whoops-a-daisy.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Shasta daisy"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Leucanthemum × superbum 'Whoops-a-Daisy'",
        "url": "https://www.whiteflowerfarm.com/products/leucanthemum-x-superbum-whoops-a-daisy",
        "note": "Named dwarf Shasta daisy, fluffy white petals and golden centres."
      }
    ]
  },
  {
    "id": "charming-billy-iris",
    "commonName": "Charming Billy Siberian iris",
    "botanicalName": "Iris 'Charming Billy' (Siberian Group)",
    "asset": "assets/plants/charming-billy-iris.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Iris 'Charming Billy' (Siberian Group)",
        "url": "https://www.rhs.org.uk/plants/367367/iris-charming-billy-sib/details",
        "note": "RHS Siberian Group entry; also sold as Iris sibirica Charming Billy."
      }
    ]
  },
  {
    "id": "golden-irish-yew",
    "commonName": "Golden Irish yew",
    "botanicalName": "Taxus baccata Fastigiata Aurea Group",
    "asset": "assets/plants/golden-irish-yew.svg",
    "defaultWidth": 0.15,
    "aliases": [
      "Irish yew",
      "Fastigiata Aurea"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Taxus baccata Fastigiata Aurea Group",
        "url": "https://www.rhs.org.uk/plants/144184/taxus-baccata-fastigiata-aurea-group/details",
        "note": "RHS treats the supplied Fastigiata Aurea name as a group; golden columnar yew, not plain green Irish yew."
      }
    ]
  },
  {
    "id": "silver-bullet-hosta",
    "commonName": "Silver Bullet hosta",
    "botanicalName": "Hosta 'Silver Bullet'",
    "asset": "assets/plants/silver-bullet-hosta.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Plantain lily Silver Bullet"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hosta 'Silver Bullet'",
        "url": "https://www.waltersgardens.com/variety.php?ID=HSSBU",
        "note": "Named cultivar with thick rounded blue leaves and near-white flowers."
      }
    ]
  },
  {
    "id": "fragrant-bouquet-hosta",
    "commonName": "Fragrant Bouquet hosta",
    "botanicalName": "Hosta 'Fragrant Bouquet'",
    "asset": "assets/plants/photo/fragrant-bouquet-hosta.webp",
    "defaultWidth": 0.18,
    "aliases": [
      "Plantain lily Fragrant Bouquet"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Hosta 'Fragrant Bouquet'",
        "url": "https://www.rhs.org.uk/plants/102561/hosta-fragrant-bouquet-v/details",
        "note": "Broad bright-green leaves with narrow cream margins; pale purple flower trumpets."
      }
    ],
    "artworkType": "ai-generated-visualization"
  },
  {
    "id": "northern-exposure-heuchera",
    "commonName": "Northern Exposure coral bells",
    "botanicalName": "Heuchera Northern Exposure Group",
    "asset": "assets/plants/northern-exposure-heuchera.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Coral bells Northern Exposure"
    ],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Heuchera Northern Exposure Group",
        "url": "https://plants.ces.ncsu.edu/plants/heuchera-northern-exposuretm-group/common-name/coral-bells/",
        "note": "Series includes several foliage colours. Screenshot does not specify its colour cultivar; the asset is a representative group illustration."
      }
    ]
  },
  {
    "id": "ostrich-fern",
    "commonName": "Ostrich fern",
    "botanicalName": "Matteuccia struthiopteris",
    "asset": "assets/plants/ostrich-fern.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Osreich fern"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Matteuccia struthiopteris",
        "url": "https://www.rhs.org.uk/plants/10920/matteuccia-struthiopteris/details",
        "note": "Corrects sheet spelling Osreich to ostrich fern; upright shuttlecock fronds."
      }
    ]
  },
  {
    "id": "goblet-daffodil",
    "commonName": "Goblet daffodil",
    "botanicalName": "Narcissus 'Goblet'",
    "asset": "assets/plants/goblet-daffodil.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Narcissus 'Goblet'",
        "url": "https://www.rhs.org.uk/plants/154301/narcissus-goblet-1/details",
        "note": "Trumpet/Division 1 cultivar with ivory-white petals and a yellow trumpet."
      }
    ]
  },
  {
    "id": "hicks-yew",
    "commonName": "Hicks yew",
    "botanicalName": "Taxus × media 'Hicksii'",
    "asset": "assets/plants/hicks-yew.svg",
    "defaultWidth": 0.15,
    "aliases": [
      "Hicks Yew 47"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Taxus × media 'Hicksii'",
        "url": "https://dawesarb.arboretumexplorer.org/taxon-2594.aspx",
        "note": "Hicks yew maps to Hicksii; Taxaceae is a family. The unexplained sheet value 47 is omitted, not used as a cultivar or dimension."
      }
    ]
  },
  {
    "id": "moss-phlox",
    "commonName": "Moss phlox",
    "botanicalName": "Phlox subulata",
    "asset": "assets/plants/moss-phlox.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Phlox subulata",
        "url": "https://www.rhs.org.uk/plants/97337/phlox-subulata/details",
        "note": "Generic species only; pink shown illustratively, not as a fixed species or cultivar colour."
      }
    ]
  },
  {
    "id": "blue-emerald-phlox",
    "commonName": "Blue Emerald creeping phlox",
    "botanicalName": "Phlox subulata 'Blue Emerald'",
    "asset": "assets/plants/blue-emerald-phlox.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Creeping phlox Blue Emerald"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Phlox subulata 'Blue Emerald'",
        "url": "https://www.waltersgardens.com/variety.php?ID=PHSBE",
        "note": "Exact cultivar name supported; low carpet with lavender-blue flowers."
      }
    ]
  },
  {
    "id": "rose-quartz-phlox",
    "commonName": "Rose Quartz phlox",
    "botanicalName": "Phlox 'Rose Quartz'",
    "asset": "assets/plants/rose-quartz-phlox.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Phlox 'Rose Quartz'",
        "url": "https://www.waltersgardens.com/variety.php?ID=PHSRQ",
        "note": "Spring Bling hybrid creeping phlox. Genus plus cultivar avoids asserting ambiguous species parentage."
      }
    ]
  },
  {
    "id": "blue-fescue",
    "commonName": "Blue fescue",
    "botanicalName": "Festuca glauca",
    "asset": "assets/plants/blue-fescue.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Festuca glauca",
        "url": "https://www.rhs.org.uk/plants/7181/festuca-glauca-vill/details",
        "note": "Species-level blue fescue; no Elijah Blue or other cultivar is inferred."
      }
    ]
  },
  {
    "id": "purple-mountain-saxifrage",
    "commonName": "Purple mountain saxifrage",
    "botanicalName": "Saxifraga oppositifolia",
    "asset": "assets/plants/purple-mountain-saxifrage.svg",
    "defaultWidth": 0.15,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Saxifraga oppositifolia",
        "url": "https://www.rhs.org.uk/plants/16684/saxifraga-oppositifolia-7/details",
        "note": "Common name resolves the generic genus in the sheet; a low cushion with purple flowers."
      }
    ]
  },
  {
    "id": "lifelong-saxifrage",
    "commonName": "Lifelong saxifrage",
    "botanicalName": "Saxifraga paniculata",
    "asset": "assets/plants/lifelong-saxifrage.svg",
    "defaultWidth": 0.15,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Saxifraga paniculata",
        "url": "https://hortflora.rbg.vic.gov.au/taxon/ad94c1ac-5340-11e7-b82b-005056b0018f",
        "note": "Royal Botanic Gardens Victoria identifies Lifelong Saxifrage; evergreen rosettes, silver/chalky leaf edges and white flowers."
      }
    ]
  },
  {
    "id": "frikarts-aster",
    "commonName": "Frikart's aster",
    "botanicalName": "Aster × frikartii",
    "asset": "assets/plants/frikarts-aster.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Aster × frikartii",
        "url": "https://www.rhs.org.uk/plants/98260/aster-%C3%97-frikartii/details",
        "note": "Hybrid taxon only; no Monch or other cultivar inferred."
      }
    ]
  },
  {
    "id": "coronation-gold-yarrow",
    "commonName": "Coronation Gold yarrow",
    "botanicalName": "Achillea 'Coronation Gold'",
    "asset": "assets/plants/coronation-gold-yarrow.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Achillea 'Coronation Gold'",
        "url": "https://www.rhs.org.uk/plants/95560/achillea-coronation-gold/details",
        "note": "Genus plus cultivar retained rather than assigning an inferred species."
      }
    ]
  },
  {
    "id": "garden-phlox",
    "commonName": "Garden phlox",
    "botanicalName": "Phlox paniculata",
    "asset": "assets/plants/garden-phlox.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Phlox paniculata",
        "url": "https://www.rhs.org.uk/plants/12736/phlox-paniculata/details",
        "note": "Generic garden phlox; upright domed flower clusters. No particular cultivar or guaranteed flower colour."
      }
    ]
  },
  {
    "id": "summer-blues-delphinium",
    "commonName": "Summer Blues delphinium",
    "botanicalName": "Delphinium grandiflorum 'Summer Blues'",
    "asset": "assets/plants/summer-blues-delphinium.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Delphinium grandiflorum 'Summer Blues'",
        "url": "https://www.rhs.org.uk/plants/207803/delphinium-grandiflorum-summer-blues-summer-series/details",
        "note": "Summer Series cultivar; a low clump with short flowering stalks and sky-blue flowers."
      }
    ]
  },
  {
    "id": "bleu-aimable-tulip",
    "commonName": "Bleu Aimable tulip",
    "botanicalName": "Tulipa 'Bleu Aimable'",
    "asset": "assets/plants/bleu-aimable-tulip.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Tulipa 'Bleu Aimable'",
        "url": "https://www.rhs.org.uk/plants/51166/tulipa-bleu-aimable-5/details",
        "note": "Single Late Group; blue-lilac colour rather than true blue."
      }
    ]
  },
  {
    "id": "cool-crystal-tulip",
    "commonName": "Cool Crystal tulip",
    "botanicalName": "Tulipa 'Cool Crystal'",
    "asset": "assets/plants/cool-crystal-tulip.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Tulipa 'Cool Crystal'",
        "url": "https://www.farmergracy.co.uk/products/tulip-cool-crystal-bulbs-uk",
        "note": "Cultivar photo reference shows a full double, fringed berry-pink flower with white edges; Fringed Group."
      }
    ]
  },
  {
    "id": "single-late-tulip",
    "commonName": "Single late tulip",
    "botanicalName": "Tulipa (Single Late Group; cultivar unspecified)",
    "asset": "assets/plants/single-late-tulip.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Tulipa (Single Late Group; cultivar unspecified)",
        "url": "https://pacificbulbsociety.org/pbswiki/index.php/TulipaHybrids",
        "note": "Division 5 reference photographs establish simple late tulip form; no cultivar or colour inferred."
      }
    ]
  },
  {
    "id": "angel-face-rose",
    "commonName": "Angel Face rose",
    "botanicalName": "Rosa 'Angel Face'",
    "asset": "assets/plants/angel-face-rose.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Floribunda Angel Face"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Rosa 'Angel Face'",
        "url": "https://artsnursery.com/products/rosa-angel-face-2790",
        "note": "Named lavender/mauve floribunda; separate from Lavender Ice despite the shared screenshot row."
      }
    ]
  },
  {
    "id": "lavender-ice-rose",
    "commonName": "Lavender Ice rose",
    "botanicalName": "Rosa 'Tan04249'",
    "asset": "assets/plants/lavender-ice-rose.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Floribunda Lavender Ice"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Rosa 'Tan04249'",
        "url": "https://knightsroses.com.au/product/lavender-ice/",
        "note": "Lavender Ice trade name maps to Tan04249; compact floribunda with very full silver-lilac blooms."
      }
    ]
  },
  {
    "id": "eden-climbing-rose",
    "commonName": "Eden climbing rose",
    "botanicalName": "Rosa 'Meiviolin'",
    "asset": "assets/plants/eden-climbing-rose.svg",
    "defaultWidth": 0.25,
    "aliases": [
      "Rosa Eden Climber",
      "Pierre de Ronsard"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Rosa 'Meiviolin'",
        "url": "https://starrosesandplants.com/plants/eden-climber/",
        "note": "Breeder identifies Eden Climber as Meiviolin; retain long climbing canes as its visual form."
      }
    ]
  },
  {
    "id": "amber-waves-heuchera",
    "commonName": "Amber Waves coral bells",
    "botanicalName": "Heuchera 'Amber Waves'",
    "asset": "assets/plants/amber-waves-heuchera.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Coral bells Amber Waves"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Heuchera 'Amber Waves'",
        "url": "https://www.terranovanurseries.com/product/heuchera-amber-waves/",
        "note": "Breeder reference: ruffled amber-gold foliage becoming tawny/khaki with small white flowers."
      }
    ]
  },
  {
    "id": "angelinas-teacup-sedum",
    "commonName": "Angelina's Teacup stonecrop",
    "botanicalName": "Sedum 'Angelina’s Teacup'",
    "asset": "assets/plants/angelinas-teacup-sedum.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Angelina's Teacup"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Sedum 'Angelina’s Teacup'",
        "url": "https://www.rhs.org.uk/plants/505475/sedum-angelinas-teacup/details",
        "note": "Genus plus cultivar retained; dwarf yellow-green succulent foliage, no inferred species."
      }
    ]
  },
  {
    "id": "younique-pink-astilbe",
    "commonName": "Younique Pink astilbe",
    "botanicalName": "Astilbe 'Verspink'",
    "asset": "assets/plants/younique-pink-astilbe.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Japonica Hybrid Younique Pink"
    ],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Astilbe 'Verspink'",
        "url": "https://www.rhs.org.uk/plants/298968/astilbe-younique-pink-verspink-younique-series/details",
        "note": "Younique Pink trade name maps to Verspink; compact rose-pink plumes."
      }
    ]
  },
  {
    "id": "suffruticosa-boxwood",
    "commonName": "Suffruticosa boxwood",
    "botanicalName": "Buxus sempervirens 'Suffruticosa'",
    "asset": "assets/plants/suffruticosa-boxwood.svg",
    "defaultWidth": 0.18,
    "aliases": [],
    "identityStatus": "verified",
    "referenceSources": [
      {
        "title": "Buxus sempervirens 'Suffruticosa'",
        "url": "https://www.rhs.org.uk/plants/99372/buxus-sempervirens-suffruticosa/details",
        "note": "Corrects the sheet species Buxus microphylla to Buxus sempervirens for this cultivar."
      }
    ]
  },
  {
    "id": "panicle-hydrangea",
    "commonName": "Panicle hydrangea",
    "botanicalName": "Hydrangea paniculata",
    "asset": "assets/plants/panicle-hydrangea.svg",
    "defaultWidth": 0.23,
    "aliases": [],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Hydrangea paniculata",
        "url": "https://www.rhs.org.uk/plants/trials-awards/plant-trial-results/hydrangea-paniculata",
        "note": "Species-level entry; no cultivar is supplied. Representative conical cream-white panicles."
      }
    ]
  },
  {
    "id": "pink-peony",
    "commonName": "Pink peony",
    "botanicalName": "Paeonia (pink-flowered selection; species unspecified)",
    "asset": "assets/plants/pink-peony.svg",
    "defaultWidth": 0.18,
    "aliases": [
      "Peony Pink"
    ],
    "identityStatus": "representative-selection",
    "referenceSources": [
      {
        "title": "Paeonia (pink-flowered selection; species unspecified)",
        "url": "https://homegarden.cahnr.uconn.edu/factsheets/peonies/",
        "note": "Generic pink peony. Species, cultivar, herbaceous/tree type and single/double flower form are not resolved; representative illustration only."
      }
    ]
  },
  {
    "id": "canadian-serviceberry",
    "commonName": "Canadian serviceberry",
    "botanicalName": "Amelanchier canadensis",
    "asset": "assets/plants/photo/canadian-serviceberry.webp",
    "defaultWidth": 0.24,
    "aliases": [
      "Serviceberry",
      "Shadblow serviceberry",
      "Eastern serviceberry"
    ],
    "identityStatus": "verified",
    "artworkType": "ai-generated-visualization",
    "referenceSources": [
      {
        "title": "NC State Extension Plant Toolbox — Amelanchier canadensis",
        "url": "https://plants.ces.ncsu.edu/plants/amelanchier-canadensis/",
        "note": "Confirms Canadian serviceberry as a common name of Amelanchier canadensis. This species-level name reference does not validate the AI-generated image as botanical identification or supply care tags."
      }
    ]
  }
];
