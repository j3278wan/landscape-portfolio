# Example backyard and walkthrough

`dist/assets/playground/example-backyard.png` is a **photorealistic AI-generated
empty-yard image**, 1448 × 1086 pixels. It was prepared from the reference photograph
supplied by the user, who requested removing the existing landscaping to make room
for planting experiments. The image retains the reference's general arrangement:
a grey house with glass doors on the left, a brown fence on the right, a plain
lawn and a patio.

This is a generated visual-mockup background, not an original site photograph,
a completed landscape project or a to-scale plan. It is loaded as a fixed local
asset. The portfolio does not call an image-generation service or analyze a
visitor's photo. Personal photos chosen in the editor remain in the browser tab.

The example and personal-photo modes use the same perspective editor, with
separate temporary layouts and undo histories. The former drawn SVG background
and its generator have been replaced by this PNG. The plant catalog remains
independent of the background.

The editor combines the generated backyard with **seven AI-generated photorealistic
transparent plant images and 60 stylized SVG plant illustrations**. The generated
plant images are stored as lossless WebP files. They are mockup materials, not
real-specimen photographs, and the full library is not uniformly photorealistic.
See [plant artwork provenance](../dist/assets/plants/SOURCES.md).

The optional **Planting beds** tool adds two original procedural SVG mulch shapes,
created by `scripts/generate_bed_shapes.py`. Users place, move and resize them
manually under the plants, with a separate limit of six beds per canvas. These
are editable visual overlays, not detected ground surfaces or automatically
generated landscape plans.

`dist/assets/playground/walkthrough.mp4` is a **50-second interface recording**
using the generated PNG for its photo-picker step. Through the real controls it
builds 18 plants and two manual beds: lavender along the left, pink hydrangea
at the rear left, and two blue hydrangeas on the right. The central lawn and patio
stay open, and the complete composition remains visible for at least 5.2 seconds.

The final file is 50.000 seconds, 1440 × 900 H.264, with no audio and fast-start
playback. A guide must be re-recorded when its background, assets or controls
change, so the demonstration remains consistent with the working editor.

The background image is AI-generated, but the video records actual browser
interactions with the working interface, not generated garden-transformation
footage. The demonstration uses deliberately chosen positions through the editor
controls; there is no application auto-layout feature. Captions and a pointer
marker are added only in the recording tab. It has no audio, starts on request,
and includes playback controls and an equivalent text guide. Closing the dialog
or pressing Esc pauses playback.

Regenerate the interface recording with:

```sh
node scripts/record_playground_demo.cjs
```

See [the Playground guide](playground.md#the-video-guide) for recording requirements
and output files. Changing the background or editor requires a new recording so
the demonstration stays consistent with the interface.

# Homepage particles

The white **JESSIE WANG** effect in `dist/home.js` adapts the user-supplied
**ParticleText** source from [React Bits](https://reactbits.dev/). It runs as plain
JavaScript without a React runtime.

The text starts settled in its final position. Only nearby particles gently
repel and enlarge as the pointer passes, then return to rest. There is no initial
scattering animation, whole-name hover scatter or click burst. Reduced-motion
preferences retain a static readable presentation.

Copyright (c) 2026 David Haz. The full MIT + Commons Clause notice is retained in
[`REACT-BITS-LICENSE.txt`](../dist/assets/REACT-BITS-LICENSE.txt). This integration
is part of the portfolio website, not a standalone redistributed component pack.
