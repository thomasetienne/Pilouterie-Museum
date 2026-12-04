const photos = '/assets/ui/museum/guide/';
const stops = [
  { id: 'casino', name: 'Casino du Temps', image: 'La façade en briques et le rideau vert du casino',
    text: 'Entre avec Pilou. À pied, choisis une table ou l’une des trois bornes d’arcade.' },
  { id: 'wall', name: 'Mur des Archives', image: 'Le mur de briques tagué « Casse-moi »',
    text: 'Prends de l’élan et percute les briques. Le passage s’ouvre. La première casse rapporte cinq jetons.' },
  { id: 'shop', name: 'Atelier Decathlon', image: 'La devanture du shop et son comptoir ouvert sur le parc',
    text: 'Essaie une tenue chez le Robot couturier. Au rayon sport, trouve ta pointure de chaussettes ou ta taille de vélo gravel.' },
];

export function mountVisitorGuide({ overlay, touchControls, progress, lockInput, openMap, openCollection, replay }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pocket-button visitor-button';
  button.title = 'Tout savoir sur le skatepark';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-controls', 'guide-du-parc');
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<b aria-hidden="true">?</b><span aria-hidden="true">GUIDE</span>';
  overlay.append(button);

  const dialog = document.createElement('dialog');
  dialog.className = 'visitor-guide';
  dialog.id = 'guide-du-parc';
  dialog.lang = 'fr';
  dialog.setAttribute('aria-labelledby', 'visitor-title');
  document.body.append(dialog);

  function open() {
    if (document.querySelector('dialog[open]')) return;
    if (!dialog.firstElementChild) {
      dialog.innerHTML = `
        <header class="visitor-head"><h2 id="visitor-title">Tout savoir</h2>
          <button type="button" class="visitor-close" data-action="close" aria-label="Fermer le guide" autofocus>×</button></header>
        <div class="visitor-pages">
          <section class="visitor-mission">
            <div class="visitor-copy"><span class="visitor-date">2006 — 2046</span>
              <h3>Retrouve les 51 inventions</h3>
              <p>En revenant de 2046, Pilou a perdu sa caisse au-dessus du skatepark. Suis la <strong>flèche bleue</strong> jusqu’au prochain socle, puis ${touchControls ? 'touche « Découvrir »' : 'appuie sur Entrée'} pour inscrire l’œuvre dans ton carnet.</p>
              <button type="button" class="visitor-link" data-action="book">Mon carnet <span data-guide-progress></span> ↗</button>
            </div>
            <figure><img src="${photos}pilou.webp" alt="Pilou en tenue orange dans le skatepark">
              <figcaption>Pilou, gardien du musée</figcaption></figure>
          </section>
          <section class="visitor-stops"><h3>Les trois défis du parc</h3>
            <div class="visitor-grid">${stops.map(stop => `
              <article class="visitor-stop" data-stop="${stop.id}">
                <img src="${photos}${stop.id}.webp" width="480" height="234" alt="${stop.image}">
                <div><h4>${stop.name}</h4><p>${stop.text}</p>
                  <button type="button" data-map="${stop.id}" aria-label="Voir sur la carte · ${stop.name}">Voir sur la carte <span aria-hidden="true">↗</span></button>
                </div>
              </article>`).join('')}</div>
          </section>
          <details class="visitor-notes"><summary>Skate, quêtes et astuces</summary>
            <dl><dt>Sur ta planche</dt><dd>${touchControls ? 'Dirige-toi au joystick et touche à droite pour sauter.' : 'Roule avec les flèches et saute avec Espace.'} Enchaîne les figures et les grinds pour marquer des points.</dd>
            <dt>Dans le parc</dt><dd>Ouvre la liste des quêtes pour suivre les lettres P-I-L-O, les batteries, les balises, la livraison de café, le chrono de la plage et le défi du glacier. Le Robot des planches te laisse changer de skate.</dd>
            <dt>Dans le musée</dt><dd>Le carnet sépare les inventions historiques des fictions de Pilouterie à partir de 2026. La carte montre ta position et zoome sur toi. Un assistant connecté au musée via MCP peut aussi te guider vers une œuvre.</dd>
            <dt>Au casino</dt><dd>Joue au quiz, à la roulette, aux boosters ou à « Vrai ou Futur ? ». Chaque première découverte rapporte deux jetons pour les tables. Les bornes ont leur propre réserve de pièces. Utilise « Sortir du Casino » pour reprendre ta planche.</dd></dl>
            <button type="button" class="visitor-link" data-action="film">Revoir le message de Pilou ↗</button>
          </details>
        </div>`;
    }
    dialog.querySelector('[data-guide-progress]').textContent = progress();
    dialog.showModal();
    dialog.querySelector('.visitor-pages').scrollTop = 0;
    lockInput(true);
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    lockInput(false);
    if (restoreFocus) requestAnimationFrame(() => {
      if (button.isConnected && !document.querySelector('dialog[open]')) button.focus({ preventScroll: true });
    });
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    close(control.dataset.action === 'close');
    if (control.dataset.map) openMap(control.dataset.map);
    else if (control.dataset.action === 'book') openCollection();
    else if (control.dataset.action === 'film') replay(event);
  });
  button.addEventListener('click', open);
  return { close, dispose() { close(false); dialog.remove(); button.remove(); } };
}
