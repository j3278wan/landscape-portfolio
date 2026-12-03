#!/usr/bin/env python3
"""Create two original, transparent perspective planting-bed shapes for manual placement."""
from pathlib import Path
import random

OUT = Path(__file__).resolve().parents[1] / 'dist/assets/playground'
# Shapes are drawn in the example photo's normalized perspective, then tightly framed.
SHAPES = {
    'left': ('M .270 .735 L .421 .550 Q .434 .539 .445 .553 C .459 .560 .444 .580 .440 .588 C .430 .607 .430 .612 .426 .621 C .420 .650 .390 .680 .406 .709 C .416 .723 .400 .734 .382 .735 Z', (391, 555, 334, 244)),
    'right': ('M .635 .560 L 1 .915 L 1 1 L .800 1 C .850 .930 .780 .880 .790 .800 C .800 .770 .730 .760 .730 .720 C .730 .680 .640 .620 .615 .580 C .600 .568 .612 .550 .635 .560 Z', (809, 555, 639, 531)),
}
for index, (name, (d, bounds)) in enumerate(SHAPES.items()):
    x, y, w, h = bounds
    rng = random.Random(718 + index)
    chips = []
    for _ in range(1900 if name == 'right' else 900):
        cx, cy = rng.uniform(x, x+w), rng.uniform(y, y+h)
        perspective = .35 + 1.8 * ((cy-y)/h)**1.3
        length = rng.uniform(.6, 2.8) * perspective
        color = rng.choice(['#303126', '#24261e', '#3a382b', '#171b15', '#29291f'])
        chips.append(f'<path d="M{cx:.2f} {cy:.2f}l{length:.2f} {rng.uniform(-.7,.7)*length:.2f}" stroke="{color}" stroke-width="{rng.uniform(.4,.9)*perspective:.2f}" stroke-linecap="round"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}">
<title>{name.title()} curved planting bed</title><desc>Original perspective mulch shape. Manual visual mockup element, not a planting plan.</desc>
<defs><path id="bed" d="{d}" transform="scale(1448 1086)"/><clipPath id="soil"><use href="#bed"/></clipPath><filter id="edge" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation=".55"/></filter><linearGradient id="depth" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#20251b"/><stop offset="1" stop-color="#151b14"/></linearGradient></defs>
<g filter="url(#edge)"><use href="#bed" fill="url(#depth)"/><g clip-path="url(#soil)" opacity=".66">{''.join(chips)}</g></g>
</svg>'''
    (OUT / f'bed-{name}.svg').write_text(svg)
    print(f'Created bed-{name}.svg: {w}x{h}')
