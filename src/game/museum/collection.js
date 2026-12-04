import { readPngCanvas } from '../../rendering/png-pixels.js';

const bookIcon = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 6q7-2 13 2 6-4 13-2v20q-7-2-13 2-6-4-13-2zM16 8v20M7 12l5 1M20 13l5-1"/></svg>';

export function mountCollection({ overlay, getCatalog, canOpen, lockInput, showBriefing }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pocket-button collection-button';
  button.title = 'Carnet des découvertes';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'carnet-du-musee');
  button.innerHTML = bookIcon;
  overlay.append(button);

  const dialog = document.createElement('dialog');
  dialog.className = 'collection-dialog';
  dialog.id = 'carnet-du-musee';
  dialog.lang = 'fr';
  dialog.setAttribute('aria-labelledby', 'collection-title');
  dialog.innerHTML = `
    <header class="collection-head"><div><small>Pilouterie · Musée des inventions</small>
      <h2 id="collection-title">Carnet des découvertes</h2></div>
      <button type="button" class="collection-close" aria-label="Ranger le carnet" autofocus>×</button></header>
    <div class="collection-toolbar"><div role="group" aria-label="Période">
      <button type="button" data-era="past">2006 — 2025</button>
      <button type="button" data-era="future">2026 — 2046</button></div>
      <span data-count></span></div>
    <div class="collection-pages"><nav aria-label="Index chronologique"></nav>
      <article aria-live="polite">
        <div class="collection-meta"><small data-type></small><span data-year></span></div>
        <div class="collection-plate"><button type="button" data-retry hidden>Recharger l’illustration</button><span data-mystery aria-hidden="true">?</span></div>
        <div class="collection-caption"><small data-state></small><h3></h3><p></p></div>
      </article></div>
    <footer class="collection-foot"><button type="button" data-briefing>Revoir le message de Pilou ↗</button></footer>`;
  document.body.append(dialog);
  const el = selector => dialog.querySelector(selector);
  const nav = el('nav');
  const eraButtons = [...dialog.querySelectorAll('[data-era]')];
  let catalog, selected;
  let pictureVersion = 0;
  const plate = el('.collection-plate');
  const retry = el('[data-retry]');
  async function showPicture(id) {
    const version = ++pictureVersion;
    plate.querySelector('canvas')?.remove();
    retry.hidden = true;
    if (!id) return;
    try {
      const file = new URL('../../../assets/ui/museum/collection/' + encodeURIComponent(id) + '.png', import.meta.url);
      const canvas = await readPngCanvas(file);
      if (version !== pictureVersion || !dialog.open) return;
      canvas.setAttribute('aria-hidden', 'true');
      plate.append(canvas);
    } catch {
      if (version === pictureVersion && dialog.open) retry.hidden = false;
    }
  }
  retry.addEventListener('click', () => showPicture(selected));
  el('[data-briefing]').addEventListener('click', event => { close(); showBriefing(event); });

  function select(entry) {
    selected = entry.id;
    const known = catalog.seen.has(selected);
    for (const row of nav.children) row.setAttribute('aria-pressed', String(row.dataset.id === selected));
    el('[data-year]').textContent = entry.reference_year;
    el('[data-type]').textContent = entry.fiction ? 'Fiction Pilouterie' : 'Collection historique';
    el('[data-state]').textContent = known ? 'Œuvre découverte' : 'Emplacement à compléter';
    el('h3').textContent = known ? entry.name : 'Pièce inconnue';
    el('p').textContent = known ? entry.cartel ?? entry.description
      : 'Approche-toi de son socle dans le parc et choisis « Découvrir » pour ouvrir cette fiche.';
    void showPicture(known ? selected : null);
    el('[data-mystery]').hidden = known;
  }

  function showEra(future, preferred) {
    const list = catalog.entries.filter(entry => Boolean(entry.fiction) === future);
    for (const tab of eraButtons) tab.setAttribute('aria-pressed', String((tab.dataset.era === 'future') === future));
    const rows = list.map(entry => {
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.id = entry.id;
      const year = document.createElement('time');
      year.textContent = entry.reference_year;
      const label = document.createElement('span');
      label.textContent = catalog.seen.has(entry.id) ? entry.name : 'À découvrir';
      row.append(year, label);
      return row;
    });
    nav.replaceChildren(...rows);
    if (!list.length) return;
    select(list.find(entry => entry.id === preferred) ?? list.find(entry => catalog.seen.has(entry.id)) ?? list[0]);
    nav.querySelector('[aria-pressed="true"]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function open() {
    if (!canOpen() || document.querySelector('dialog[open]')) return;
    catalog = getCatalog();
    if (!catalog.entries.length) return;
    const initial = catalog.entries.find(entry => entry.id === selected)
      ?? catalog.entries.findLast(entry => catalog.seen.has(entry.id)) ?? catalog.target ?? catalog.entries[0];
    const count = catalog.entries.filter(entry => catalog.seen.has(entry.id)).length;
    el('[data-count]').textContent = count + ' / ' + catalog.entries.length + ' découvertes';
    dialog.showModal();
    showEra(Boolean(initial.fiction), initial.id);
    lockInput(true);
  }

  function close() {
    if (!dialog.open) return;
    void showPicture(null);
    dialog.close();
    lockInput(false);
    button.focus({ preventScroll: true });
  }
  nav.addEventListener('click', event => {
    const row = event.target.closest('button');
    if (row) select(catalog.entries.find(entry => entry.id === row.dataset.id));
  });
  for (const tab of eraButtons) tab.addEventListener('click', () => showEra(tab.dataset.era === 'future'));
  button.addEventListener('click', open);
  el('.collection-close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  return { open, close, dispose() { close(); button.remove(); dialog.remove(); } };
}
