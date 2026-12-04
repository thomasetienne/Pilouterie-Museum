import { ARCADES, nouveauCombo, tirerArcade } from "./arcade-rules.js";
import { piecesCasino, STOCK_CASINO } from "./pieces.js";

function element(tag, texte, classe) {
  const node = document.createElement(tag);
  if (texte) node.textContent = texte;
  if (classe) node.className = classe;
  return node;
}

function touche(libelle, raccourci, ariaShortcut, action) {
  const button = element("button", "", "casino-touche");
  const cap = element("kbd", raccourci);
  cap.setAttribute("aria-hidden", "true");
  button.type = "button";
  button.setAttribute("aria-keyshortcuts", ariaShortcut);
  button.append(cap, element("span", libelle));
  button.addEventListener("click", action);
  return button;
}

function libeller(button, libelle) {
  button.lastElementChild.textContent = libelle;
}

export function monter(conteneur, { station, ecran, fermer }) {
  const jeu = ARCADES.find(entry => entry.id === station);
  if (!jeu) throw new RangeError("Borne inconnue");
  const dialogue = conteneur.closest("dialog");
  const fermerEntete = dialogue.querySelector(".defis-fermer");
  if (fermerEntete) fermerEntete.hidden = true;
  if (!document.querySelector("link[data-casino-arcade]")) {
    const css = element("link");
    css.rel = "stylesheet";
    css.href = "/src/defis/casino/arcade.css";
    css.dataset.casinoArcade = "";
    document.head.append(css);
  }

  let mise = piecesCasino.solde() > 0 ? 1 : 0;
  let choix = 0;
  let combo = nouveauCombo();
  let resultatAffiche = false;
  let attente = null;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  const controle = element("section", "", "casino-arcade");
  controle.style.setProperty("--borne-accent", jeu.accent);
  const statut = element("p", "", "casino-arcade-sr");
  statut.setAttribute("role", "status");
  const consignes = element("p", jeu.rules, "casino-arcade-sr");
  const infos = element("p", "", "casino-arcade-info");
  const question = element("strong", jeu.question);
  const pari = element("span");
  infos.append(question, pari);

  const choixGroupe = element("div", "", "casino-arcade-choix");
  choixGroupe.setAttribute("role", "group");
  choixGroupe.setAttribute("aria-label", "Votre pari");
  const options = jeu.options.map((label, index) => {
    const node = touche(label, index === 0 ? "←" : "→", index === 0 ? "ArrowLeft" : "ArrowRight",
      () => selectionner(index));
    choixGroupe.append(node);
    return node;
  });

  const miser = touche("", "M", "M", basculerMise);
  miser.classList.add("casino-arcade-mise");
  const lancer = touche(jeu.action, "Espace", "Space", jouer);
  lancer.classList.add("casino-arcade-lancer");
  const quitter = touche("Quitter", "Échap", "Escape", fermer);
  quitter.classList.add("casino-arcade-quitter");

  controle.append(infos);
  if (options.length) controle.append(choixGroupe);
  controle.append(lancer, miser, quitter, statut, consignes);
  conteneur.replaceChildren(controle);

  function actualiser() {
    const bloquee = attente !== null;
    const solde = piecesCasino.solde();
    ecran?.solde(solde);
    if (solde === 0) mise = 0;
    const labels = station === "high-low" ? jeu.options.map(label => `${label} que ×${combo}`) : jeu.options;
    for (const [i, node] of options.entries()) {
      libeller(node, labels[i]);
      node.setAttribute("aria-pressed", String(i === choix));
      node.setAttribute("aria-disabled", String(bloquee));
    }
    pari.textContent = bloquee ? "Tirage en cours…" : options.length
      ? `${resultatAffiche ? "Prochain pari" : "Votre pari"} · ${labels[choix]}`
      : "×0 perdu · ×1 rendu · ×3 triplé";
    libeller(miser, solde === 0 ? `Reprendre ${STOCK_CASINO} pièces` : mise ? "1 pièce" : "Gratuit");
    miser.setAttribute("aria-label", solde === 0 ? `Reprendre ${STOCK_CASINO} pièces`
      : mise ? "Mise de 1 pièce. Jouer gratuitement" : "Partie gratuite. Miser 1 pièce");
    miser.setAttribute("aria-disabled", String(bloquee));
    lancer.setAttribute("aria-disabled", String(bloquee));
  }

  function basculerMise() {
    if (attente !== null) return;
    if (piecesCasino.solde() === 0) {
      mise = 1;
      piecesCasino.recharger();
    } else mise = 1 - mise;
    statut.textContent = mise ? "Mise de 1 pièce" : "Partie gratuite";
    actualiser();
  }

  function afficherDepart() {
    statut.textContent = station === "high-low" ? `Combo de départ ×${combo}` : "";
    ecran?.afficher({ choix, combo });
  }

  function selectionner(index) {
    if (attente !== null || !options.length) return;
    choix = index;
    resultatAffiche = false;
    ecran?.appuyer(index === 0 ? "gauche" : "droite");
    ecran?.afficher({ choix, combo });
    statut.textContent = station === "high-low" ? `Pari · ${jeu.options[choix]} que ×${combo}` : `Pari · ${jeu.options[choix]}`;
    actualiser();
  }

  function jouer() {
    if (attente !== null) return;
    ecran?.appuyer("jouer");
    const result = tirerArcade(station, choix, combo);
    const engagement = mise;
    const miseReelle = piecesCasino.regler(engagement, result.multiplicateur) ? engagement : 0;
    const net = miseReelle * (result.multiplicateur - 1);
    const bilan = miseReelle ? (net === 0 ? "Mise rendue" : `${net > 0 ? "+" : "−"}${Math.abs(net)} pièce${Math.abs(net) === 1 ? "" : "s"}`)
      : `×${result.multiplicateur} · Partie gratuite`;
    const detail = station === "deck-flip" ? jeu.options[result.cote]
      : station === "curb-drop" ? `Case ${result.caseIndex + 1} · ×${result.multiplicateur}`
        : `Combo ×${result.combo}`;
    const message = `${detail} · ${bilan}`;
    const duration = reduit.matches ? 0 : station === "curb-drop" ? 1140 : 810;
    ecran?.afficher({ result, choix, combo, duration, message });
    statut.textContent = duration ? "Manche en cours…" : message;

    function terminer() {
      attente = null;
      resultatAffiche = true;
      if (station === "high-low") combo = result.combo > 1 && result.combo < 6 ? result.combo : nouveauCombo();
      statut.textContent = message;
      actualiser();
    }

    if (duration) {
      attente = setTimeout(terminer, duration);
      actualiser();
    } else terminer();
  }

  function clavierBorne(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.repeat && event.key === "Enter") event.preventDefault();
    const espace = event.code === "Space" || event.key === " ";
    const miseClavier = event.key.toLowerCase() === "m";
    const gauche = event.key === "ArrowLeft" || event.code === "KeyA";
    const droite = event.key === "ArrowRight" || event.code === "KeyD";
    const direction = options.length && (gauche || droite);
    if (!espace && !miseClavier && !direction) return;
    event.preventDefault();
    if (event.repeat) return;
    if (espace) jouer();
    else if (miseClavier) basculerMise();
    else selectionner(gauche ? 0 : 1);
  }
  dialogue.addEventListener("keydown", clavierBorne);
  const stop = piecesCasino.ecouter(actualiser);
  afficherDepart();
  actualiser();
  lancer.focus();
  return () => {
    clearTimeout(attente);
    stop();
    ecran?.solde(null);
    dialogue.removeEventListener("keydown", clavierBorne);
  };
}
