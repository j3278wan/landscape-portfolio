# About portrait lanyard

This is an imperative adaptation of the **user-supplied React Bits Lanyard**
component. The supplied card geometry, articulated strap, materials and
constraint-based 3D physics remain in `src/lanyard/lanyard.js`. The React hooks
were replaced with a mount/destroy lifecycle. There is no React dependency.

## Rebuild

From the repository root:

```sh
cd tools/lanyard
npm ci
npm run build
```

The lockfile pins THREE **0.180.0** and esbuild **0.25.10**. Installation needs
the npm registry once; the resulting website does not need a CDN or npm.
The build writes `dist/vendor/lanyard.js`, a self-contained classic IIFE, and
copies THREE's license to `dist/vendor/THREE-LICENSE.txt`.

The website already loads the bundle before `about-lanyard.js`. No build step is
needed to open a packaged preview. HTML image URLs are passed into the renderer,
so embedded previews can supply their existing `data:` URLs without special
asset loading or additional downloads.

## Integration contract

```js
const card = window.PortfolioLanyard.mount(stage, {
  frontImage: document.querySelector('#portrait-front').src,
  backImage: document.querySelector('#portrait-back').src,
  imageFit: 'contain',
  cardColor: '#eef0df',
  finish: 'matte',
  breeze: 0,
  intro: true,
  onReady: () => showInteractivePortrait(),
  onError: () => showOriginalPortrait()
});

card.flip();
card.reset();
card.pause();
card.resume();
card.destroy();
```

The same controller is available as `stage.lanyard`. `getState()` returns
`ready`, `dragging`, `flipped`, `side`, `paused`, `reducedMotion`, `position`,
`quaternion`, `turn`, and `destroyed`, without image URLs or personal data.
`cardBounds` reports the projected card body in viewport CSS pixels (including
its thickness); `surface` reports the viewport dimensions and stage origin.
The stage dispatches bubbling `lanyard:ready`, `lanyard:change`, and
`lanyard:error` events. Callbacks `onReady`, `onChange`, and `onError` receive the
same detail objects. Changes include a `reason`; errors include `code` and
`message`.

Keep the original `<img>` visible until `onReady`: it fires only after the
front texture has loaded and a frame has rendered successfully. A failed
initialization, failed front image, or lost WebGL context removes the canvas and
calls `onError`. The page wrapper owns its fallback classes and accessible
Flip/Reset buttons. Mounting again on the same stage destroys its earlier
instance first.

## Behavior and limits

- The original portrait PNG is never modified. `contain` keeps its full aspect
  ratio inside a safe area below the card's slot, with rounded corners on the
  photograph itself. High-quality canvas sampling is enabled. The front uses
  an unlit, non-tone-mapped material, avoiding grain and lighting changes to the
  photograph; the back, card edges, metal and strap keep their 3D materials.
- Ordinary pointer drags use the supplied swing physics; a short tap flips the
  card. Escape, pointer cancellation and lost capture release the drag safely.
- The canvas and its transparent hit target live in a fixed `.lanyard-portal`
  appended to `document.body`, not inside the stage. An off-axis camera extends
  the stage projection to the entire viewport, preserving the resting size and
  position while allowing the card to cross column boundaries. The stage still
  reserves page space. Only the projected card polygon receives pointer input
  or has `touch-action: none`; the rest of the portal passes links and scrolling
  through to the page.
- Drag targets follow a fixed-depth plane so moving across the page does not
  pull the card toward the lens. After a real drag, projected screen-edge
  constraints keep the card recoverable; a narrow-screen tilt is limited only
  when the complete card would exceed the viewport. The camera never follows
  a drag. Scroll updates the stage projection and clears edge constraints so
  the card stays anchored to the page instead of sticking to the screen. Short
  landscape screens are fitted on resize; normal portrait/desktop size remains
  unchanged.
- Reduced-motion mode removes automatic motion and inertia. Dragging follows
  the pointer directly; release returns to the hanging pose immediately. Flip
  and Reset also update immediately. Preference changes are handled live.
- With `intro: true`, the supplied drop-in starts after the front image has
  loaded, rather than playing invisibly during image decoding. It is skipped
  for reduced motion. `breeze: 0` allows the entrance swing to settle.
- Offscreen and hidden-document instances hide the portal and stop animation. Explicit pause/resume
  supports back/forward cache restoration. `destroy()` removes listeners,
  observers, meshes, textures, the portal and the GPU context.
- Device-pixel ratio defaults to 2 and never exceeds 2. This uses the full
  drawing resolution of a 2× screen; the source portrait's native resolution
  remains the limit on image detail. Images are loaded
  locally through the supplied URLs; there are no runtime module imports,
  analytics or external service calls.

## Attribution

The adaptation retains the React Bits attribution in the source and bundle.
Keep `dist/assets/REACT-BITS-LICENSE.txt` with distributed previews; it contains
the supplied project's React Bits MIT + Commons Clause terms. THREE's MIT
notice is copied directly from its pinned npm package into
`dist/vendor/THREE-LICENSE.txt`. The adapted component is included as part of
this portfolio, not distributed as a standalone component product.
