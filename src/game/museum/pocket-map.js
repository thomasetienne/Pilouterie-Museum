import { pocketOpeningMs, startPocketView } from './pocket-camera.js';
import { loadParkArtwork } from './pocket-print.js';
import { riderState } from '../rider-state.js';

// The paper can finish lifting on the browser compositor while the 3D scene
// misses frames. Each successful scene frame briefly keeps that copy hidden.
function animatePaper(view) {
  if (!view.animateOpening) return () => {};
  const sheet = view.print.sheet;
  const lift = sheet.animate([
    { transform: 'perspective(700px) translate(26%, 54%) rotate(-12deg) rotateY(-68deg) scale(.24)' },
    { offset: .62, transform: 'perspective(700px) translate(5%, 10%) rotate(-4deg) rotateY(-22deg) scale(.85)' },
    { transform: 'none' },
  ], { duration: pocketOpeningMs, easing: 'cubic-bezier(.22,.65,.3,1)' });
  const graceMs = 120;
  const reveal = sheet.animate([{ opacity: 0 }, { offset: .5, opacity: 0 }, { opacity: 1 }], graceMs);
  const started = performance.now();
  let lastFrame = started;
  let followingScene = true;
  view.trackOpening(() => {
    const now = performance.now();
    // Once the paper takes over, let it finish without jumping back to the hands.
    if (now - lastFrame >= graceMs || now - started >= pocketOpeningMs - graceMs) followingScene = false;
    if (followingScene) reveal.currentTime = 0;
    lastFrame = now;
  });
  const deadline = setTimeout(finish, pocketOpeningMs);
  function finish() {
    clearTimeout(deadline);
    view.finishOpening();
    lift.cancel();
    reveal.cancel();
  }
  return finish;
}

export function mountPocketMap({ overlay, scene, getCatalog, canOpen, lockInput }) {
  const button = document.createElement('button');
  button.className = 'pocket-button';
  button.type = 'button';
  button.title = 'Ouvrir la carte du musée (M)';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-keyshortcuts', 'M');
  button.setAttribute('aria-controls', 'plan-du-musee');
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="m3 8 9-4 9 4 8-4v20l-8 4-9-4-9 4zM12 4v20M21 8v20"/></svg>';
  const loadStatus = document.createElement('span');
  loadStatus.className = 'pocket-load-status';
  loadStatus.setAttribute('role', 'status');
  overlay.append(button, loadStatus);

  const dialog = document.createElement('dialog');
  dialog.className = 'pocket-dialog';
  dialog.id = 'plan-du-musee';
  dialog.lang = 'fr';
  dialog.setAttribute('aria-label', 'Carte de poche du musée');
  // Keyboard controls mirror the controls printed on the sheet.
  dialog.innerHTML = `<div class="pocket-access">
    <p>Carte ouverte. M ou Échap pour la ranger.</p>
    <p role="status"></p><button type="button" data-stow autofocus>Ranger la carte</button>
    <button type="button" data-zoom>Changer le zoom</button>
    <label>Repérer un défi ou une œuvre <select></select></label></div>`;
  document.body.append(dialog);
  const select = dialog.querySelector('select'), status = dialog.querySelector('[role=status]');
  const events = new AbortController(), options = { signal: events.signal };
  let view, catalog, landmarks, finishOpening, artwork;
  let requestedLandmark;
  let loading = false, openRequested = false;
  async function prepareArtwork() {
    if (loading || artwork) return;
    loading = true;
    try {
      const decoded = await loadParkArtwork();
      if (events.signal.aborted) return;
      artwork = decoded;
    } catch (error) {
      if (!events.signal.aborted && openRequested) {
        openRequested = false;
        loadStatus.textContent = 'Chargement échoué · Réessayer';
        console.warn('[Carte du musée]', error);
      }
      return;
    } finally {
      loading = false;
    }
    loadStatus.textContent = '';
    if (openRequested) {
      openRequested = false;
      open(requestedLandmark);
    }
  }
  function settleOpening() {
    finishOpening?.();
    finishOpening = null;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) settleOpening(); }, options);
  window.addEventListener('pageshow', event => { if (event.persisted) settleOpening(); }, options);
  function announce() {
    const entry = view?.print.selected;
    if (!entry) return;
    select.value = entry.id;
    if (entry.hint) {
      status.textContent = 'Défi · ' + entry.name + ' · ' + entry.hint;
      return;
    }
    status.textContent = (entry === catalog.target ? 'Prochaine œuvre' : 'Repère') +
      ' · ' + entry.reference_year + ' · ' + entry.name;
  }
  function open(landmark) {
    if (dialog.open || !canOpen() || (!landmark && !button.getClientRects().length) || document.querySelector('dialog[open]')) return;
    requestedLandmark = landmark;
    if (!artwork) {
      openRequested = true;
      loadStatus.textContent = 'Chargement du plan…';
      void prepareArtwork();
      return;
    }
    catalog = getCatalog();
    if (!catalog.entries.length) return;
    view = startPocketView(scene, riderState.rider?.root, matchMedia('(prefers-reduced-motion: reduce)').matches,
      { ...catalog, park: artwork, position: riderState.riderPosition, rotation: riderState.riderQuaternion });
    // Present the very same printed canvas independently of WebGPU. A missing
    // rig or stalled scene frame must never leave a transparent modal open.
    const sheet = view.print.sheet;
    sheet.className = 'pocket-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    dialog.prepend(sheet);
    landmarks = [...catalog.challenges, ...catalog.entries];
    select.replaceChildren(...landmarks.map(entry => new Option(
      (entry.hint ? 'Défi' : entry.reference_year) + ' · ' + entry.name, entry.id)));
    if (landmark) view.print.select(catalog.challenges.find(entry => entry.id === landmark));
    announce();
    dialog.showModal();
    finishOpening = animatePaper(view);
    document.body.classList.add('reading-pocket-map');
    lockInput(true);
    button.setAttribute('aria-expanded', 'true');
  }
  function close() {
    if (!dialog.open) return;
    settleOpening();
    dialog.close();
    document.body.classList.remove('reading-pocket-map');
    view.print.sheet.remove();
    view.dispose(); view = null;
    lockInput(false);
    button.setAttribute('aria-expanded', 'false');
    requestAnimationFrame(() => { if (!dialog.open && button.isConnected && button.getClientRects().length) button.focus({ preventScroll: true }); });
  }
  button.addEventListener('click', () => open(), options);
  dialog.querySelector('[data-stow]').addEventListener('click', close, options);
  dialog.querySelector('[data-zoom]').addEventListener('click', () => view?.print.toggleZoom(), options);
  select.addEventListener('change', () => {
    view.print.select(landmarks.find(entry => entry.id === select.value)); announce();
  }, options);
  dialog.addEventListener('click', event => {
    if (!view || (event.target !== dialog && event.target !== view.print.sheet)) return;
    const rect = view.print.sheet.getBoundingClientRect();
    const u = (event.clientX - rect.left) / rect.width, v = (event.clientY - rect.top) / rect.height;
    const action = u < 0 || u > 1 || v < 0 || v > 1 ? 'close' : view.print.tap(u, v);
    if (action === 'close') close(); else announce();
  }, options);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, options);
  window.addEventListener('keydown', event => {
    if (event.isComposing || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const mapKey = event.key?.toLowerCase() === 'm'
      || ((!event.key || event.key === 'Unidentified') && event.code === 'KeyM');
    if (openRequested && (event.code === 'Escape' || mapKey)) {
      openRequested = false;
      loadStatus.textContent = '';
      event.preventDefault(); event.stopImmediatePropagation();
      return;
    }
    if (dialog.open && (event.code === 'Escape' || mapKey)) {
      event.preventDefault(); event.stopImmediatePropagation(); close();
    } else if (dialog.open && ['ArrowLeft','ArrowRight'].includes(event.code) && event.target !== select) {
      event.preventDefault(); event.stopImmediatePropagation();
      const index = landmarks.indexOf(view.print.selected);
      const n = landmarks.length;
      view.print.select(landmarks[(index + (event.code === 'ArrowRight' ? 1 : -1) + n) % n]); announce();
    } else if (mapKey && !event.target.closest?.('input, textarea, select, [contenteditable="true"]')) {
      open();
      if (dialog.open || openRequested) { event.preventDefault(); event.stopImmediatePropagation(); }
    }
  }, { ...options, capture: true });
  void prepareArtwork();
  return {
    openAt: open,
    update(inPark) {
      if (!inPark && openRequested) {
        openRequested = false;
        loadStatus.textContent = '';
      }
      if (view) {
        if (inPark) view.print.update();
        else close();
      }
    },
    dispose() {
      close();
      events.abort();
      if (artwork) artwork.width = 0;
      dialog.remove();
      button.remove();
      loadStatus.remove();
    },
  };
}
