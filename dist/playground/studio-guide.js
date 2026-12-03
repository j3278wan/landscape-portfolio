/* A short, optional video guide and the shared return-to-portfolio transition.
   Planting and photo state belong to photo-editor.js; this file never edits them. */
(() => {
  'use strict';

  const openButton = document.getElementById('guide-open');
  const dialog = document.getElementById('guide-dialog');
  const closeButton = document.getElementById('guide-close');
  const video = document.getElementById('guide-video');
  const videoError = document.getElementById('guide-video-error');
  let previousFocus = null;

  if (openButton && dialog && closeButton && video) {
    openButton.addEventListener('click', () => {
      if (dialog.open) return;
      previousFocus = document.activeElement;
      dialog.showModal();
      document.body.classList.add('guide-is-open');
      // Playback begins only after the visitor asks to watch the guide.
      // If the browser needs another gesture, its native Play control is ready.
      video.play().catch(() => {});
    });
    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    // Native dialog Escape also reaches this handler. Closing never leaves
    // a hidden video playing behind the planting canvas.
    dialog.addEventListener('close', () => {
      video.pause();
      if (video.readyState > 0) video.currentTime = 0;
      document.body.classList.remove('guide-is-open');
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    });
    const showFallback = () => { if (videoError) videoError.hidden = false; };
    video.addEventListener('error', showFallback);
    video.querySelector('source')?.addEventListener('error', showFallback);
    video.addEventListener('loadeddata', () => { if (videoError) videoError.hidden = true; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && dialog.open) video.pause();
    });
  }

  // Keep normal links, modifier-clicks and reduced-motion preferences intact.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-portfolio-return]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
      event.preventDefault();
      document.body.classList.add('is-entering');
      const destination = event.currentTarget.href;
      window.setTimeout(() => window.location.assign(destination), 430);
    });
  });
  window.addEventListener('pageshow', () => document.body.classList.remove('is-entering'));
})();
