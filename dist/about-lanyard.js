/* The supplied Lanyard renderer is local; portrait URLs come from the HTML
   so the downloadable preview can embed the exact same original image. */
(() => {
  'use strict';
  const stage = document.getElementById('portrait-lanyard');
  const figure = stage?.closest('.about-lanyard');
  const front = document.getElementById('portrait-front');
  const back = document.getElementById('portrait-back');
  const caption = figure?.querySelector('.portrait-caption');
  if (!stage || !figure || !front || !window.PortfolioLanyard?.mount) return;

  let card;
  const fallback = () => {
    figure.classList.remove('is-ready', 'is-enhancing');
    caption.hidden = true;
  };
  figure.classList.add('is-enhancing');
  try {
    card = window.PortfolioLanyard.mount(stage, {
      frontImage: front.currentSrc || front.src,
      backImage: back?.currentSrc || back?.src,
      imageFit: 'contain',
      cardColor: '#eef0df',
      finish: 'matte',
      orientation: 'portrait',
      size: 0.78,
      strapLength: 0.12,
      strapColor: '#b9c9ab',
      strapWidth: 0.6,
      cornerRadius: 0.16,
      metal: 'silver',
      gravity: 1,
      damping: 0.62,
      elasticity: 0.35,
      breeze: 0,
      intro: false,
      interactive: true,
      onReady: () => {
        figure.classList.add('is-ready');
        caption.hidden = false;
      },
      onError: fallback
    });
    if (!card) { fallback(); return; }
  } catch (_) { fallback(); return; }

  document.getElementById('portrait-flip')?.addEventListener('click', () => card.flip());
  document.getElementById('portrait-reset')?.addEventListener('click', () => card.reset());
  // A returning bfcache page keeps its instance; a discarded page releases GPU resources.
  window.addEventListener('pagehide', event => event.persisted ? card.pause() : card.destroy());
  window.addEventListener('pageshow', event => { if (event.persisted) card.resume(); });
})();
