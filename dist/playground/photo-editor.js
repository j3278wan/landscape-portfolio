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
  const surpriseButton = byId('surprise-me');

  const catalogue = Array.isArray(window.PlaygroundPlants) ? window.PlaygroundPlants : [];
  const species = new Map(catalogue.map((plant) => [plant.id, plant]));
  // Beds are manual composition layers, not plants or AI recommendations.
  const beds = new Map([
    ['bed-left', { id: 'bed-left', commonName: 'Left curved bed', asset: 'assets/playground/bed-left.svg', defaultWidth: .23 }],
    ['bed-right', { id: 'bed-right', commonName: 'Right curved bed', asset: 'assets/playground/bed-right.svg', defaultWidth: .44 }]
  ]);
  const definition = (id) => species.get(id) || beds.get(id);
  const assetId = (item) => item?.assetId || item?.plantId;
  const kindOf = (item) => item.kind === 'bed' ? 'bed' : 'plant';
  const aspectRatios = new Map();
  const elementNodes = new Map();
  const MAX_PLANTS = 48;
  const MAX_BEDS = 6;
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
  let itemDrag = null;
  let canvasTap = null;
  let sizeEdit = null;
  let draggedAssetId = null;
  let initialized = false;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const copyScene = () => ({ items: scene.items.map((item) => ({ ...item })), selectedId: scene.selectedId });
  const selectedItem = () => scene.items.find((item) => item.id === scene.selectedId);
  const sameScene = (before) => JSON.stringify(before.items) === JSON.stringify(scene.items);
  const announce = (message) => { ui.status.textContent = message; };
  const getMode = () => document.body.dataset.playgroundMode === 'photo' ? 'photo' : 'sample';
  const countKind = (kind) => scene.items.filter((item) => kindOf(item) === kind).length;

  function announceShared(message) {
    const target = libraryStatus || ui.status;
    if (target) target.textContent = message;
  }

  function getState() {
    return {
      mode: getMode(),
      armedId,
      armedKind: armedId ? (beds.has(armedId) ? 'bed' : 'plant') : null,
      count: countKind('plant'),
      bedCount: countKind('bed'),
      hasPhoto: !!photo,
      canPlace: !!photo && !loading && !!armedId && (beds.has(armedId)
        ? countKind('bed') < MAX_BEDS : countKind('plant') < MAX_PLANTS)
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
    document.querySelectorAll('#bed-tools [data-bed-id]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.bedId === state.armedId));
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
    return { min: .05, max: beds.has(plantId) ? 1 : .5, heightPerWidth: photoAspect / assetAspect };
  }

  function fitToPhoto(item) {
    const limits = sizeLimits(assetId(item));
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
    if (assetId(selectedItem()) === plantId) updateControls();
  }

  function replaceItem(next) {
    scene.items = scene.items.map((item) => item.id === next.id ? next : item);
  }

  function updateControls() {
    const selected = selectedItem();
    const ready = !!photo && !loading;
    const ownPhoto = getMode() === 'photo';
    ui.photoPanel.classList.toggle('has-photo', !!photo);
    ui.empty.hidden = !ownPhoto || !!photo;
    ui.workspace.hidden = !photo;
    ui.replace.disabled = !ownPhoto || !photo;
    ui.removePhoto.disabled = !ownPhoto || !photo;
    document.querySelectorAll('[data-photo-only]').forEach((element) => { element.hidden = !ownPhoto; });
    document.querySelectorAll('[data-sample-only]').forEach((element) => { element.hidden = ownPhoto; });
    if (surpriseButton) surpriseButton.disabled = ownPhoto || !ready;
    if (byId('photo-title')) byId('photo-title').textContent = ownPhoto ? 'Your backyard' : 'Example backyard';
    if (byId('photo-kind')) byId('photo-kind').textContent = ownPhoto
      ? 'Your photo · visual mockup, not to scale' : 'Generated example backyard · not to scale';
    ui.controls.disabled = !selected || !ready;
    ui.undo.disabled = !ready || !history.length;
    ui.reset.disabled = !ready || !scene.items.length;
    ui.stage.setAttribute('aria-busy', String(loading));
    ui.stage.classList.toggle('is-placing', !!armedId && ready);
    ui.selectedName.textContent = selected ? definition(assetId(selected)).commonName : 'No item selected';
    ui.removePlant.textContent = selected && kindOf(selected) === 'bed' ? 'Remove bed' : 'Remove plant';
    ui.size.setAttribute('aria-label', selected && kindOf(selected) === 'bed' ? 'Selected bed size' : 'Selected plant size');
    if (selected) {
      const limits = sizeLimits(assetId(selected));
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
    const plantCount = countKind('plant');
    const bedCount = countKind('bed');
    ui.summary.textContent = photo
      ? `${plantCount} ${plantCount === 1 ? 'plant' : 'plants'}${bedCount ? ` · ${bedCount} ${bedCount === 1 ? 'bed' : 'beds'}` : ''} · ${MAX_PLANTS} plants / ${MAX_BEDS} beds maximum`
      : ownPhoto ? 'Choose a backyard photo to begin.' : 'Opening the example backyard…';
    updateSharedControls();
  }

  function renderScene() {
    const present = new Set(scene.items.map((item) => item.id));
    elementNodes.forEach((node, id) => {
      if (!present.has(id)) { node.remove(); elementNodes.delete(id); }
    });
    // Soil remains underneath every plant, even when a bed was added later.
    const ordered = [...scene.items].sort((a, b) => Number(kindOf(a) !== 'bed') - Number(kindOf(b) !== 'bed'));
    ordered.forEach((item, index) => {
      let node = elementNodes.get(item.id);
      const plant = definition(assetId(item));
      const isBed = kindOf(item) === 'bed';
      if (!node) {
        node = document.createElement('button');
        node.type = 'button';
        node.className = `photo-element ${isBed ? 'photo-bed' : 'photo-plant'}`;
        node.dataset.instanceId = item.id;
        node.dataset.kind = isBed ? 'bed' : 'plant';
        if (isBed) node.dataset.bedId = assetId(item);
        else node.dataset.plantId = assetId(item);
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
        attachItemEvents(node, item.id);
        ui.plants.append(node);
        elementNodes.set(item.id, node);
      }
      node.dataset.x = String(item.x);
      node.dataset.y = String(item.y);
      node.dataset.width = String(item.width);
      node.style.left = `${item.x * 100}%`;
      node.style.top = `${item.y * 100}%`;
      node.style.width = `${item.width * 100}%`;
      node.style.zIndex = String(isBed ? index + 1 : MAX_BEDS + index + 1);
      // A soil layer must not intercept the next planting tap. Finish placing
      // to select or drag a bed; resizing a selected bed remains available.
      node.style.pointerEvents = isBed && armedId ? 'none' : 'auto';
      node.classList.toggle('is-selected', item.id === scene.selectedId);
      node.setAttribute('aria-pressed', String(item.id === scene.selectedId));
    });
    updateControls();
  }

  function armElement(id) {
    finishSizeEdit();
    armedId = id;
    scene.selectedId = null;
    renderScene();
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
    armElement(id);
    announceShared(photo ? `${name} selected. Click the canvas or use Place in centre.` : `${name} selected. Choose a backyard photo to place it.`);
    // On a small screen the shared library may be below the canvas. Bring the
    // armed destination back into view, but leave the actual placement to a tap.
    if (scroll) showActiveCanvas();
    return true;
  }

  function selectBed(id, { scroll = true } = {}) {
    if (!beds.has(id)) return false;
    armElement(id);
    announceShared(`${beds.get(id).commonName} selected. Click a spot or use Place in centre. Finish placing to move the bed.`);
    if (scroll) showActiveCanvas();
    return true;
  }

  function validatedExampleItems() {
    const design = window.PlaygroundExampleDesign;
    if (!design || !Array.isArray(design.items) || !design.items.length ||
        design.items.length > MAX_PLANTS + MAX_BEDS) return null;
    const counts = { plant: 0, bed: 0 };
    const items = [];
    for (const entry of design.items) {
      if (!entry || !['plant', 'bed'].includes(entry.kind)) return null;
      const isBed = entry.kind === 'bed';
      // Check the complete preset before touching a scene, including the exact
      // catalog namespace. A bed may never masquerade as a plant (or vice versa).
      if (!(isBed ? beds : species).has(entry.id)) return null;
      if (![entry.x, entry.y, entry.width].every(Number.isFinite)) return null;
      if (entry.x < 0 || entry.x > 1 || entry.y <= 0 || entry.y > 1 ||
          entry.width < .05 || entry.width > (isBed ? 1 : .5)) return null;
      counts[entry.kind]++;
      items.push({ kind: entry.kind, assetId: entry.id, x: entry.x, y: entry.y, width: entry.width });
    }
    if (counts.plant > MAX_PLANTS || counts.bed > MAX_BEDS ||
        counts.plant !== design.plantCount || counts.bed !== design.bedCount) return null;
    // Preserve recorded order within each layer: this is also the overlap order.
    return items.sort((a, b) => Number(a.kind !== 'bed') - Number(b.kind !== 'bed'));
  }

  function layoutValues(items) {
    // Instance IDs and the selected outline do not change a composition. Ignore
    // those fields so another click on the same design creates no undo entry.
    return [...items].sort((a, b) => Number(kindOf(a) !== 'bed') - Number(kindOf(b) !== 'bed'))
      .map((item) => ({ kind: kindOf(item), assetId: assetId(item), x: item.x, y: item.y, width: item.width }));
  }

  function applyExampleDesign() {
    if (getMode() !== 'sample' || !photo || loading) return false;
    const exampleItems = validatedExampleItems();
    if (!exampleItems) {
      announce('The example design could not be loaded. Your current layout is unchanged.');
      return false;
    }
    finishItemDrag();
    finishSizeEdit();
    canvasTap = null;
    draggedAssetId = null;
    ui.stage.classList.remove('is-drag-over');
    const unchanged = JSON.stringify(layoutValues(scene.items)) === JSON.stringify(layoutValues(exampleItems));
    const before = copyScene();
    armedId = null;
    if (unchanged) {
      scene.selectedId = null;
      renderScene();
      announce('Example design already shown. Use Undo to return to your previous layout.');
      return true;
    }
    scene = {
      items: exampleItems.map((item) => ({ ...item, id: `${item.kind}-${nextId++}` })),
      selectedId: null
    };
    // The complete replacement is a single change. Undo restores all previous
    // plants, beds, positions and sizes together; the personal-photo session is
    // never read or modified by this example-only action.
    remember(before);
    renderScene();
    announce(`Example design added. ${countKind('plant')} plants and ${countKind('bed')} beds. Use Undo to restore your previous layout.`);
    return true;
  }

  function attachLibraryDrag(button, id, choose) {
    button.draggable = true;
    button.addEventListener('dragstart', (event) => {
      if (!photo || loading) {
        event.preventDefault();
        announceShared(getMode() === 'sample' ? 'Please wait for the example backyard to open.' : 'Choose a backyard photo before dragging an item.');
        return;
      }
      if (!choose(id, { scroll: false })) { event.preventDefault(); return; }
      draggedAssetId = id;
      event.dataTransfer.setData(DRAG_TYPE, id);
      event.dataTransfer.setData('text/plain', id);
      event.dataTransfer.effectAllowed = 'copy';
    });
    button.addEventListener('dragend', () => {
      draggedAssetId = null;
      ui.stage.classList.remove('is-drag-over');
      updateSharedControls();
    });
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
      attachLibraryDrag(button, plant.id, selectPlant);
      ui.results.append(button);
    });
    ui.noResults.hidden = matches.length > 0;
    ui.noResults.textContent = 'No plants match that name. Try a common name, botanical name, or a shorter word.';
    ui.resultCount.textContent = `${matches.length} ${matches.length === 1 ? 'plant' : 'plants'} found`;
  }

  function addItem(id, point) {
    if (!photo || loading || !definition(id)) return;
    finishSizeEdit();
    const kind = beds.has(id) ? 'bed' : 'plant';
    const maximum = kind === 'bed' ? MAX_BEDS : MAX_PLANTS;
    if (countKind(kind) >= maximum) {
      announce(`This canvas already has ${maximum} ${kind}s. Remove one before adding another.`);
      return;
    }
    const before = copyScene();
    const plant = definition(id);
    const item = fitToPhoto({ id: `${kind}-${nextId++}`, assetId: id, kind, x: point.x, y: point.y, width: plant.defaultWidth || .18 });
    scene.items.push(item);
    scene.selectedId = item.id;
    remember(before);
    renderScene();
    announce(kind === 'bed' ? `${plant.commonName} added. Adjust its size below, or finish placing to select and move the bed.` : `${plant.commonName} added. Drag it to move, or adjust its size below.`);
  }

  function removeSelected() {
    finishSizeEdit();
    const selected = selectedItem();
    if (!selected || loading) return;
    const before = copyScene();
    scene.items = scene.items.filter((item) => item.id !== selected.id);
    scene.selectedId = null;
    remember(before);
    renderScene();
    ui.stage.focus({ preventScroll: true });
    announce(`${definition(assetId(selected)).commonName} removed. Use Undo to bring it back.`);
  }

  function finishSizeEdit(cancel = false) {
    if (!sizeEdit) return;
    const before = sizeEdit;
    sizeEdit = null;
    if (cancel) scene = before;
    else remember(before);
    renderScene();
  }

  function finishItemDrag(cancel = false) {
    if (!itemDrag) return;
    const drag = itemDrag;
    itemDrag = null;
    if (cancel) scene = drag.before;
    else remember(drag.before);
    if (drag.node.hasPointerCapture(drag.pointerId)) drag.node.releasePointerCapture(drag.pointerId);
    renderScene();
    if (cancel) announce('Move cancelled. The item is back in its previous position.');
    else if (!sameScene(drag.before)) announce('Item moved. Use Undo to return to its previous position.');
  }

  function attachItemEvents(node, id) {
    node.addEventListener('pointerdown', (event) => {
      if (loading || event.button !== 0 || event.isPrimary === false) return;
      event.preventDefault();
      event.stopPropagation();
      finishSizeEdit();
      canvasTap = null;
      scene.selectedId = id;
      const item = selectedItem();
      if (!item) return;
      const point = photoPoint(event.clientX, event.clientY);
      itemDrag = { pointerId: event.pointerId, node, before: copyScene(), offsetX: point.x - item.x, offsetY: point.y - item.y };
      try { node.setPointerCapture(event.pointerId); } catch (_) {
        // A pointer can be cancelled by the browser before capture is available.
        itemDrag = null;
      }
      node.focus({ preventScroll: true });
      renderScene();
    });
    node.addEventListener('pointermove', (event) => {
      if (!itemDrag || itemDrag.pointerId !== event.pointerId) return;
      event.preventDefault();
      const item = selectedItem();
      const point = photoPoint(event.clientX, event.clientY);
      replaceItem(fitToPhoto({ ...item, x: point.x - itemDrag.offsetX, y: point.y - itemDrag.offsetY }));
      renderScene();
    });
    node.addEventListener('pointerup', (event) => {
      event.stopPropagation();
      if (itemDrag?.pointerId === event.pointerId) finishItemDrag();
    });
    node.addEventListener('pointercancel', () => finishItemDrag(true));
    node.addEventListener('lostpointercapture', () => { if (itemDrag?.node === node) finishItemDrag(true); });
    node.addEventListener('click', (event) => {
      event.stopPropagation();
      if (loading) return;
      scene.selectedId = id;
      renderScene();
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
      const item = selectedItem();
      const step = event.shiftKey ? .05 : .01;
      const [dx, dy] = directions[event.key];
      replaceItem(fitToPhoto({ ...item, x: item.x + dx * step, y: item.y + dy * step }));
      remember(before);
      renderScene();
    });
  }

  function undo() {
    finishItemDrag(true);
    finishSizeEdit();
    if (!history.length || loading) return;
    scene = history.pop();
    renderScene();
    announce('Last change undone. The background has not changed.');
  }

  // A touch swipe on empty photo space remains a normal page scroll. A short,
  // stationary pointer tap is the only empty-canvas gesture that places a plant.
  ui.stage.addEventListener('pointerdown', (event) => {
    if (!photo || loading || event.button !== 0 || event.isPrimary === false || event.target.closest('.photo-element')) return;
    canvasTap = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, started: performance.now(), scrollY: window.scrollY };
  });
  ui.stage.addEventListener('pointermove', (event) => {
    if (canvasTap?.id === event.pointerId && Math.hypot(event.clientX - canvasTap.x, event.clientY - canvasTap.y) > 8) canvasTap.moved = true;
  });
  ui.stage.addEventListener('pointerup', (event) => {
    const tap = canvasTap;
    canvasTap = null;
    if (!tap || tap.id !== event.pointerId || tap.moved || performance.now() - tap.started > 800 || Math.abs(window.scrollY - tap.scrollY) > 2) return;
    if (armedId) addItem(armedId, photoPoint(event.clientX, event.clientY));
    else { scene.selectedId = null; renderScene(); }
  });
  ui.stage.addEventListener('pointercancel', () => { canvasTap = null; });
  ui.stage.addEventListener('pointerleave', () => { canvasTap = null; });
  ui.stage.addEventListener('keydown', (event) => {
    if (event.target !== ui.stage || !armedId || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault(); addItem(armedId, { x: .5, y: .65 });
  });
  ui.stage.addEventListener('dragover', (event) => {
    if (!photo || loading || (!draggedAssetId && !event.dataTransfer.types.includes(DRAG_TYPE))) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    ui.stage.classList.add('is-drag-over');
  });
  ui.stage.addEventListener('dragleave', (event) => {
    if (!ui.stage.contains(event.relatedTarget)) ui.stage.classList.remove('is-drag-over');
  });
  ui.stage.addEventListener('drop', (event) => {
    ui.stage.classList.remove('is-drag-over');
    const id = event.dataTransfer.getData(DRAG_TYPE) || draggedAssetId;
    if (!id || !definition(id)) return;
    event.preventDefault();
    armedId = id;
    addItem(id, photoPoint(event.clientX, event.clientY));
    draggedAssetId = null;
  });

  ui.search.addEventListener('input', renderCatalogue);
  ui.placeCenter.addEventListener('click', () => {
    if (armedId) addItem(armedId, { x: .5, y: .65 });
    updateSharedControls();
  });
  ui.cancel.addEventListener('click', () => {
    armedId = null;
    renderScene();
    announceShared('Placement finished. Select a plant or bed to move or resize it.');
  });
  ui.size.addEventListener('input', () => {
    const item = selectedItem();
    if (!item || loading) return;
    if (!sizeEdit) sizeEdit = copyScene();
    replaceItem(fitToPhoto({ ...item, width: Number(ui.size.value) / 100 }));
    renderScene();
  });
  ui.size.addEventListener('change', () => { finishSizeEdit(); announce('Size updated. Use Undo to restore its previous size.'); });
  ui.size.addEventListener('blur', () => finishSizeEdit());
  ui.size.addEventListener('pointercancel', () => {
    finishSizeEdit(true);
    announce('Resize cancelled. The previous size is restored.');
  });
  ui.removePlant.addEventListener('click', removeSelected);
  ui.undo.addEventListener('click', undo);
  ui.reset.addEventListener('click', () => {
    if (!photo || loading) return;
    finishItemDrag(true);
    finishSizeEdit();
    const before = copyScene();
    scene = { items: [], selectedId: null };
    remember(before);
    renderScene();
    announce('Plants and beds cleared. The background is kept. Use Undo to restore the layout.');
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
      ui.photo.alt = getMode() === 'sample' ? 'Generated photorealistic empty backyard for trying plants' : 'Your selected backyard photo';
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
        renderScene();
      }
    }
  }

  async function loadPhoto(file) {
    if (getMode() !== 'photo') return;
    const version = ++loadVersion;
    finishItemDrag(true);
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
      announce(armedId ? `Photo ready. Tap the photo to place ${definition(armedId).commonName}.` : 'Photo ready. Choose a plant or bed, then tap your photo or drag it into place.');
    } catch (error) {
      if (version === loadVersion) {
        const message = error instanceof Error && error.message && error.name !== 'EncodingError'
          ? error.message : 'We could not read this photo. Please choose another JPG, PNG, or WebP image.';
        announce(`${message}${photo ? ' Your current photo and layout are unchanged.' : ''}`);
      }
    } finally {
      if (candidateUrl) URL.revokeObjectURL(candidateUrl);
      if (version === loadVersion) {
        pendingUrl = null;
        loading = false;
        renderScene();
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
    finishItemDrag(true);
    sizeEdit = null;
    releasePendingUrl();
    if (photo?.local) URL.revokeObjectURL(photo.url);
    photo = null;
    loading = false;
    scene = { items: [], selectedId: null };
    history.length = 0;
    showPhoto();
    ui.input.value = '';
    renderScene();
    ui.choose.focus({ preventScroll: true });
    announce('Photo, plants and beds removed from this tab. Choose another photo to start again.');
  });

  function setMode(mode) {
    if (mode !== 'sample' && mode !== 'photo') return false;
    const previousMode = getMode();
    if (initialized && mode === previousMode) {
      if (mode === 'sample' && !photo && !loading) loadExample();
      return true;
    }
    finishItemDrag(true);
    finishSizeEdit();
    canvasTap = null;
    draggedAssetId = null;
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
    renderScene();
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
      if (itemDrag) finishItemDrag(true);
      else if (sizeEdit) finishSizeEdit(true);
      else {
        armedId = null;
        scene.selectedId = null;
        renderScene();
        announce('Placement and selection cleared. Your layout is unchanged.');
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

  // Recommendations may select a plant after an explicit user action. Only
  // the Surprise me action applies the example preset; no photo/file data is exposed.
  window.PlaygroundEditor = Object.freeze({ selectPlant, selectBed, applyExampleDesign, getMode, setMode, getState });

  surpriseButton?.addEventListener('click', applyExampleDesign);

  document.querySelectorAll('#bed-tools [data-bed-id]').forEach((button) => {
    const id = button.dataset.bedId;
    if (!beds.has(id)) return;
    button.addEventListener('click', () => selectBed(id));
    attachLibraryDrag(button, id, selectBed);
    const image = button.querySelector('img');
    if (image) {
      image.addEventListener('load', () => readAssetRatio(id, image));
      if (image.complete) readAssetRatio(id, image);
    }
  });

  ui.plants.style.pointerEvents = 'none';
  renderCatalogue();
  renderScene();
  setMode(document.body.dataset.playgroundMode === 'photo' ? 'photo' : 'sample');
})();
