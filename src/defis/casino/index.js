// Le Casino du Temps : on ne mise que du savoir.
// Jeux : « Vrai ou Futur ? », roulette des époques, booster de cartes, quiz pour regagner des jetons.
// IA classique (TF-IDF + profil) dans ./ia.js, règles et cotes dans ./jeu.js, sons dans ./sons.js.

import { musee } from "../../data/musee-catalogue.js";
import { construireIndex, choisirCarte, nomBatiment, profilVide, statsParBatiment, visitePersonnalisee } from "./ia.js";
import {
  BONUS_JACKPOT,
  COTE_ROULETTE,
  GAIN_QUIZ,
  PERIODES,
  PRIX_BOOSTER,
  composition,
  evaluerPari,
  indiceCarte,
  paiement,
  probaDansBooster,
  questionsQuiz,
  secteurs,
  tirerBooster,
  tirerQuestion,
  tirerSecteur,
} from "./jeu.js";
import { sons } from "./sons.js";
import { etiquetteSecteur, ROUE_TEINTES } from "./roulette-style.js";

const CLE = "pilouterie.casino";
const BIENVENUE = 10;
const SYMBOLE = "/assets/ui/casino/pilou-croupier.png";
const ID_JACKPOT = musee.exposition.find((e) => e.year === 2046)?.id;

let index = null; // construit une seule fois, à la première ouverture

// ---------- État persistant (local au navigateur) ----------

function lireEtat() {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? "null");
    if (brut && typeof brut === "object") {
      return {
        profil: { ...profilVide(), ...brut.profil },
        bienvenue: Boolean(brut.bienvenue),
        recentes: Array.isArray(brut.recentes) ? brut.recentes : [],
        questions: Array.isArray(brut.questions) ? brut.questions : [],
        roulette: Number.isInteger(brut.roulette?.i) && brut.roulette.i >= 0 && brut.roulette.i < 12
          ? brut.roulette : null,
      };
    }
  } catch {
    // Stockage illisible : nouveau profil.
  }
  return { profil: profilVide(), bienvenue: false, recentes: [], questions: [], roulette: null };
}

// ---------- Petits outils DOM ----------

function h(tag, attrs = {}, ...enfants) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const e of enfants.flat()) if (e != null && e !== false) el.append(e);
  return el;
}

const pourcent = (p) => `${Math.round(p * 100)} %`;
const fois = (c) => `×${c.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
const signe = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const pluriel = (n, mot) => `${n} ${mot}${Math.abs(n) > 1 ? "s" : ""}`;

function indiceDom(expo) {
  return indiceCarte(expo).map((s) =>
    s.masque
      ? h("span", { class: "casino-masque" }, h("span", { "aria-hidden": "true", text: "????" }), h("span", { class: "casino-sr", text: "année cachée" }))
      : s.texte,
  );
}

function badgePeriode(expo) {
  return h("span", {
    class: `casino-badge casino-badge-${expo.period}`,
    text: expo.period === "history" ? "RÉEL · sourcé" : "FICTION · futur imaginé",
  });
}

/** Fiche complète : révélée après un pari, dans la visite ou la collection. */
function ficheComplete(expo, { niveauTitre = "h4", idTitre } = {}) {
  const sources =
    expo.period === "history" && expo.sources?.length
      ? h(
          "div",
          { class: "casino-sources" },
          h("p", { class: "casino-etiquette", text: `Sources (${expo.sources.length}) :` }),
          h(
            "ul",
            {},
            expo.sources.map((s) =>
              h(
                "li",
                {},
                h("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", text: s.title }),
                ` (${s.publisher}, s'ouvre dans un nouvel onglet)`,
              ),
            ),
          ),
        )
      : h(
          "p",
          { class: "casino-fiction" },
          h("strong", { text: "FICTION. " }),
          "Ce futur est un scénario imaginé : aucune source ne peut le prouver. Il sert à se demander quel avenir on veut construire.",
        );
  return h(
    "div",
    { class: "casino-fiche" },
    h(niveauTitre, { id: idTitre, tabindex: idTitre ? "-1" : null }, `${expo.title} `, badgePeriode(expo)),
    h("p", { class: "casino-meta", text: `${nomBatiment(expo.buildingId)} · ${expo.year}` }),
    h("p", { text: expo.summary }),
    h("p", { text: expo.details }),
    h(
      "dl",
      { class: "casino-dl" },
      h("dt", { text: "Le problème" }),
      h("dd", { text: expo.problem }),
      h("dt", { text: "L'impact" }),
      h("dd", { text: expo.impact }),
      h("dt", { text: "Les limites" }),
      h("dd", { text: expo.limits }),
      h("dt", { text: "À votre tour" }),
      h("dd", { text: expo.action }),
    ),
    sources,
  );
}

function chargerStyle() {
  if (document.querySelector('link[data-casino-style]')) return;
  document.head.append(h("link", { rel: "stylesheet", href: "/src/defis/casino/casino.css", "data-casino-style": "" }));
}

// ---------- Montage ----------

// Une station ouvre directement la table correspondante.
export async function monter(conteneur, { jetons, station = null, animerRoulette }) {
  chargerStyle();
  index ??= construireIndex(musee.exposition);
  const etat = lireEtat();
  const profil = etat.profil;
  const sauver = () => {
    try {
      localStorage.setItem(CLE, JSON.stringify(etat));
    } catch {
      // La partie continue en mémoire.
    }
  };
  const marquerVu = (id) => {
    profil.vus[id] = (profil.vus[id] ?? 0) + 1;
    sauver();
  };

  // --- Croupier, sons, jeu responsable ---
  const bulle = h("p", { class: "casino-bulle" });
  const dire = (texte) => (bulle.textContent = texte);
  const boutonSons = h("button", {
    type: "button",
    class: "casino-sons",
    "aria-pressed": String(sons.actifs()),
    onclick: () => {
      const actifs = sons.basculer();
      boutonSons.setAttribute("aria-pressed", String(actifs));
      boutonSons.textContent = actifs ? "Sons : activés" : "Sons : coupés";
    },
    text: sons.actifs() ? "Sons : activés" : "Sons : coupés",
  });

  const entete = h(
    "div",
    { class: "casino-entete" },
    h("img", { src: SYMBOLE, alt: "Pilou, le robot croupier", class: "casino-croupier", width: "72", height: "80" }),
    h("div", { class: "casino-entete-texte" }, h("p", { class: "casino-nom", text: "Pilou · croupier" }), bulle),
    boutonSons,
  );
  const responsable = h(
    "p",
    { class: "casino-responsable" },
    "Jetons de mémoire · Aucun argent réel",
  );

  // --- Onglets ---
  const onglets = [
    ["vf", "Vrai ou Futur ?"],
    ["roulette", "Roulette"],
    ["booster", "Boosters"],
    ["quiz", "Quiz"],
    ["profil", "Profil"],
  ];
  const tablist = h("div", { role: "tablist", "aria-label": "Jeux du Casino du Temps", class: "casino-onglets" });
  const panneaux = {};
  const boutonsOnglets = {};
  const afficheurs = {};
  function activer(cle, focus = false) {
    for (const [k] of onglets) {
      const actif = k === cle;
      boutonsOnglets[k].setAttribute("aria-selected", String(actif));
      boutonsOnglets[k].tabIndex = actif ? 0 : -1;
      panneaux[k].hidden = !actif;
    }
    afficheurs[cle]?.();
    if (focus) boutonsOnglets[cle].focus();
  }
  onglets.forEach(([cle, libelle], i) => {
    boutonsOnglets[cle] = h("button", {
      type: "button",
      role: "tab",
      id: `casino-onglet-${cle}`,
      "aria-controls": `casino-panneau-${cle}`,
      text: libelle,
      onclick: () => activer(cle),
      onkeydown: (e) => {
        const n = onglets.length;
        const cible =
          e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
        if (cible == null) return;
        e.preventDefault();
        activer(onglets[cible][0], true);
      },
    });
    tablist.append(boutonsOnglets[cle]);
    panneaux[cle] = h("section", {
      role: "tabpanel",
      id: `casino-panneau-${cle}`,
      "aria-labelledby": `casino-onglet-${cle}`,
      class: `casino-panneau casino-panneau-${cle}`,
      tabindex: "0",
    });
  });

  // =====================================================================
  // 1. Vrai ou Futur ?
  // =====================================================================
  const sabot = composition(musee.exposition);
  let carte = null;
  let raison = "";
  let indiceAnnee = false;
  let mise = 1;
  const vf = panneaux.vf;

  const vfCarte = h("div", { class: "casino-carte" });
  const vfCotes = h("div", { class: "casino-cotes" });
  const vfMises = h("fieldset", { class: "casino-mises" });
  const vfPotentiel = h("p", { class: "casino-potentiel" });
  const vfZero = h("div", { class: "casino-zero" });
  const btnReel = h("button", { type: "button", class: "casino-pari casino-pari-history", text: PERIODES.history.long, onclick: () => parier("history") });
  const btnFutur = h("button", { type: "button", class: "casino-pari casino-pari-future", text: PERIODES.future.long, onclick: () => parier("future") });
  const vfStatut = h("p", { role: "status", class: "casino-statut" });
  const vfResultat = h("div", { class: "casino-resultat" });

  const vfParis = h("div", { class: "casino-paris", role: "group", "aria-label": "Votre pari" }, btnReel, btnFutur);
  vf.append(
    h("p", { class: "casino-intro" }, "Vrai ou inventé ? Lisez l’indice, choisissez votre réponse puis découvrez la fiche."),
    h("div", { class: "casino-table" }, vfCarte,
      h("div", { class: "casino-poste" }, vfZero, vfMises, vfParis, vfPotentiel)),
    vfStatut,
    vfResultat,
    h("details", { class: "casino-details" },
      h("summary", { text: "Comment votre cote est estimée" }), vfCotes),
  );

  function evaluation() {
    return evaluerPari(index, profil, carte, { indiceAnnee });
  }

  function dessinerCotes() {
    const ev = evaluation();
    const { reel, futur, total } = sabot;
    const essais = ev.stats.essais;
    vfCotes.replaceChildren(

      h(
        "ul",
        {},
        h("li", {}, `Dans le sabot : ${reel} fiches réelles et ${futur} imaginées sur ${total}, soit ${pourcent(reel / total)} de chances au hasard.`),
        h(
          "li",
          {},
          indiceAnnee
            ? "Avec l'année affichée, la réponse est certaine : 100 %."
            : `Vos chances estimées sur le thème ${ev.theme} : ${pourcent(ev.p)} (${essais ? `${ev.stats.reussis} bonne(s) réponse(s) sur ${essais}` : "aucun essai encore"}).`,
        ),
        h(
          "li",
          {},
          h("strong", { text: `Cote : ${fois(ev.cote)}` }),
          indiceAnnee ? ", vous récupérez votre mise si vous répondez juste." : ". Le paiement est arrondi au jeton entier. Le montant indiqué avant le pari est celui versé.",
        ),
      ),
    );
  }

  function dessinerMises() {
    const solde = jetons.solde();
    const options = [
      [0, "0 (pour le plaisir)"],
      [1, "1 jeton"],
      [2, "2 jetons"],
      [5, "5 jetons"],
    ];
    if (solde > 0 && ![1, 2, 5].includes(solde)) options.push([solde, `All in : ${pluriel(solde, "jeton")}`]);
    // Mise devenue impossible ou absente des choix (solde changé) : on revient à 1, ou 0 sans jetons.
    if (mise > solde || !options.some(([v]) => v === mise)) mise = Math.min(1, solde);
    vfMises.replaceChildren(h("legend", { text: "Votre mise" }));
    for (const [valeur, libelle] of options) {
      const dispo = valeur <= solde;
      const radio = h("input", {
        type: "radio",
        name: "casino-mise",
        value: String(valeur),
        disabled: !dispo,
        onchange: () => {
          mise = valeur;
          dessinerPotentiel();
          sons.jouer("jeton");
        },
      });
      radio.checked = valeur === mise;
      vfMises.append(h("label", { class: dispo ? "" : "casino-indispo" }, radio, ` ${libelle}${dispo ? "" : " (solde insuffisant)"}`));
    }
    vfZero.replaceChildren();
    if (solde === 0) {
      vfZero.append(
        h(
          "p",
          {},
          "Plus de jetons ? Aucun souci : vous pouvez jouer avec une mise de 0, ou répondre au quiz du musée pour en regagner ",
          `(${signe(GAIN_QUIZ)} par bonne réponse). `,
          h("button", { type: "button", text: "Aller au quiz", onclick: () => activer("quiz", true) }),
        ),
      );
    }
    dessinerPotentiel();
  }

  function dessinerPotentiel() {
    const { total, net } = paiement(mise, evaluation().cote);
    vfPotentiel.textContent =
      mise === 0
        ? "Mise de 0 : on joue pour apprendre, sans gain ni perte."
        : `Si vous avez raison : vous recevez ${total} (gain net ${signe(net)}). Si vous vous trompez : ${signe(-mise)}.`;
  }

  function nouvelleCarte() {
    const choix = choisirCarte(index, profil, { recentes: etat.recentes });
    carte = choix.expo;
    raison = choix.raison;
    indiceAnnee = false;
    etat.recentes = [...etat.recentes, carte.id].slice(-12);
    sauver();
    vfStatut.textContent = "";
    delete vfCarte.dataset.issue;
    vfResultat.replaceChildren();
    btnReel.disabled = false;
    btnFutur.disabled = false;
    const btnAnnee = h("button", {
      type: "button",
      class: "casino-lien",
      text: "Révéler l’année · cote ×1",
      onclick: () => {
        indiceAnnee = true;
        annee.replaceChildren(`Année : ${carte.year}`);
        dessinerCotes();
        dessinerPotentiel();
        dire("L'année trahit souvent la période. Avec elle, plus de suspense : la cote tombe à 1.");
        btnReel.focus();
      },
    });
    const annee = h("p", { class: "casino-annee" }, "Année : cachée. ", btnAnnee);
    vfCarte.replaceChildren(
      h("p", { class: "casino-meta", text: `Bâtiment ${nomBatiment(carte.buildingId)}` }),
      h("h3", { class: "casino-titre-carte", text: carte.title }),
      h("p", { class: "casino-indice" }, indiceDom(carte)),
      annee,
      h("p", { class: "casino-raison" }, h("strong", { text: "Pourquoi cette carte ? " }), raison),
    );
    dessinerCotes();
    dessinerMises();
  }

  function parier(choix) {
    if (!carte || btnReel.disabled) return;
    const ev = evaluation();
    let miseReelle = mise;
    if (miseReelle > 0 && !jetons.depenser(miseReelle, `Casino : pari sur « ${carte.title} »`)) miseReelle = 0;
    btnReel.disabled = true;
    btnFutur.disabled = true;
    const juste = choix === carte.period;
    const { total, net } = paiement(miseReelle, ev.cote);
    if (juste) {
      profil.reussis[carte.id] = (profil.reussis[carte.id] ?? 0) + 1;
      profil.serie += 1;
      if (total > 0) jetons.gagner(total, `Casino : pari gagné sur « ${carte.title} »`);
    } else {
      profil.rates[carte.id] = (profil.rates[carte.id] ?? 0) + 1;
      profil.serie = 0;
    }
    profil.vus[carte.id] = (profil.vus[carte.id] ?? 0) + 1;
    sauver();
    sons.jouer(juste ? "gain" : "perte");

    const nature = carte.period === "history" ? "une réussite réelle, sourcée" : "un futur imaginé, une fiction";
    const bilan = miseReelle === 0 ? "Mise de 0, solde inchangé." : juste ? `${signe(net)} jeton(s) net.` : `${signe(-miseReelle)} jeton(s).`;
    vfStatut.textContent = `${juste ? "✓ Bien vu !" : "✗ Raté."} C'était ${nature} (${carte.year}). ${bilan}`;
    vfStatut.dataset.issue = juste ? "gagne" : "perdu";
    vfCarte.dataset.issue = vfStatut.dataset.issue;

    if (juste && profil.serie > 0 && profil.serie % 3 === 0) dire(`Série de ${profil.serie} ! Vous lisez le temps comme un livre ouvert.`);
    else if (juste) dire(carte.period === "history" ? "Date précise, institution nommée, source consultable : les indices du réel." : "Bien flairé : « dans ce scénario », c'est le futur qui parle.");
    else dire(carte.period === "history" ? "Celle-ci a vraiment eu lieu. Regardez ses sources." : "Celle-ci n'existe pas encore. Peut-être un jour ?");

    const dejaAime = profil.aimes.includes(carte.id);
    const id = carte.id;
    const btnAime = h("button", {
      type: "button",
      "aria-pressed": String(dejaAime),
      text: dejaAime ? "Vous aimez cette fiche" : "J'aime cette fiche",
      onclick: () => {
        const i = profil.aimes.indexOf(id);
        if (i >= 0) profil.aimes.splice(i, 1);
        else profil.aimes.push(id);
        sauver();
        const aime = profil.aimes.includes(id);
        btnAime.setAttribute("aria-pressed", String(aime));
        btnAime.textContent = aime ? "Vous aimez cette fiche" : "J'aime cette fiche";
      },
    });
    vfResultat.replaceChildren(
      ficheComplete(carte, { niveauTitre: "h3", idTitre: "casino-fiche-revelee" }),
      h(
        "div",
        { class: "casino-actions" },
        btnAime,
        h("button", { type: "button", class: "casino-principal", text: "Carte suivante", onclick: () => { nouvelleCarte(); btnReel.focus(); } }),
      ),
    );
    vfResultat.querySelector("#casino-fiche-revelee").focus();
  }

  afficheurs.vf = () => {
    if (!carte) nouvelleCarte();
    else {
      dessinerCotes();
      dessinerMises();
    }
  };

  // =====================================================================
  // 2. Roulette des époques
  // =====================================================================
  const liste = secteurs();
  const roulette = panneaux.roulette;
  const roue = h(
    "div",
    {
      class: "casino-roue",
      "aria-hidden": "true",
      style: `--secteurs:${ROUE_TEINTES.map((color, i) => `${color} ${i * 30}deg ${(i + 1) * 30}deg`).join(",")}`,
    },
    liste.map((_, i) =>
      h(
        "span",
        { class: "casino-roue-case", style: `--angle:${i * 30 + 15}deg` },
        h("span", { text: etiquetteSecteur(i) }),
      ),
    ),
  );
  const pointeur = h("div", { class: "casino-pointeur", "aria-hidden": "true" });
  const selectPari = h(
    "select",
    { id: "casino-pari-roulette" },
    h("option", { value: "", text: "Aucun pari : tirage gratuit" }),
    liste.map((s, i) => h("option", { value: String(i), text: `${s.nom} (1 jeton)` })),
  );
  const btnLancer = h("button", { type: "button", class: "casino-principal", text: "Lancer la roulette", onclick: () => lancer() });
  const rouStatut = h("p", { role: "status", class: "casino-statut" });
  const rouVisite = h("div", { class: "casino-visite" });
  let rotation = 0;
  let minuterie = null;

  roulette.append(
    h("p", { class: "casino-intro" }, "Faites tourner la roue pour tirer un thème. Pilou vous propose trois fiches à explorer."),
    h("div", { class: "casino-table casino-table-roulette" },
      h("div", { class: "casino-roue-cadre" }, pointeur, roue),
      h("div", { class: "casino-poste casino-roue-controle" },
        h("label", { for: "casino-pari-roulette", text: "Parier sur un secteur" }),
        selectPari,
        h("p", { class: "casino-petit", text: `Pari facultatif. 1 chance sur 12 de gagner ${COTE_ROULETTE} jetons pour 1 misé.` }),
        btnLancer,
        rouStatut)),
    rouVisite,
  );

  function lancer() {
    if (btnLancer.disabled) return;
    const pari = selectPari.value === "" ? null : Number(selectPari.value);
    let paye = false;
    if (pari != null) {
      paye = jetons.depenser(1, "Casino : pari sur la roulette");
      if (!paye) dire("Pas de jeton pour ce pari : le tirage reste gratuit. Le quiz vous en rend vite.");
    }
    const { index: i, secteur } = tirerSecteur();
    const gagnant = paye && pari === i;
    if (gagnant) jetons.gagner(COTE_ROULETTE, "Casino : plein gagnant à la roulette");
    etat.roulette = { i, pari, paye, gagnant };
    sauver();
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const cible = i * 30 + 15;
    rotation = rotation - (((rotation % 360) + 360) % 360) + 360 * (reduit ? 1 : 5) + (360 - cible);
    roue.style.setProperty("--rotation", `${rotation}deg`);
    btnLancer.disabled = true;
    rouStatut.textContent = reduit ? "" : "La roulette tourne…";
    rouVisite.replaceChildren();
    const duree = reduit ? 0 : 1750;
    animerRoulette?.(i, duree);
    if (!reduit) {
      let t = 0;
      const tic = setInterval(() => {
        t += 1;
        if (t < 16) sons.jouer("tic");
      }, 100);
      minuterie = { tic };
    }
    const fin = setTimeout(() => {
      if (minuterie?.tic) clearInterval(minuterie.tic);
      minuterie = null;
      btnLancer.disabled = false;
      afficherVisite(secteur, etat.roulette, true);
    }, duree);
    minuterie = { ...(minuterie ?? {}), fin };
  }

  function afficherVisite(secteur, { pari, paye, gagnant }, jouerSon = false) {
    let message = `La bille s'arrête sur : ${secteur.nom}.`;
    if (pari != null && paye) {
      if (gagnant) {
        message += ` Plein gagnant : +${COTE_ROULETTE - 1} jetons nets !`;
        if (jouerSon) sons.jouer("jackpot");
      } else {
        message += " Votre pari ne sort pas (−1 jeton).";
        if (jouerSon) sons.jouer("perte");
      }
    } else {
      if (pari != null) message += " Pari non pris (solde insuffisant) : tirage gratuit.";
      if (jouerSon) sons.jouer("jeton");
    }
    rouStatut.textContent = message;
    const etapes = visitePersonnalisee(index, profil, secteur);
    rouVisite.replaceChildren(
      h("h3", { class: "casino-sous-titre", id: "casino-visite-titre", tabindex: "-1", text: `Votre visite : ${secteur.nom}` }),
      h(
        "ol",
        {},
        etapes.map(({ expo, raison: r }) => {
          const details = h(
            "details",
            {
              ontoggle: () => {
                if (details.open) marquerVu(expo.id);
              },
            },
            h("summary", { text: "Lire la fiche" }),
            ficheComplete(expo, { niveauTitre: "h5" }),
          );
          return h(
            "li",
            { class: "casino-etape" },
            h("h4", {}, `${expo.title} `, badgePeriode(expo)),
            h("p", { class: "casino-meta", text: `${nomBatiment(expo.buildingId)} · ${expo.year}` }),
            h("p", { class: "casino-raison" }, h("strong", { text: "Pourquoi ? " }), r),
            details,
          );
        }),
      ),
      h("p", { class: "casino-petit", text: "Astuce : ouvrez et aimez des fiches, la prochaine visite s'en inspirera." }),
    );
    dire(`${secteur.nom} ! Trois fiches pour vous, de la plus proche de vos goûts aux plus surprenantes.`);
    if (jouerSon) rouVisite.querySelector("#casino-visite-titre").focus();
  }

  afficheurs.roulette = () => {
    if (!etat.roulette || minuterie || rouVisite.childElementCount) return;
    const { i } = etat.roulette;
    rotation = 360 - (i * 30 + 15);
    roue.style.setProperty("--rotation", `${rotation}deg`);
    animerRoulette?.(i, 0);
    afficherVisite(liste[i], etat.roulette);
  };

  // =====================================================================
  // 3. Booster de cartes
  // =====================================================================
  const booster = panneaux.booster;
  const boCotes = h("p", { class: "casino-petit" });
  const boStatut = h("p", { role: "status", class: "casino-statut" });
  const boTirage = h("div", { class: "casino-tirage" });
  const boCollection = h("div", { class: "casino-collection" });
  const btnBooster = h("button", { type: "button", class: "casino-principal", text: `Ouvrir un booster (${PRIX_BOOSTER} jetons)`, onclick: () => ouvrirBooster() });
  booster.append(
    h(
      "p",
      { class: "casino-intro" },
      `Ouvrez un paquet de 3 cartes. Pilou favorise les thèmes à découvrir et les cartes manquantes. La carte 2046 rapporte ${BONUS_JACKPOT} jetons.`,
    ),
    h("div", { class: "casino-ouvrir-paquet" }, btnBooster, boCotes),
    boStatut,
    boTirage,
    boCollection,
  );

  function dessinerCollection() {
    const possedees = musee.exposition.filter((e) => (profil.collection[e.id] ?? 0) > 0).length;
    boCotes.textContent = ID_JACKPOT ? `Chance de jackpot 2046 dans le prochain booster : ${pourcent(probaDansBooster(musee.exposition, profil, ID_JACKPOT))} (calcul exact).` : "";
    boCollection.replaceChildren(
      h("h3", { class: "casino-sous-titre", text: `Votre collection : ${possedees} / ${musee.exposition.length}` }),
      h(
        "div",
        { class: "casino-grille" },
        ["energie", "sante", "biodiversite", "espace", "informatique", "societe"].map((b) => {
          const cartes = musee.exposition.filter((e) => e.buildingId === b);
          const n = cartes.filter((e) => profil.collection[e.id]).length;
          return h(
            "div",
            { class: "casino-collection-batiment" },
            h("h4", { text: `${nomBatiment(b)} (${n}/${cartes.length})` }),
            h(
              "ul",
              {},
              cartes.map((e) =>
                profil.collection[e.id]
                  ? h("li", {}, `${e.title} `, h("span", { class: "casino-petit", text: `(${e.period === "history" ? "réel" : "imaginé"}, ${e.year})` }))
                  : h("li", { class: "casino-manquante", text: "Carte manquante" }),
              ),
            ),
          );
        }),
      ),
    );
  }

  function ouvrirBooster() {
    if (!jetons.depenser(PRIX_BOOSTER, "Casino : booster de cartes")) {
      boStatut.textContent = `Il faut ${PRIX_BOOSTER} jetons (vous en avez ${jetons.solde()}). Le quiz et « Vrai ou Futur ? » en rapportent.`;
      dire("Pas assez de jetons ? Le savoir est la seule monnaie ici : direction le quiz.");
      return;
    }
    const { cartes, jackpot } = tirerBooster(musee.exposition, profil);
    const nouvelles = cartes.filter((c) => !profil.collection[c.id]);
    for (const c of cartes) profil.collection[c.id] = (profil.collection[c.id] ?? 0) + 1;
    sauver();
    if (jackpot) {
      jetons.gagner(BONUS_JACKPOT, "Casino : jackpot 2046");
      sons.jouer("jackpot");
      dire("JACKPOT 2046 ! L'année d'où je viens. Elle vous porte chance.");
    } else sons.jouer("gain");
    boStatut.textContent = `Trois cartes à retourner.${jackpot ? ` Jackpot 2046 : +${BONUS_JACKPOT} jetons !` : ""}`;
    const paquet = h("ul", { class: "casino-cartes" });
    for (const [i, carteBooster] of cartes.entries()) {
      const estNouvelle = nouvelles.includes(carteBooster);
      const carteVisible = h("div", { class: "casino-face-carte" },
        h("p", { class: "casino-meta", text: `${nomBatiment(carteBooster.buildingId)} · ${carteBooster.year}` }),
        h("p", { class: "casino-mini-titre", text: carteBooster.title }),
        badgePeriode(carteBooster),
        h("p", { class: estNouvelle ? "casino-nouvelle" : "casino-petit", text: estNouvelle ? "Nouvelle carte" : "Doublon" }));
      const carte = h("details", { class: "casino-carte-expo" },
        h("summary", { text: `Carte ${i + 1} · Retourner` }), carteVisible);
      paquet.append(h("li", {
        class: `casino-mini-carte${carteBooster.year === 2046 ? " casino-jackpot" : ""}`,
        style: `--carte-index:${i}`,
      }, carte));
    }
    const tout = h("button", { type: "button", text: "Tout retourner", onclick: () => {
      for (const carte of paquet.querySelectorAll("details")) carte.open = true;
    } });
    boTirage.replaceChildren(paquet, tout);
    paquet.querySelector("summary").focus();
    dessinerCollection();
  }
  afficheurs.booster = dessinerCollection;

  // =====================================================================
  // 4. Quiz : regagner des jetons
  // =====================================================================
  const toutes = questionsQuiz(musee.quiz);
  const quiz = panneaux.quiz;
  const qZone = h("div", { class: "casino-quiz" });
  const qStatut = h("p", { role: "status", class: "casino-statut" });
  quiz.append(
    h("p", { class: "casino-intro" }, `Une bonne réponse rapporte ${GAIN_QUIZ} jetons.`),
    qZone,
    qStatut,
  );

  function poserQuestion() {
    const q = tirerQuestion(toutes, etat.questions);
    etat.questions = [...etat.questions, q.question].slice(-12);
    sauver();
    qStatut.textContent = "";
    const titre = h("h3", { class: "casino-sous-titre", id: "casino-question", tabindex: "-1", text: q.question });
    const choix = h(
      "div",
      { class: "casino-choix", role: "group", "aria-labelledby": "casino-question" },
      q.choices.map((texte, i) => h("button", { type: "button", text: texte, onclick: () => repondre(q, i, choix) })),
    );
    qZone.replaceChildren(h("p", { class: "casino-meta", text: `Bâtiment ${nomBatiment(q.buildingId)}` }), titre, choix);
  }

  function repondre(q, i, choix) {
    const boutons = [...choix.querySelectorAll("button")];
    boutons.forEach((b, j) => {
      b.disabled = true;
      if (j === q.answer) {
        b.dataset.issue = "gagne";
        b.append(" ✓ bonne réponse");
      } else if (j === i) {
        b.dataset.issue = "perdu";
        b.append(" ✗ votre choix");
      }
    });
    const juste = i === q.answer;
    if (juste) jetons.gagner(GAIN_QUIZ, "Casino : bonne réponse au quiz");
    sons.jouer(juste ? "gain" : "perte");
    qStatut.textContent = `${juste ? `✓ Exact : ${signe(GAIN_QUIZ)} jetons.` : "✗ Pas cette fois."} ${q.explanation}`;
    const suivante = h("button", { type: "button", class: "casino-principal", text: "Question suivante", onclick: () => { poserQuestion(); qZone.querySelector("#casino-question").focus(); } });
    const retour = h("button", { type: "button", text: "Retour à « Vrai ou Futur ? »", onclick: () => activer("vf", true) });
    qZone.append(h("div", { class: "casino-actions" }, suivante, retour));
    suivante.focus();
  }
  afficheurs.quiz = () => {
    if (!qZone.childElementCount) poserQuestion();
  };

  // =====================================================================
  // 5. Profil et IA
  // =====================================================================
  const prof = panneaux.profil;
  function dessinerProfil() {
    const stats = statsParBatiment(profil, index);
    const ligne = (b) => {
      const s = stats[b];
      const ev = evaluerPari(index, profil, musee.exposition.find((e) => e.buildingId === b));
      return h(
        "tr",
        {},
        h("th", { scope: "row", text: nomBatiment(b) }),
        h("td", { text: String(s.essais) }),
        h("td", { text: String(s.reussis) }),
        h("td", { text: pourcent(ev.p) }),
        h("td", { text: fois(ev.cote) }),
      );
    };
    const aimees = profil.aimes.map((id) => index.parId.get(id)).filter(Boolean);
    let confirmer = false;
    const btnEffacer = h("button", {
      type: "button",
      text: "Effacer mon profil de jeu",
      onclick: () => {
        if (!confirmer) {
          confirmer = true;
          btnEffacer.textContent = "Confirmer l'effacement (les jetons sont conservés)";
          return;
        }
        Object.assign(profil, profilVide()); // même objet que etat.profil : la sauvegarde suit
        etat.recentes = [];
        sauver();
        carte = null;
        dessinerProfil();
        dire("Profil effacé. On repart de zéro, sans rancune.");
      },
    });
    prof.replaceChildren(
      h("h3", { class: "casino-sous-titre", text: "Vos statistiques par thème" }),
      h(
        "table",
        { class: "casino-table" },
        h("caption", { text: "Chances estimées et cotes actuelles de « Vrai ou Futur ? »" }),
        h("thead", {}, h("tr", {}, ["Thème", "Paris", "Bonnes réponses", "Chances estimées", "Cote"].map((t) => h("th", { scope: "col", text: t })))),
        h("tbody", {}, ["energie", "sante", "biodiversite", "espace", "informatique", "societe"].map(ligne)),
      ),
      h("h3", { class: "casino-sous-titre", text: "Fiches aimées" }),
      aimees.length ? h("ul", {}, aimees.map((e) => h("li", { text: e.title }))) : h("p", { text: "Aucune pour l'instant : utilisez « J'aime cette fiche » après un pari." }),
      h("h3", { class: "casino-sous-titre", text: "Comment fonctionne l'IA du croupier" }),
      h(
        "p",
        {},
        "C'est de l'intelligence artificielle classique, de la recherche d'information et de la recommandation, pas un grand modèle de langage. Tout tourne dans votre navigateur, sans réseau ni service payant, en quelques kilo-octets.",
      ),
      h(
        "ul",
        {},
        h("li", {}, h("strong", { text: "TF-IDF : " }), "chaque fiche devient un vecteur de mots pondérés : un mot compte d'autant plus qu'il est fréquent dans la fiche et rare dans le musée."),
        h("li", {}, h("strong", { text: "Similarité cosinus : " }), "deux fiches sont proches si leurs vecteurs pointent dans la même direction (mêmes mots importants)."),
        h("li", {}, h("strong", { text: "Profil : " }), "vos fiches aimées, vues et collectionnées forment un vecteur d'intérêts ; vos erreurs, un vecteur de faiblesses."),
        h(
          "li",
          {},
          h("strong", { text: "Difficulté adaptative : " }),
          "la prochaine carte favorise les thèmes où vous vous trompez et les fiches proches de vos erreurs. La cote suit : (réussites + 1) ÷ (essais + 2), donc un thème difficile paie davantage.",
        ),
        h("li", {}, h("strong", { text: "Explication : " }), "chaque proposition dit pourquoi, en citant la fiche la plus proche et les mots en commun."),
      ),
      h("p", { class: "casino-petit", text: "Vos données de jeu restent dans ce navigateur (stockage local)." }),
      btnEffacer,
    );
  }
  afficheurs.profil = dessinerProfil;

  // --- Assemblage ---
  conteneur.replaceChildren(
    h("div", { class: "casino" }, entete, responsable, tablist, onglets.map(([k]) => panneaux[k])),
  );

  if (!etat.bienvenue) {
    etat.bienvenue = true;
    sauver();
    jetons.gagner(BIENVENUE, "Casino : jetons de bienvenue");
    dire(`Bienvenue au Casino du Temps ! Voici ${BIENVENUE} jetons de mémoire, offerts par la maison. Faites vos jeux.`);
  } else {
    dire(jetons.solde() === 0 ? "Solde à zéro ? Misez 0 pour jouer, ou passez par le quiz pour regagner des jetons." : "Faites vos jeux ! Rien ne va plus… sauf votre curiosité.");
  }

  // Mises à jour quand le solde bouge (autres défis compris).
  const stopJetons = jetons.ecouter(() => {
    if (!panneaux.vf.hidden && carte && !btnReel.disabled) dessinerMises();
  });

  // Easter eggs clavier : taper 2046 (ou 777) dans le casino.
  let frappe = "";
  let pourboire = false;
  const surTouche = (e) => {
    if (e.target.closest?.("input, select, textarea")) return;
    if (!/^\d$/.test(e.key)) return;
    frappe = (frappe + e.key).slice(-4);
    if (frappe.endsWith("2046")) {
      sons.jouer("jackpot");
      if (!pourboire) {
        pourboire = true;
        jetons.gagner(1, "Casino : pourboire du croupier (2046)");
        dire("2046 ? C'est mon année ! Tenez, un jeton de pourboire. Chut.");
      } else dire("2046, toujours. J'en ai la nostalgie… du futur.");
    } else if (frappe.endsWith("777")) {
      dire("777 ? Ici, le jackpot c'est 2046. Les machines à sous, c'était avant.");
    }
  };
  conteneur.addEventListener("keydown", surTouche);

  const depart = onglets.some(([k]) => k === station) ? station : "vf";

  activer(depart);

  return () => {
    stopJetons();
    conteneur.removeEventListener("keydown", surTouche);
    if (minuterie?.tic) clearInterval(minuterie.tic);
    if (minuterie?.fin) clearTimeout(minuterie.fin);
    sons.fermer();
  };
}
