# Playground photo fixtures

`synthetic-backyard.png`, `.jpg`, and `.webp` are the same original 1600 × 1000 geometric backyard illustration, created specifically for automated tests. They depict no real property or person and use no client photographs, stock images, external assets, or generative image service. The visible label identifies the scene as synthetic.

`synthetic-backyard-portrait.png` is a 750 × 1000 crop of that synthetic illustration, used to check portrait proportions and overlay coordinates.

The fixture artwork and generator are provided under CC0-1.0 for unrestricted reuse. Regenerate with `python tests/fixtures/create_backyard.py` (requires Pillow). The application itself has no dependency on Pillow or these fixtures.

Tests emulate desktop and touch browser interactions; they do not represent manual testing on a physical phone. File-picker cancellation is simulated by opening the picker without choosing a file and dispatching the input's cancel event.
