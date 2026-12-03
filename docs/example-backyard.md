# Example backyard and walkthrough

`dist/assets/playground/example-backyard.svg` is an original, fictional eye-level
garden illustration created for this portfolio. It is not a client's garden,
photograph, completed project, or to-scale plan. Its cedar screen, terrace,
pergola and empty lawn leave room to try the library's elevation illustrations.
No external photograph or third-party artwork is embedded.

Regenerate it from the repository root with:

```sh
python3 scripts/create_example_backyard.py
```

The former overhead garden mixed two viewpoints. The current example and the
personal photo mode therefore use the same perspective editor, with separate
temporary layouts and undo histories. The catalog remains independent of either
background, so a future overhead tool can supply its own overhead assets.

The optional `walkthrough.mp4` records actual browser interactions with this
planner and a synthetic testing image. It is not generated footage of a garden
transformation. It has no audio, starts only on request, and has playback controls
and an equivalent text guide. Closing the dialog pauses playback.

# Homepage particles

The white JESSIE WANG effect in `dist/home.js` adapts the user-supplied **ParticleText**
source from [React Bits](https://reactbits.dev/). It is translated to plain
JavaScript for this static portfolio, with white resting/highlight particles,
gathering, hover repulsion, click bursts and reduced-motion support.

Copyright (c) 2026 David Haz. The full MIT + Commons Clause notice is retained in
[`REACT-BITS-LICENSE.txt`](../dist/assets/REACT-BITS-LICENSE.txt). This integration
is part of the portfolio website, not a standalone redistributed component pack.
