/* One photo editor, two independent canvases: an example and your own photo.
   Your photos and edits stay in this tab's memory. No upload, storage or analytics.
   Load plant-catalog.js before this classic deferred script. */
(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const ui = {
    sampleMode: byId('playground-mode-sample'), photoMode: byId('playground-mode-photo'),
    samplePanel: byId('sample-panel'), photoPanel: byId('photo-panel'),
    input: byId('photo-input'), choose: byId('choose-photo'), replace: byId('replace-photo'),
    removePhoto: byId('remove-photo'), empty: byId('photo-empty'), workspace: byId('photo-workspace'),
    stage: byId('photo-stage'), photo: byId('backyard-photo'), plants: byId('photo-plants'),
    search: byId('plant-search'), results: byId('plant-results'), noResults: byId('plant-empty'),
    resultCount: byId('plant-result-count'), status: byId('photo-status'), summary: byId('photo-summary'),
    selectedName: byId('selected-plant-name'), size: byId('plant-size'), sizeOutput: byId('plant-size-output'),
    removePlant: byId('remove-plant'), undo: byId('undo-photo'), reset: byId('reset-photo'),
    controls: byId('selection-controls'), placeCenter: byId('place-center'), cancel: byId('cancel-placement')
  };
  if (Object.values(ui).some((element) => !element)) return;
  const libraryStatus = byId('plant-library-status');
  const exampleSource = byId('example-backyard-source');

  const catalogue = Array.isArray(window.PlaygroundPlants) ? window.PlaygroundPlants : [];
  const species = new Map(catalogue.map((plant) => [plant.id, plant]));
  const aspectRatios = new Map();
  const plantNodes = new Map();
  const MAX_PLANTS = 48;
  const MAX_HISTORY = 60;
  const MAX_BYTES = 20 * 1024 * 1024;
  const DRAG_TYPE = 'application/x-jessie-plant';

  // A scene stores a bottom-centre anchor and width, as fractions of the image.
  // Each mode owns its scene/history. Neither stores viewport pixels, so resizing
  // the window or switching canvases never changes a plant's relative position.
  const makeSession = () => ({
    scene: { items: [], selectedId: null }, photo: null, armedId: null,
    history: [], status: ''
  });
  const sessions = { sample: makeSession(), photo: makeSession() };
  let scene = { items: [], selectedId: null };
  let photo = null; // { url, width, height, local }; only local URLs are revoked.
  let armedId = null;
  let history = [];
  let nextId = 1;
  let loading = false;
  let loadVersion = 0;
  let pendingUrl = null;
  let plantDrag = null;
  let canvasTap = null;
  let sizeEdit = null;
  let draggedSpecies = null;
  let initialized = false;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const copyScene = () => ({ items: scene.items.map((item) => ({ ...item })), selectedId: scene.selectedId });
  const selectedPlant = () => scene.items.find((item) => item.id === scene.selectedId);
  const sameScene = (before) => JSON.stringify(before.items) === JSON.stringify(scene.items);
  const announce = (message) => { ui.status.textContent = message; };
  const getMode = () => document.body.dataset.playgroundMode === 'photo' ? 'photo' : 'sample';

  function announceShared(message) {
    const target = libraryStatus || ui.status;
    if (target) target.textContent = message;
  }

  function getState() {
    return {
      mode: getMode(),
      armedId,
      count: scene.items.length,
      hasPhoto: !!photo,
      canPlace: !!photo && !loading && !!armedId && scene.items.length < MAX_PLANTS
    };
  }

  // The same controls always describe the active canvas. Each mode keeps its
  // own armed plant and history; changing modes never places a plant for you.
  function updateSharedControls() {
    const state = getState();
    ui.placeCenter.disabled = !state.canPlace;
    ui.cancel.disabled = !state.armedId;
    ui.results.querySelectorAll('[data-plant-id]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.plantId === state.armedId));
    });
  }

  function remember(before) {
    if (sameScene(before)) return;
    history.push(before);
    if (history.length > MAX_HISTORY) history.shift();
  }

  function photoPoint(clientX, clientY) {
    const box = ui.stage.getBoundingClientRect();
    return {
      x: box.width ? (clientX - box.left) / box.width : .5,
      y: box.height ? (clientY - box.top) / box.height : .65
    };
  }

  function sizeLimits(plantId) {
    const photoAspect = photo ? photo.width / photo.height : 1;
    const assetAspect = aspectRatios.get(plantId) || 1;
    // Assets have tightly cropped viewBoxes. Their natural ratio describes the
    // visible plant, rather than an invisible square around its artwork. Width
    // remains a fraction of the photo even when an illustration is very tall.
    return { min: .05, max: .5, heightPerWidth: photoAspect / assetAspect };
  }

  function fitToPhoto(item) {
    const limits = sizeLimits(item.plantId);
    const width = clamp(item.width, limits.min, limits.max);
    const height = width * limits.heightPerWidth;
    // An anchor may reach the left/right edge: half a plant can be clipped,
    // while the other half remains available to drag back. At the top keep a
    // small visible part, instead of forcing the entire plant into the image.
    const visibleHeight = Math.min(height * .25, .08);
    return {
      ...item, width,
      x: clamp(item.x, 0, 1),
      y: clamp(item.y, visibleHeight, 1)
    };
  }

  function readAssetRatio(plantId, image) {
    if (!image.naturalWidth || !image.naturalHeight) return;
    const ratio = image.naturalWidth / image.naturalHeight;
    if (aspectRatios.get(plantId) === ratio) return;
    aspectRatios.set(plantId, ratio);
    // A late image decode can update size guidance, but must not move or resize
    // a plant behind the user's back or create a phantom undo operation.
    if (selectedPlant()?.plantId === plantId) updateControls();
  }

  function replaceItem(next) {
    scene.items = scene.items.map((item) => item.id === next.id ? next : item);
  }

  function updateControls() {
    const selected = selectedPlant();
    const ready = !!photo && !loading;
    const ownPhoto = getMode() === 'photo';
    ui.photoPanel.classList.toggle('has-photo', !!photo);
    ui.empty.hidden = !ownPhoto || !!photo;
    ui.workspace.hidden = !photo;
    ui.replace.disabled = !ownPhoto || !photo;
    ui.removePhoto.disabled = !ownPhoto || !photo;
    document.querySelectorAll('[data-photo-only]').forEach((element) => { element.hidden = !ownPhoto; });
    if (byId('photo-title')) byId('photo-title').textContent = ownPhoto ? 'Your backyard' : 'Example backyard';
    if (byId('photo-kind')) byId('photo-kind').textContent = ownPhoto
      ? 'Your photo · visual mockup, not to scale' : 'Example backyard illustration · not to scale';
    ui.controls.disabled = !selected || !ready;
    ui.undo.disabled = !ready || !history.length;
    ui.reset.disabled = !ready || !scene.items.length;
    ui.stage.setAttribute('aria-busy', String(loading));
    ui.stage.classList.toggle('is-placing', !!armedId && ready);
    ui.selectedName.textContent = selected ? species.get(selected.plantId).commonName : 'No plant selected';
    if (selected) {
      const limits = sizeLimits(selected.plantId);
      ui.size.min = String(limits.min * 100);
      ui.size.max = String(limits.max * 100);
      ui.size.step = '0.1';
      ui.size.value = String(selected.width * 100);
      ui.sizeOutput.value = `${Math.round(selected.width * 100)}%`;
      ui.sizeOutput.textContent = `${Math.round(selected.width * 100)}%`;
    } else {
      ui.size.value = '18';
      ui.sizeOutput.value = '18%';
      ui.sizeOutput.textContent = '18%';
    }
    ui.summary.textContent = photo
      ? `${scene.items.length} ${scene.items.length === 1 ? 'plant' : 'plants'} · ${MAX_PLANTS} maximum`
      : ownPhoto ? 'Choose a backyard photo to begin.' : 'Opening the example backyard…';
    updateSharedControls();
  }

  function renderPlants() {
    const present = new Set(scene.items.map((item) => item.id));
    plantNodes.forEach((node, id) => {
      if (!present.has(id)) { node.remove(); plantNodes.delete(id); }
    });
    scene.items.forEach((item, index) => {
      let node = plantNodes.get(item.id);
      const plant = species.get(item.plantId);
      if (!node) {
        node = document.createElement('button');
        node.type = 'button';
        node.className = 'photo-plant';
        node.dataset.instanceId = item.id;
        node.dataset.plantId = item.plantId;
        node.draggable = false;
        node.style.position = 'absolute';
        node.style.transform = 'translate(-50%, -100%)';
        node.style.touchAction = 'none';
        node.style.pointerEvents = 'auto';
        node.setAttribute('aria-label', `${plant.commonName}. Select and use arrow keys to move; Shift moves farther.`);
        const image = document.createElement('img');
        image.src = plant.asset;
        image.alt = '';
        image.draggable = false;
        image.style.width = '100%';
        image.style.height = 'auto';
        image.style.pointerEvents = 'none';
        image.addEventListener('load', () => readAssetRatio(plant.id, image));
        node.append(image);
        attachPlantEvents(node, item.id);
        ui.plants.append(node);
        plantNodes.set(item.id, node);
      }
      node.dataset.x = String(item.x);
      node.dataset.y = String(item.y);
      node.dataset.width = String(item.width);
      node.style.left = `${item.x * 100}%`;
      node.style.top = `${item.y * 100}%`;
      node.style.width = `${item.width * 100}%`;
      node.style.zIndex = String(index + 1);
      node.classList.toggle('is-selected', item.id === scene.selectedId);
      node.setAttribute('aria-pressed', String(item.id === scene.selectedId));
    });
    updateControls();
  }

  function choosePhotoSpecies(id) {
    finishSizeEdit();
    armedId = id;
    scene.selectedId = null;
    renderPlants();
  }

  function showActiveCanvas() {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    const canvas = photo ? ui.stage : ui.empty;
    canvas?.scrollIntoView({
      block: 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }

  function selectPlant(id, { scroll = true } = {}) {
    if (!species.has(id)) {
      announceShared('That plant is not in this library. Please choose one of the listed plants.');
      return false;
    }
    const name = species.get(id).commonName;
    choosePhotoSpecies(id);
    announceShared(photo ? `${name} selected. Click the canvas or use Place in centre.` : `${name} selected. Choose a backyard photo to place it.`);
    // On a small screen the shared library may be below the canvas. Bring the
    // armed destination back into view, but leave the actual placement to a tap.
    if (scroll) showActiveCanvas();
    return true;
  }

  function renderCatalogue() {
    const query = ui.search.value.trim().toLocaleLowerCase();
    const matches = catalogue.filter((plant) => {
      // Aliases cover the familiar names supplied with a plant, while labels
      // continue to show its normalized common and botanical names.
      const aliases = Array.isArray(plant.aliases) ? plant.aliases : [];
      const names = [plant.commonName, plant.botanicalName, ...aliases]
        .filter((name) => typeof name === 'string').join(' ').toLocaleLowerCase();
      return names.includes(query);
    });
    ui.results.replaceChildren();
    matches.forEach((plant) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'plant-result';
      button.dataset.plantId = plant.id;
      button.draggable = true;
      button.setAttribute('aria-pressed', String(plant.id === getState().armedId));
      button.setAttribute('aria-label', `Choose ${plant.commonName}, ${plant.botanicalName}`);
      const image = document.createElement('img');
      image.alt = '';
      image.src = plant.asset;
      image.draggable = false;
      image.addEventListener('load', () => readAssetRatio(plant.id, image));
      const common = document.createElement('strong');
      common.textContent = plant.commonName;
      const botanical = document.createElement('em');
      botanical.textContent = plant.botanicalName;
      button.append(image, common, botanical);
      button.addEventListener('click', () => selectPlant(plant.id));
      button.addEventListener('dragstart', (event) => {
        if (!photo || loading) {
          event.preventDefault();
          announceShared(getMode() === 'sample' ? 'Please wait for the example backyard to open.' : 'Choose a backyard photo before dragging a plant.');
          return;
        }
        // Native dragging must not scroll the drop destination mid-gesture.
        if (!selectPlant(plant.id, { scroll: false })) { event.preventDefault(); return; }
        draggedSpecies = plant.id;
        event.dataTransfer.setData(DRAG_TYPE, plant.id);
        event.dataTransfer.setData('text/plain', plant.id);
        event.dataTransfer.effectAllowed = 'copy';
      });
      button.addEventListener('dragend', () => {
        draggedSpecies = null;
        ui.stage.classList.remove('is-drag-over');
        updateSharedControls();
      });
      ui.results.append(button);
    });
    ui.noResults.hidden = matches.length > 0;
    ui.noResults.textContent = 'No plants match that name. Try a common name, botanical name, or a shorter word.';
    ui.resultCount.textContent = `${matches.length} ${matches.length === 1 ? 'plant' : 'plants'} found`;
  }

  function addPlant(plantId, point) {
    if (!photo || loading || !species.has(plantId)) return;
    finishSizeEdit();
    if (scene.items.length >= MAX_PLANTS) {
      announce(`This canvas already has ${MAX_PLANTS} plants. Remove one before adding another.`);
      return;
    }
    const before = copyScene();
    const plant = species.get(plantId);
    const item = fitToPhoto({ id: `plant-${nextId++}`, plantId, x: point.x, y: point.y, width: plant.defaultWidth || .18 });
    scene.items.push(item);
    scene.selectedId = item.id;
    remember(before);
    renderPlants();
    announce(`${plant.commonName} added. Drag it to move, or adjust its size below.`);
  }

  function removeSelected() {
    finishSizeEdit();
    const selected = selectedPlant();
    if (!selected || loading) return;
    const before = copyScene();
    scene.items = scene.items.filter((item) => item.id !== selected.id);
    scene.selectedId = null;
    remember(before);
    renderPlants();
    ui.stage.focus({ preventScroll: true });
    announce(`${species.get(selected.plantId).commonName} removed. Use Undo to bring it back.`);
  }

  function finishSizeEdit(cancel = false) {
    if (!sizeEdit) return;
    const before = sizeEdit;
    sizeEdit = null;
    if (cancel) scene = before;
    else remember(before);
    renderPlants();
  }

  function finishPlantDrag(cancel = false) {
    if (!plantDrag) return;
    const drag = plantDrag;
    plantDrag = null;
    if (cancel) scene = drag.before;
    else remember(drag.before);
    if (drag.node.hasPointerCapture(drag.pointerId)) drag.node.releasePointerCapture(drag.pointerId);
    renderPlants();
    if (cancel) announce('Move cancelled. The plant is back in its previous position.');
    else if (!sameScene(drag.before)) announce('Plant moved. Use Undo to return to its previous position.');
  }

  function attachPlantEvents(node, id) {
    node.addEventListener('pointerdown', (event) => {
      if (loading || event.button !== 0 || event.isPrimary === false) return;
      event.preventDefault();
      event.stopPropagation();
      finishSizeEdit();
      canvasTap = null;
      scene.selectedId = id;
      const item = selectedPlant();
      if (!item) return;
      const point = photoPoint(event.clientX, event.clientY);
      plantDrag = { pointerId: event.pointerId, node, before: copyScene(), offsetX: point.x - item.x, offsetY: point.y - item.y };
      try { node.setPointerCapture(event.pointerId); } catch (_) {
        // A pointer can be cancelled by the browser before capture is available.
        plantDrag = null;
      }
      node.focus({ preventScroll: true });
      renderPlants();
    });
    node.addEventListener('pointermove', (event) => {
      if (!plantDrag || plantDrag.pointerId !== event.pointerId) return;
      event.preventDefault();
      const item = selectedPlant();
      const point = photoPoint(event.clientX, event.clientY);
      replaceItem(fitToPhoto({ ...item, x: point.x - plantDrag.offsetX, y: point.y - plantDrag.offsetY }));
      renderPlants();
    });
    node.addEventListener('pointerup', (event) => {
      event.stopPropagation();
      if (plantDrag?.pointerId === event.pointerId) finishPlantDrag();
    });
    node.addEventListener('pointercancel', () => finishPlantDrag(true));
    node.addEventListener('lostpointercapture', () => { if (plantDrag?.node === node) finishPlantDrag(true); });
    node.addEventListener('click', (event) => {
      event.stopPropagation();
      if (loading) return;
      scene.selectedId = id;
      renderPlants();
    });
    node.addEventListener('keydown', (event) => {
      if (loading) return;
      scene.selectedId = id;
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault(); removeSelected(); return;
      }
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!directions[event.key]) return;
      event.preventDefault();
      finishSizeEdit();
      const before = copyScene();
      const item = selectedPlant();
      const step = event.shiftKey ? .05 : .01;
      const [dx, dy] = directions[event.key];
      replaceItem(fitToPhoto({ ...item, x: item.x + dx * step, y: item.y + dy * step }));
      remember(before);
      renderPlants();
    });
  }

  function undo() {
    finishPlantDrag(true);
    finishSizeEdit();
    if (!history.length || loading) return;
    scene = history.pop();
    renderPlants();
    announce('Last change undone. The background has not changed.');
  }

  // A touch swipe on empty photo space remains a normal page scroll. A short,
  // stationary pointer tap is the only empty-canvas gesture that places a plant.
  ui.stage.addEventListener('pointerdown', (event) => {
    if (!photo || loading || event.button !== 0 || event.isPrimary === false || event.target.closest('.photo-plant')) return;
    canvasTap = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, started: performance.now(), scrollY: window.scrollY };
  });
  ui.stage.addEventListener('pointermove', (event) => {
    if (canvasTap?.id === event.pointerId && Math.hypot(event.clientX - canvasTap.x, event.clientY - canvasTap.y) > 8) canvasTap.moved = true;
  });
  ui.stage.addEventListener('pointerup', (event) => {
    const tap = canvasTap;
    canvasTap = null;
    if (!tap || tap.id !== event.pointerId || tap.moved || performance.now() - tap.started > 800 || Math.abs(window.scrollY - tap.scrollY) > 2) return;
    if (armedId) addPlant(armedId, photoPoint(event.clientX, event.clientY));
    else { scene.selectedId = null; renderPlants(); }
  });
  ui.stage.addEventListener('pointercancel', () => { canvasTap = null; });
  ui.stage.addEventListener('pointerleave', () => { canvasTap = null; });
  ui.stage.addEventListener('keydown', (event) => {
    if (event.target !== ui.stage || !armedId || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault(); addPlant(armedId, { x: .5, y: .65 });
  });
  ui.stage.addEventListener('dragover', (event) => {
    if (!photo || loading || (!draggedSpecies && !event.dataTransfer.types.includes(DRAG_TYPE))) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    ui.stage.classList.add('is-drag-over');
  });
  ui.stage.addEventListener('dragleave', (event) => {
    if (!ui.stage.contains(event.relatedTarget)) ui.stage.classList.remove('is-drag-over');
  });
  ui.stage.addEventListener('drop', (event) => {
    ui.stage.classList.remove('is-drag-over');
    const id = event.dataTransfer.getData(DRAG_TYPE) || draggedSpecies;
    if (!id || !species.has(id)) return;
    event.preventDefault();
    armedId = id;
    addPlant(id, photoPoint(event.clientX, event.clientY));
    draggedSpecies = null;
  });

  ui.search.addEventListener('input', renderCatalogue);
  ui.placeCenter.addEventListener('click', () => {
    if (armedId) addPlant(armedId, { x: .5, y: .65 });
    updateSharedControls();
  });
  ui.cancel.addEventListener('click', () => {
    armedId = null;
    updateControls();
    announceShared('Placement finished. Select a placed plant to move or resize it.');
  });
  ui.size.addEventListener('input', () => {
    const item = selectedPlant();
    if (!item || loading) return;
    if (!sizeEdit) sizeEdit = copyScene();
    replaceItem(fitToPhoto({ ...item, width: Number(ui.size.value) / 100 }));
    renderPlants();
  });
  ui.size.addEventListener('change', () => { finishSizeEdit(); announce('Plant size updated. Use Undo to restore its previous size.'); });
  ui.size.addEventListener('blur', () => finishSizeEdit());
  ui.size.addEventListener('pointercancel', () => {
    finishSizeEdit(true);
    announce('Resize cancelled. The previous size is restored.');
  });
  ui.removePlant.addEventListener('click', removeSelected);
  ui.undo.addEventListener('click', undo);
  ui.reset.addEventListener('click', () => {
    if (!photo || loading) return;
    finishPlantDrag(true);
    finishSizeEdit();
    const before = copyScene();
    scene = { items: [], selectedId: null };
    remember(before);
    renderPlants();
    announce('Plant layout cleared. The background is kept. Use Undo to restore the plants.');
  });

  async function fileFormat(file) {
    if (!file || !file.size) throw new Error('Choose a JPG, PNG, or WebP image that is not empty.');
    if (file.size > MAX_BYTES) throw new Error('This image is too large. Choose a file smaller than 20 MB.');
    if (file.type && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please choose a JPG, PNG, or WebP image.');
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const png = [137,80,78,71,13,10,26,10].every((byte, index) => bytes[index] === byte);
    const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const webp = String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP';
    if (!png && !jpeg && !webp) throw new Error('We could not read that image. Please choose a valid JPG, PNG, or WebP file.');
  }

  function releasePendingUrl() {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl);
    pendingUrl = null;
  }

  function showPhoto() {
    if (photo) {
      ui.photo.src = photo.url;
      ui.photo.width = photo.width;
      ui.photo.height = photo.height;
      ui.photo.alt = getMode() === 'sample' ? 'Example backyard illustration for trying plants' : 'Your selected backyard photo';
      ui.stage.style.setProperty('--photo-ratio', String(photo.width / photo.height));
    } else {
      ui.photo.removeAttribute('src');
      ui.photo.removeAttribute('width');
      ui.photo.removeAttribute('height');
      ui.stage.style.removeProperty('--photo-ratio');
    }
  }

  async function loadExample() {
    const url = exampleSource?.currentSrc || exampleSource?.src;
    if (!url) {
      announce('The example backyard is unavailable. You can still choose your own photo.');
      return;
    }
    const version = ++loadVersion;
    loading = true;
    updateControls();
    announce('Opening the example backyard…');
    try {
      const candidate = new Image();
      candidate.src = url;
      await candidate.decode();
      if (version !== loadVersion) return;
      if (!candidate.naturalWidth || !candidate.naturalHeight) throw new Error('The example could not be opened.');
      photo = { url, width: candidate.naturalWidth, height: candidate.naturalHeight, local: false };
      showPhoto();
      announce('Example ready. Choose a plant, then click a spot or use Place in centre.');
    } catch (_) {
      if (version === loadVersion) announce('The example could not be opened. Select Example backyard to retry, or use your own photo.');
    } finally {
      if (version === loadVersion) {
        loading = false;
        renderPlants();
      }
    }
  }

  async function loadPhoto(file) {
    if (getMode() !== 'photo') return;
    const version = ++loadVersion;
    finishPlantDrag(true);
    finishSizeEdit();
    releasePendingUrl();
    loading = true;
    updateControls();
    announce('Opening your photo locally…');
    let candidateUrl = null;
    try {
      await fileFormat(file);
      if (version !== loadVersion) return;
      candidateUrl = URL.createObjectURL(file);
      pendingUrl = candidateUrl;
      const candidate = new Image();
      candidate.src = candidateUrl;
      await candidate.decode();
      if (version !== loadVersion) return;
      if (!candidate.naturalWidth || !candidate.naturalHeight) throw new Error('We could not read this photo. Please try another image.');
      if (candidate.naturalWidth > 12000 || candidate.naturalHeight > 12000 || candidate.naturalWidth * candidate.naturalHeight > 60000000) {
        throw new Error('This photo is too large to edit here. Use a photo no larger than 12,000 px on either side and 60 megapixels.');
      }
      const oldPhoto = photo;
      photo = { url: candidateUrl, width: candidate.naturalWidth, height: candidate.naturalHeight, local: true };
      // CSS can fit the stage into a shorter workspace without cropping either
      // the photo or its overlay: width = available height × this natural ratio.
      showPhoto();
      pendingUrl = null;
      candidateUrl = null; // Ownership has moved to photo; keep its URL alive.
      if (oldPhoto?.local) URL.revokeObjectURL(oldPhoto.url);
      scene = { items: [], selectedId: null };
      history.length = 0;
      announce(armedId ? `Photo ready. Tap the photo to place ${species.get(armedId).commonName}.` : 'Photo ready. Choose a plant, then tap your photo or drag it into place.');
    } catch (error) {
      if (version === loadVersion) {
        const message = error instanceof Error && error.message && error.name !== 'EncodingError'
          ? error.message : 'We could not read this photo. Please choose another JPG, PNG, or WebP image.';
        announce(`${message}${photo ? ' Your current photo and plants are unchanged.' : ''}`);
      }
    } finally {
      if (candidateUrl) URL.revokeObjectURL(candidateUrl);
      if (version === loadVersion) {
        pendingUrl = null;
        loading = false;
        renderPlants();
      }
    }
  }

  const openPicker = () => {
    if (getMode() !== 'photo') return;
    ui.input.value = '';
    ui.input.click();
  };
  ui.choose.addEventListener('click', openPicker);
  ui.replace.addEventListener('click', openPicker);
  ui.input.addEventListener('change', () => {
    const file = ui.input.files?.[0];
    if (file) loadPhoto(file);
    else announce('Photo selection cancelled. Your current work is unchanged.');
  });
  ui.input.addEventListener('cancel', () => announce('Photo selection cancelled. Your current work is unchanged.'));
  ui.removePhoto.addEventListener('click', () => {
    if (getMode() !== 'photo') return;
    ++loadVersion;
    finishPlantDrag(true);
    sizeEdit = null;
    releasePendingUrl();
    if (photo?.local) URL.revokeObjectURL(photo.url);
    photo = null;
    loading = false;
    scene = { items: [], selectedId: null };
    history.length = 0;
    showPhoto();
    ui.input.value = '';
    renderPlants();
    ui.choose.focus({ preventScroll: true });
    announce('Photo and plants removed from this tab. Choose another photo to start again.');
  });

  function setMode(mode) {
    if (mode !== 'sample' && mode !== 'photo') return false;
    const previousMode = getMode();
    if (initialized && mode === previousMode) {
      if (mode === 'sample' && !photo && !loading) loadExample();
      return true;
    }
    finishPlantDrag(true);
    finishSizeEdit();
    canvasTap = null;
    draggedSpecies = null;
    ui.stage.classList.remove('is-drag-over');
    // Switching during a decode cancels that pending replacement. A late async
    // callback is ignored, so it can never overwrite the other mode's canvas.
    if (loading) {
      ++loadVersion;
      releasePendingUrl();
      loading = false;
      announce('Opening cancelled. Your existing canvas is unchanged.');
    }
    if (initialized) sessions[previousMode] = { scene, photo, armedId, history, status: ui.status.textContent };
    ({ scene, photo, armedId, history } = sessions[mode]);
    document.body.dataset.playgroundMode = mode;
    ui.sampleMode.setAttribute('aria-pressed', String(mode === 'sample'));
    ui.photoMode.setAttribute('aria-pressed', String(mode === 'photo'));
    // Both modes intentionally use the exact same photo stage and controls.
    ui.samplePanel.hidden = true;
    ui.photoPanel.hidden = false;
    showPhoto();
    renderPlants();
    announce(sessions[mode].status || (mode === 'photo' ? 'Choose a photo to start your mockup.' : 'Opening the example backyard…'));
    initialized = true;
    if (mode === 'sample' && !photo) loadExample();
    if (mode !== previousMode) {
      if (libraryStatus) libraryStatus.textContent = mode === 'sample'
        ? 'Example backyard selected. Choose a plant to place.'
        : photo ? 'Your photo is ready. Choose a plant to place.' : 'Photo canvas selected. Choose a photo to begin.';
      window.dispatchEvent(new CustomEvent('playground:modechange', { detail: { mode, previousMode } }));
    }
    return true;
  }
  ui.sampleMode.addEventListener('click', () => setMode('sample'));
  ui.photoMode.addEventListener('click', () => setMode('photo'));
  document.addEventListener('keydown', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('dialog[open]')) return;
    if (event.key === 'Escape') {
      if (plantDrag) finishPlantDrag(true);
      else if (sizeEdit) finishSizeEdit(true);
      else {
        armedId = null;
        scene.selectedId = null;
        renderPlants();
        announce('Placement and selection cleared. Your plants are unchanged.');
      }
    }
    const editingText = target && (target.isContentEditable || target.closest('textarea') ||
      target.matches('input:not([type="range"]):not([type="button"]):not([type="checkbox"]):not([type="radio"])'));
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' &&
        target && (ui.photoPanel.contains(target) || ui.results.closest('.plant-library')?.contains(target)) && !editingText) {
      event.preventDefault(); undo();
    }
  });
  window.addEventListener('pagehide', (event) => {
    // Keep in-memory work if the browser stores this page in its back/forward cache.
    if (event.persisted) return;
    releasePendingUrl();
    const localUrls = new Set([photo, ...Object.values(sessions).map((session) => session.photo)]
      .filter((image) => image?.local).map((image) => image.url));
    localUrls.forEach((url) => URL.revokeObjectURL(url));
  });

  // Recommendations may call selectPlant after an explicit user action. The
  // facade never inserts plants automatically and exposes no photo/file data.
  window.PlaygroundEditor = Object.freeze({ selectPlant, getMode, setMode, getState });

  ui.plants.style.pointerEvents = 'none';
  renderCatalogue();
  renderPlants();
  setMode(document.body.dataset.playgroundMode === 'photo' ? 'photo' : 'sample');
})();
