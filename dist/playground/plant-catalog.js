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
    "asset": "assets/plants/bigleaf-hydrangea.svg",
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
    ]
  },
  {
    "id": "green-velvet-boxwood",
    "commonName": "Green Velvet boxwood",
    "botanicalName": "Buxus 'Green Velvet'",
    "asset": "assets/plants/green-velvet-boxwood.svg",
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
    ]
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
    "asset": "assets/plants/feather-reed-grass.svg",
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
    ]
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
  }
];
