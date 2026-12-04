import {
  E as Box3, O as BoxGeometry, qt as Group,
  ar as Mesh, or as MeshBasicMaterial, ct as CylinderGeometry,
  no as Vector3,
} from '../../vendor/three/core.js';
import { mountPocketMap } from './pocket-map.js';
import { setIntroDestination } from './intro-camera.js';
import { mountBriefing } from './briefing.js';
import { mountVisitorGuide } from './visitor-guide.js';
import { mountCollection } from './collection.js';
import { exhibits, route } from './route.js';
import { createNavigation } from './navigation.js';

const assetRoot = '/assets/models/museum/';
const progressKey = 'skate.museum.discovered';
const pedestalHeight = 1.15;
const waypoints = route.map(position => new Vector3(...position));
const distanceTo = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 2, a.z - b.z);

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function releaseModel(model) {
  const resources = new Set();
  model.traverse(object => {
    if (!object.isMesh) return;
    resources.add(object.geometry);
    for (const material of [object.material].flat()) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  for (const resource of resources) resource.dispose();
}

function mountInterface(touchControls) {
  const overlay = document.createElement('section');
  overlay.className = 'museum-ui';
  overlay.lang = 'fr';
  overlay.setAttribute('aria-label', 'Musée des inventions');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="museum-status" role="status" aria-live="polite" aria-atomic="true">
      <div class="museum-meta"><span data-location>Parcours du musée</span><span data-progress></span></div>
      <strong data-destination></strong>
      <progress data-completion aria-label="Œuvres découvertes" value="0" max="1"></progress>
      <div class="museum-controls" data-start-controls hidden></div>
    </div>`;
  const card = document.createElement('dialog');
  card.className = 'museum-card';
  card.lang = 'fr';
  card.setAttribute('aria-labelledby', 'museum-invention-title');
  card.innerHTML = `
    <div class="museum-year"></div>
    <h2 id="museum-invention-title"></h2>
    <p></p>
    <div class="museum-actions">
      <button type="button" data-next>Invention suivante</button>
      <button type="button" data-close>Fermer</button>
    </div>`;
  const startControls = overlay.querySelector('[data-start-controls]');
  startControls.innerHTML = touchControls
    ? '<span>Joystick gauche · rouler</span><span>Toucher à droite · sauter</span>'
    : '<span><kbd>Flèches</kbd> Rouler</span><span><kbd>Espace</kbd> Sauter</span>';
  document.body.append(overlay, card);
  const ticket = overlay.querySelector('.museum-status');
  const placeScore = () => {
    const rect = ticket.getBoundingClientRect();
    if (rect.height) document.body.style.setProperty('--museum-score-top', `${Math.ceil(rect.bottom) + 12}px`);
    else document.body.style.removeProperty('--museum-score-top');
  };
  const observer = new ResizeObserver(placeScore);
  observer.observe(ticket);
  window.addEventListener('resize', placeScore);
  return {
    overlay, card, startControls,
    dispose() {
      observer.disconnect();
      window.removeEventListener('resize', placeScore);
      document.body.style.removeProperty('--museum-score-top');
      overlay.remove();
      card.remove();
    },
    progress: overlay.querySelector('[data-progress]'),
    destination: overlay.querySelector('[data-destination]'),
    location: overlay.querySelector('[data-location]'),
    completion: overlay.querySelector('[data-completion]'),
    name: card.querySelector('h2'),
    year: card.querySelector('.museum-year'),
    description: card.querySelector('p'),
    next: card.querySelector('[data-next]'),
    close: card.querySelector('[data-close]'),
  };
}

export function createMuseum({ scene, world, rapier, collisionGroups, touchControls, canvas, loader, lockInput, canSkate, registerInteraction, groundHeight, surfaceHeight, getChallengeMarkers }) {
  const group = new Group();
  group.name = 'Musée des inventions';
  group.visible = false;
  scene.add(group);

  const highlightGeometry = new CylinderGeometry(0.48, 0.48, 0.035, 32);
  const highlightMaterial = new MeshBasicMaterial({ color: '#ffd366' });
  const fallbackPedestalGeometry = new BoxGeometry(0.86, pedestalHeight, 0.86);
  const fallbackPedestalMaterial = new MeshBasicMaterial({ color: '#3b4545' });
  const navigation = createNavigation(Object.values(exhibits), groundHeight, surfaceHeight);
  group.add(navigation.group);

  const projected = new Vector3();
  let onBeach = false;
  const ui = mountInterface(touchControls);
  const seen = readProgress();
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  let canvasRect;
  const invalidateCanvasRect = () => { canvasRect = null; };
  const canvasObserver = new ResizeObserver(invalidateCanvasRect);
  canvasObserver.observe(canvas);
  window.addEventListener('resize', invalidateCanvasRect, { signal });
  window.addEventListener('scroll', invalidateCanvasRect, { capture: true, passive: true, signal });
  window.visualViewport?.addEventListener('resize', invalidateCanvasRect, { signal });
  let activeLoads = 0;
  let entries = [];
  let candidates = [];
  let guided = null;
  let target = null;
  let nearby = null;
  let removeInteraction = null;
  let interactionPoint = null;
  let pedestalTemplate = null;
  let pedestalHalf = { x: 0.43, z: 0.43 };
  const getInteractionPoint = () => interactionPoint;

  const pocketMap = mountPocketMap({
    overlay: ui.overlay, scene, lockInput: locked => lockInput(locked, 'museum-map'),
    getCatalog: () => ({ entries, seen, target, challenges: getChallengeMarkers() }),
    canOpen: () => group.visible && canSkate() && !ui.card.open,
  });
  const briefing = mountBriefing({
    lockInput: locked => lockInput(locked, 'museum-briefing'),
  });
  const collection = mountCollection({
    showBriefing: briefing.open,
    overlay: ui.overlay, getCatalog: () => ({ entries, seen, target }),
    canOpen: () => group.visible && canSkate() && !ui.card.open,
    lockInput: locked => lockInput(locked, 'museum-collection'),
  });

  const guide = mountVisitorGuide({
    overlay: ui.overlay, touchControls,
    progress: () => entries.filter(entry => seen.has(entry.id)).length + ' / ' + entries.length,
    lockInput: locked => lockInput(locked, 'museum-guide'),
    openMap: pocketMap.openAt, openCollection: collection.open, replay: briefing.open,
  });

  function refreshProgress() {
    const undiscovered = entries.filter(entry => !seen.has(entry.id));
    const year = undiscovered[0]?.reference_year;
    candidates = undiscovered.filter(entry => entry.reference_year === year);
    const count = entries.length - undiscovered.length;
    ui.progress.textContent = `${count} / ${entries.length} œuvres`;
    ui.progress.setAttribute('aria-label', `${count} œuvres découvertes sur ${entries.length}`);
    ui.completion.max = entries.length;
    ui.completion.value = count;
    ui.next.hidden = !candidates.length;
    setDestination(null);
  }

  function setDestination(entry) {
    if (target?.highlight) target.highlight.visible = false;
    target = entry;
    setIntroDestination(entry?.display.position);
    if (target?.highlight) target.highlight.visible = true;
    ui.destination.textContent = target
      ? `${target.reference_year} · Vers ${target.name}`
      : candidates.length ? `Prochaine découverte · ${candidates[0].reference_year}` : 'Collection complète';
  }

  function closeCard() {
    if (!ui.card.open) return;
    ui.card.close();
    lockInput(false);
  }

  function openCard(entry) {
    if (!entry || !canSkate() || ui.card.open) return;
    ui.name.textContent = entry.name;
    ui.year.textContent = `${entry.fiction ? "Fiction Pilouterie" : "Collection"} · ${entry.reference_year}`;
    ui.description.textContent = entry.cartel ?? entry.description;
    ui.card.showModal();
    lockInput(true);
    ui.close.focus();
    if (guided?.[0] === entry) guided = null;
    // Première découverte : les défis du site créditent des jetons de mémoire.
    if (!seen.has(entry.id)) {
      window.dispatchEvent(new CustomEvent('pilou:invention', { detail: { id: entry.id, name: entry.name } }));
    }
    seen.add(entry.id);
    window.dispatchEvent(new CustomEvent('pilou:fiche', { detail: { id: entry.id } }));
    try {
      localStorage.setItem(progressKey, JSON.stringify([...seen]));
    } catch { /* The current session still keeps its progress. */ }
    refreshProgress();
  }

  // Pont MCP (src/app/mcp-bridge.js) : une IA peut guider vers une exposition ou ouvrir sa fiche.
  window.addEventListener('pilou:mcp', ({ detail }) => {
    const entry = entries.find(item => item.id === detail?.id);
    if (!entry || !onBeach || !canSkate() || ui.card.open) return;
    if (detail.action === 'guide') {
      guided = [entry];
      setDestination(entry);
      detail.ok = true;
    } else if (detail.action === 'open' && canSkate() && !ui.card.open) {
      openCard(entry);
      detail.ok = ui.card.open;
    }
  }, { signal });

  for (const button of [ui.close, ui.next]) {
    button.addEventListener('click', closeCard, { signal });
  }
  ui.card.addEventListener('cancel', event => {
    event.preventDefault();
    closeCard();
  }, { signal });
  window.addEventListener('keydown', event => {
    if (!ui.card.open || event.code !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    closeCard();
  }, { capture: true, signal });

  async function loadPedestalTemplate() {
    try {
      const response = await fetch(assetRoot + 'pedestal-quaternius.glb', { signal });
      if (!response.ok) throw new Error(`Socle Quaternius · HTTP ${response.status}`);
      const { scene: model } = await loader.parseAsync(await response.arrayBuffer(), assetRoot);
      if (signal.aborted) {
        releaseModel(model);
        return null;
      }
      const bounds = new Box3().setFromObject(model);
      const size = bounds.getSize(new Vector3());
      const center = bounds.getCenter(new Vector3());
      if (!(size.y > 0) || !Number.isFinite(size.y)) throw new Error('Socle Quaternius vide');
      const scale = pedestalHeight / size.y;
      model.scale.multiplyScalar(scale);
      model.position.multiplyScalar(scale);
      model.position.add(new Vector3(-center.x * scale, -bounds.min.y * scale, -center.z * scale));
      model.updateMatrixWorld(true);
      const fitted = new Box3().setFromObject(model).getSize(new Vector3());
      pedestalHalf = { x: Math.max(0.3, fitted.x / 2), z: Math.max(0.3, fitted.z / 2) };
      pedestalTemplate = model;
      return model;
    } catch (error) {
      if (!signal.aborted) console.warn('[musée] Socle Quaternius indisponible, socle de secours utilisé', error);
      return null;
    }
  }

  async function loadCatalog() {
    const pedestalPromise = loadPedestalTemplate();
    const response = await fetch(assetRoot + 'manifest.json', { signal });
    if (!response.ok) throw new Error(`Catalogue du musée · HTTP ${response.status}`);
    const { models } = await response.json();
    await pedestalPromise;
    if (signal.aborted) return;
    entries = models
      .map(model => ({ ...model, placement: exhibits[model.id] }))
      .filter(model => model.placement)
      .sort((a, b) => a.reference_year - b.reference_year)
      .map(entry => {
        const display = new Group();
        display.name = entry.id;
        display.position.set(...entry.placement.position);
        display.rotation.y = entry.placement.rotation;
        const pedestal = pedestalTemplate
          ? pedestalTemplate.clone(true)
          : new Mesh(fallbackPedestalGeometry, fallbackPedestalMaterial);
        pedestal.name = `socle-${entry.id}`;
        if (!pedestalTemplate) pedestal.position.y = pedestalHeight / 2;
        display.add(pedestal);
        const highlight = new Mesh(highlightGeometry, highlightMaterial);
        highlight.name = `socle-actif-${entry.id}`;
        highlight.position.y = pedestalHeight + 0.025;
        highlight.visible = false;
        display.add(highlight);
        group.add(display);
        const [x, y, z] = entry.placement.position;
        const yaw = entry.placement.rotation / 2;
        const body = world.createRigidBody(rapier.RigidBodyDesc.fixed()
          .setTranslation(x, y, z)
          .setRotation({ x: 0, y: Math.sin(yaw), z: 0, w: Math.cos(yaw) })
          .setEnabled(onBeach));
        body.userData = { museumExhibit: entry.id };
        const addCollider = (shape) => world.createCollider(
          shape.setCollisionGroups(collisionGroups).setFriction(0).setRestitution(0), body);
        addCollider(rapier.ColliderDesc.cuboid(pedestalHalf.x, pedestalHeight / 2, pedestalHalf.z)
          .setTranslation(0, pedestalHeight / 2, 0));
        const artwork = addCollider(rapier.ColliderDesc.cuboid(0.30, 0.35, 0.30)
          .setTranslation(0, pedestalHeight + 0.38, 0));
        return { ...entry, display, pedestal, highlight, body, artwork, status: 'pending', retryAt: 0, attempts: 0, model: null };
      });
    if (entries.length > 0) refreshProgress();
  }
  loadCatalog().catch(error => {
    if (!signal.aborted) console.error('[musée]', error);
  });

  async function loadModel(entry) {
    entry.status = 'loading';
    activeLoads++;
    entry.attempts++;
    const filename = entry.path.split('/').pop();
    try {
      const response = await fetch(assetRoot + encodeURIComponent(filename), { signal });
      if (!response.ok) throw new Error(`HTTP ${response.status} · ${filename}`);
      const { scene: model, animations } = await loader.parseAsync(await response.arrayBuffer(), assetRoot);
      if (signal.aborted) {
        releaseModel(model);
        return;
      }
      const bounds = new Box3().setFromObject(model);
      const size = bounds.getSize(new Vector3());
      const center = bounds.getCenter(new Vector3());
      const extent = Math.max(size.x, size.y, size.z);
      if (!(extent > 0) || !Number.isFinite(extent)) {
        releaseModel(model);
        throw new Error('Modèle vide');
      }
      const scale = entry.placement.size / extent;
      model.scale.multiplyScalar(scale);
      model.position.multiplyScalar(scale);
      model.position.add(new Vector3(-center.x * scale, pedestalHeight - bounds.min.y * scale, -center.z * scale));
      const half = size.multiplyScalar(scale / 2);
      entry.artwork.setHalfExtents({ x: Math.max(0.03, half.x), y: Math.max(0.03, half.y), z: Math.max(0.03, half.z) });
      entry.artwork.setTranslationWrtParent({ x: 0, y: pedestalHeight + half.y, z: 0 });
      entry.model = model;
      entry.display.add(model);
      // The plinth and the unanimated exhibits share a fixed world-space physics body.
      if (!animations.length) {
        entry.display.updateWorldMatrix(true, true);
        entry.display.traverse(node => {
          node.matrixAutoUpdate = false;
          node.matrixWorldAutoUpdate = false;
        });
      }
      entry.status = 'ready';
    } catch (error) {
      if (!signal.aborted) {
        entry.status = 'pending';
        entry.retryAt = performance.now() + Math.min(30000, 1000 * 2 ** (entry.attempts - 1));
        console.warn(`[musée] ${entry.name}`, error);
      }
    } finally {
      activeLoads--;
    }
  }

  function updateInteraction(entry, camera) {
    if (nearby !== entry) {
      removeInteraction?.();
      removeInteraction = null;
      nearby = entry;
      if (entry) {
        removeInteraction = registerInteraction({
          id: `museum:${entry.id}`,
          label: 'Découvrir',
          accessibleLabel: `Découvrir · ${entry.name}`,
          position: entry.display.position,
          tall: pedestalHeight + entry.placement.size,
          anchor: () => interactionPoint ? getInteractionPoint : null,
          start: () => openCard(entry),
        });
      }
    }
    interactionPoint = null;
    if (!entry) return;
    projected.copy(entry.display.position);
    projected.y += pedestalHeight + entry.placement.size + 0.24;
    projected.project(camera);
    const inView = Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1
      && projected.z >= -1 && projected.z <= 1;
    const rect = canvasRect ??= canvas.getBoundingClientRect();
    interactionPoint = {
      x: inView ? rect.left + (projected.x + 1) * rect.width / 2 : rect.left + rect.width / 2,
      y: inView ? rect.top + (1 - projected.y) * rect.height / 2 : rect.bottom - 42,
      r: 0,
    };
  }

  function update(camera, position, inBeach) {
    if (inBeach !== onBeach) {
      onBeach = inBeach;
      for (const entry of entries) entry.body.setEnabled(onBeach);
    }
    group.visible = inBeach && entries.length > 0;
    pocketMap.update(group.visible);
    if (!group.visible) { closeCard(); collection.close(); guide.close(); }
    const canInteract = group.visible && canSkate() && !ui.card.open;
    briefing.update(group.visible, canInteract);
    if (ui.overlay.hidden === canInteract) ui.overlay.hidden = !canInteract;
    if (!group.visible) {
      updateInteraction(null);
      return;
    }
    const destination = navigation.update(position, guided ?? candidates);
    if (destination !== target) setDestination(destination);
    let nearest = null;
    let closest = 5.2;
    const now = performance.now();
    const pending = [];
    for (const entry of entries) {
      const distance = distanceTo(position, entry.display.position);
      if (entry.status === 'pending' && entry.retryAt <= now && activeLoads < 2) {
        // Un gros fichier éloigné passe après les petites pièces du parcours.
        const priority = distance > 36 && entry.bytes > 5_000_000 ? 1 : 0;
        pending.push({ entry, distance, priority });
      }
      if (entry.model && distance < closest && Math.abs(position.y - entry.display.position.y) < 2.4) {
        nearest = entry;
        closest = distance;
      }
    }
    pending.sort((a, b) => a.priority - b.priority || a.distance - b.distance);
    for (const { entry } of pending) {
      if (activeLoads >= 2) break;
      void loadModel(entry);
    }
    if (!canInteract) {
      updateInteraction(null);
      return;
    }
    updateInteraction(nearest, camera);
    const atStart = distanceTo(position, waypoints[0]) <= 18;
    if (ui.startControls.hidden === atStart) ui.startControls.hidden = !atStart;
    const location = atStart ? 'Départ du musée'
      : distanceTo(position, waypoints.at(-1)) <= 18 ? 'Arrivée du parcours' : 'Parcours du musée';
    if (ui.location.textContent !== location) ui.location.textContent = location;
  }

  function dispose() {
    guide.dispose();
    briefing.dispose();
    collection.dispose();
    pocketMap.dispose();
    closeCard();
    lifecycle.abort();
    canvasObserver.disconnect();
    removeInteraction?.();
    group.removeFromParent();
    navigation.dispose();
    for (const entry of entries) {
      world.removeRigidBody(entry.body);
      if (entry.model) releaseModel(entry.model);
    }
    if (pedestalTemplate) releaseModel(pedestalTemplate);
    for (const resource of [
      highlightGeometry, highlightMaterial,
      fallbackPedestalGeometry, fallbackPedestalMaterial,
    ]) resource.dispose();
    ui.dispose();
  }
  return { update, dispose };
}
