// Défi Decathlon « Description Produit Caméléon » : la boutique du musée, salle Sport & Skate.
// Une même page change de gabarit, de discours et de modules selon le produit (profils.js),
// selon le niveau du lecteur (débutant / expert) et en mode anti-surcharge.
// Contrat du socle : monter(conteneur, { jetons, fermer }) -> fonction de nettoyage.
import { PRODUITS, ORDRE, ACCESSOIRES, texteProduit, PROVENANCE } from "./produits.js";
import { profilDe, NIVEAUX } from "./profils.js";
import { analyserAvis, filtrerTrier, resumer, accessoiresSimilaires, THEMES, LABELS_SENTIMENT } from "./ia.js";
import { tailleChaussettes, grilleChaussettes, tailleVelo, grilleVelo, chargeVelo, largeurPlanche, GRILLE_PLANCHE, COEF_SELLE, RAPPORT_JAMBES, MARGE_LIMITE } from "./tailles.js";
import { ILLUSTRATIONS } from "./illustrations.js";
import { creerLecteur } from "./voix.js";

const CLE_PREFS = "pilouterie.boutique.prefs";
const CLE_RECOMPENSES = "pilouterie.boutique.recompenses";

const INTERCALAIRES = {
  chaussettes: { rayon: "Textile", titre: "RS 100", guide: "Choisir ma pointure" },
  velo: { rayon: "Gravel", titre: "GRVL AF", guide: "Trouver mon cadre" },
  planche: { rayon: "Skate", titre: "PILO-46", guide: "Choisir ma largeur" },
};

const SOURCES = {
  decathlon: "Donnée Decathlon",
  fiche: "Cité par la fiche",
  musee: "Ajout du musée",
  equipe: "Ajout du musée",
  analyse: "Analyse du musée",
  hypothese: "Hypothèse",
  imaginaire: "Produit imaginaire",
};

function lireStockage(cle, defaut) {
  try {
    return JSON.parse(localStorage.getItem(cle) ?? "null") ?? defaut;
  } catch {
    return defaut;
  }
}
function ecrireStockage(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Stockage indisponible : les préférences restent pour la session.
  }
}

/** Crée un élément. Les enfants texte passent par des nœuds texte : aucune injection HTML. */
function el(tag, attrs = {}, ...enfants) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
    else if (k === "dataset") Object.assign(n.dataset, v);
    else if (v === true) n.setAttribute(k, "");
    else n.setAttribute(k, String(v));
  }
  for (const e of enfants.flat(Infinity)) {
    if (e === null || e === undefined || e === false) continue;
    n.append(e instanceof Node ? e : document.createTextNode(String(e)));
  }
  return n;
}

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const nombreFr = new Intl.NumberFormat("fr-FR");

function pluriel(n, mot) {
  return `${n} ${mot}${n > 1 ? "s" : ""}`;
}

function tag(source, texte = SOURCES[source]) {
  return el("span", { class: "bq-tag", dataset: { source } }, texte);
}

function paragraphes(texte) {
  return String(texte ?? "")
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => el("p", {}, l));
}

function etoiles(note, sur = 5) {
  const pct = Math.max(0, Math.min(100, (note / sur) * 100));
  return el(
    "span",
    { class: "bq-etoiles", role: "img", "aria-label": `${nombreFr.format(note)} sur ${sur}` },
    el("span", { class: "bq-etoiles-fond", "aria-hidden": "true" }, "★★★★★"),
    el("span", { class: "bq-etoiles-plein", "aria-hidden": "true", style: `width:${pct}%` }, "★★★★★"),
  );
}

/** Texte d'un bloc tel qu'un lecteur d'écran le dirait : sans décor, images remplacées par leur nom. */
function texteAccessible(noeud) {
  if (!noeud.tagName) return noeud.textContent;
  if (noeud.getAttribute("aria-hidden") === "true" || /^(BUTTON|SELECT|INPUT|SVG|METER)$/i.test(noeud.tagName)) return "";
  if (noeud.getAttribute("role") === "img") return ` ${noeud.getAttribute("aria-label") ?? ""} `;
  // Un espace entre éléments voisins : « Positif » et « Confort » ne se collent pas à l'oral.
  return [...noeud.childNodes].map((c) => (c.tagName ? ` ${texteAccessible(c)} ` : c.textContent)).join("");
}

/** Titre en gras suivi de son texte ; la pause « . » n'existe que pour les lecteurs d'écran. */
function titreEtTexte(titre, ...texte) {
  return [el("strong", {}, titre), el("span", { class: "bq-sr" }, ". "), el("span", {}, ...texte)];
}

/** Texte à lire à voix haute pour une zone : titres, paragraphes, listes, sans les contrôles. */
function texteLisible(zone) {
  const blocs = [...zone.querySelectorAll("h3,h4,h5,p,li,dt,dd,caption,output,blockquote,th,td,legend")].filter(
    (b) => !b.closest("[data-muet]") && !b.parentElement.closest("p,li,dd,blockquote,output,td,th"),
  );
  return blocs
    .map((b) => texteAccessible(b).replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((t) => (/[.!?:]$/.test(t) ? t : `${t}.`))
    .join(" ");
}

// ---------------------------------------------------------------------------------------------

export async function monter(conteneur, { jetons, produitInitial, rayonSport = false } = {}) {
  const lien = el("link", { rel: "stylesheet", href: new URL("./boutique.css", import.meta.url).href });
  document.head.append(lien);
  await new Promise((fin) => {
    lien.addEventListener("load", fin, { once: true });
    lien.addEventListener("error", fin, { once: true });
    setTimeout(fin, 1500);
  });

  const prefs = lireStockage(CLE_PREFS, {});
  const produitsDuRayon = rayonSport ? ORDRE.filter(id => PRODUITS[id].source === "decathlon") : ORDRE;
  const etat = {
    produit: [produitInitial, prefs.produit].find(id => produitsDuRayon.includes(id)) ?? produitsDuRayon[0],
    niveau: NIVEAUX[prefs.niveau] ? prefs.niveau : "debutant",
    calme: prefs.calme === true,
    etape: 0,
    avis: { theme: "tous", sentiment: "tous", tri: "pertinence", tous: false },
    scenario: {},
    checklist: {},
  };
  const rubriquesOuvertes = new Set();
  const recompenses = new Set(lireStockage(CLE_RECOMPENSES, []));
  const cacheAnalyses = new Map();
  const cacheAccessoires = new Map();

  const sauver = () => ecrireStockage(CLE_PREFS, { produit: etat.produit, niveau: etat.niveau, calme: etat.calme });

  // --- Structure fixe : en-tête, onglets produits, barre d'outils, région vivante, panneau.
  const live = el("p", { class: "bq-sr", "aria-live": "polite", "aria-atomic": "true" });
  const annoncer = (message) => {
    live.textContent = "";
    setTimeout(() => (live.textContent = message), 30);
  };

  const onglets = el("div", { class: "bq-onglets", role: "tablist", "aria-label": "Produits de la boutique" });
  const panneau = el("div", { class: "bq-panneau", role: "tabpanel", id: "bq-panneau", tabindex: "-1" });
  const boutonsOnglets = produitsDuRayon.map((id) => {
    const b = el(
      "button",
      { type: "button", role: "tab", id: `bq-onglet-${id}`, "aria-controls": "bq-panneau", dataset: { id } },
      el("span", { class: "bq-onglet-nom" }, INTERCALAIRES[id].rayon),
    );
    b.addEventListener("click", () => choisirProduit(id));
    onglets.append(b);
    return b;
  });
  onglets.addEventListener("keydown", (e) => {
    const i = boutonsOnglets.indexOf(document.activeElement);
    if (i < 0) return;
    const cible = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: boutonsOnglets.length - 1 }[e.key];
    if (cible === undefined) return;
    e.preventDefault();
    const j = (cible + boutonsOnglets.length) % boutonsOnglets.length;
    boutonsOnglets[j].focus();
    choisirProduit(produitsDuRayon[j]);
  });

  const boutonsNiveau = Object.entries(NIVEAUX).map(([id, label]) =>
    el("button", { type: "button", dataset: { niveau: id }, onclick: () => choisirNiveau(id) }, label),
  );
  const boutonCalme = el("button", { type: "button", class: "bq-calme", onclick: () => basculerCalme() }, "Mode anti-surcharge");
  const boutonEcoute = el("button", { type: "button", class: "bq-ecoute" }, "Écouter la page");
  let boutonLecture = null; // bouton qui a lancé la lecture en cours
  const lecteur = creerLecteur((enCours) => {
    boutonEcoute.setAttribute("aria-pressed", String(enCours));
    boutonEcoute.textContent = enCours ? "Arrêter la lecture" : "Écouter la page";
    for (const b of panneau.querySelectorAll(".bq-lire-section")) {
      if (!enCours) b.textContent = "Écouter";
    }
  });
  if (lecteur.disponible) {
    boutonEcoute.setAttribute("aria-pressed", "false");
    boutonEcoute.addEventListener("click", () => {
      if (lecteur.enCours) return lecteur.arreter();
      boutonLecture = boutonEcoute;
      const zone = etat.calme ? panneau : panneau.querySelector(".bq-tete");
      const extra = etat.calme ? "" : texteLisible(panneau.querySelector('[data-module="essentiel"]') ?? panneau);
      lecteur.lire(`${texteLisible(zone)} ${extra}`);
    });
  } else {
    boutonEcoute.disabled = true;
    boutonEcoute.textContent = "Lecture audio indisponible";
    boutonEcoute.title = "Ce navigateur ne propose pas la synthèse vocale.";
  }

  const outils = el(
    "div",
    { class: "bq-outils" },
    el("div", { class: "bq-groupe", role: "group", "aria-label": "Niveau du lecteur" }, el("span", { class: "bq-groupe-label", "aria-hidden": "true" }, "Je suis :"), boutonsNiveau),
    boutonCalme,
    boutonEcoute,
  );

  const racine = el(
    "div",
    { class: "bq", lang: "fr" },
    onglets,
    el("details", { class: "bq-options" }, el("summary", {}, "Options de lecture"), outils),
    live,
    panneau,
    el(
      "details",
      { class: "bq-pied" },
      el("summary", {}, "Sources et méthode"),
      el("p", {}, "Données : dépôt du défi Decathlon ", el("a", { href: PROVENANCE.depot, target: "_blank", rel: "noopener noreferrer" }, "nuit_info_2026_decathlon_smart_description"), ` (commit ${PROVENANCE.commit.slice(0, 7)}). Les mentions « Ajout du musée » et « Hypothèse » signalent ce que l'équipe a ajouté.`),
      el("p", {}, "IA de la page : TF-IDF, lexiques et similarité cosinus calculés dans votre navigateur. Pas de modèle de langage, pas de serveur, aucune donnée envoyée."),
    ),
  );
  conteneur.replaceChildren(racine);

  // --- Actions.
  function choisirProduit(id) {
    if (id === etat.produit && panneau.childElementCount) return;
    lecteur.arreter();
    etat.produit = id;
    rubriquesOuvertes.clear();
    etat.etape = 0;
    etat.avis = { theme: "tous", sentiment: "tous", tri: "pertinence", tous: false };
    sauver();
    rendre();
    const profil = profilDe(id, etat.niveau, etat.calme);
    annoncer(`${PRODUITS[id].nomCourt} : page ${libelleGabarit(profil.gabarit)}, ${profil.modules.length} rubriques.`);
  }
  function choisirNiveau(niveau) {
    if (niveau === etat.niveau) return;
    lecteur.arreter();
    etat.niveau = niveau;
    etat.avis.tous = false;
    sauver();
    rendre();
    annoncer(niveau === "expert" ? "Mode expert : vocabulaire technique et détails complets." : "Mode débutant : mots simples et essentiel d'abord.");
  }
  function basculerCalme() {
    lecteur.arreter();
    etat.calme = !etat.calme;
    etat.etape = 0;
    sauver();
    rendre();
    annoncer(etat.calme ? "Mode anti-surcharge activé : une rubrique à la fois, texte agrandi, sans animation." : "Mode anti-surcharge désactivé : toutes les rubriques sont affichées.");
  }
  function allerEtape(i, nbModules) {
    etat.etape = Math.max(0, Math.min(nbModules - 1, i));
    lecteur.arreter();
    rendre();
    panneau.querySelector(".bq-section h4")?.focus();
  }

  function recompenser(cle, motif) {
    if (recompenses.has(cle) || !jetons) return null;
    recompenses.add(cle);
    ecrireStockage(CLE_RECOMPENSES, [...recompenses]);
    jetons.gagner(1, motif);
    return el("p", { class: "bq-jeton" }, "+1 jeton de mémoire pour avoir trouvé ta taille.");
  }

  function analysesDe(id) {
    if (!cacheAnalyses.has(id)) cacheAnalyses.set(id, analyserAvis(PRODUITS[id].avis, PRODUITS[id].vocabulaireTechnique));
    return cacheAnalyses.get(id);
  }
  function accessoiresDe(id) {
    if (!cacheAccessoires.has(id)) cacheAccessoires.set(id, accessoiresSimilaires(texteProduit(PRODUITS[id]), ACCESSOIRES, { k: 5 }));
    return cacheAccessoires.get(id);
  }

  // --- Rendu.
  function rendre() {
    const p = PRODUITS[etat.produit];
    const profil = profilDe(etat.produit, etat.niveau, etat.calme);
    racine.dataset.gabarit = profil.gabarit;
    racine.dataset.niveau = etat.niveau;
    racine.toggleAttribute("data-calme", etat.calme);
    for (const b of boutonsOnglets) {
      const actif = b.dataset.id === etat.produit;
      b.setAttribute("aria-selected", String(actif));
      b.tabIndex = actif ? 0 : -1;
    }
    panneau.setAttribute("aria-labelledby", `bq-onglet-${etat.produit}`);
    for (const b of boutonsNiveau) b.setAttribute("aria-pressed", String(b.dataset.niveau === etat.niveau));
    boutonCalme.setAttribute("aria-pressed", String(etat.calme));

    const ctx = { p, profil, niveau: etat.niveau, calme: etat.calme };
    const intercalaire = INTERCALAIRES[p.id];
    const allerAuGuide = () => {
      const cible = panneau.querySelector('[data-module="taille"]');
      if (!cible) return;
      cible.open = true;
      const champ = cible.querySelector("input");
      (champ ?? cible.querySelector("summary"))?.focus({ preventScroll: true });
      cible.scrollIntoView({ block: "start" });
    };
    const tete = el(
      "div", { class: "bq-tete" },
      el("div", { class: "bq-tete-texte" },
        el("p", { class: "bq-fabricant" }, p.marque),
        el("h3", { class: "bq-nom" }, etat.calme ? p.nom : intercalaire.titre),
        !etat.calme && el("p", { class: "bq-designation" }, p.nom),
        !etat.calme && el("button", { class: "bq-guide", type: "button", onclick: allerAuGuide }, intercalaire.guide, " →"),
      ),
      !etat.calme && el("div", { class: "bq-deco", "aria-hidden": "true" }, illustration(p.illustration)),
    );

    let modules = profil.modules;
    let navigation = null;
    if (etat.calme) {
      const n = modules.length;
      const i = Math.min(etat.etape, n - 1);
      modules = [modules[i]];
      navigation = el(
        "nav",
        { class: "bq-etapes", "aria-label": "Rubriques, une à la fois" },
        el("button", { type: "button", disabled: i === 0, onclick: () => allerEtape(i - 1, n) }, el("span", { "aria-hidden": "true" }, "← "), "Précédent"),
        el("p", { class: "bq-etape-num" }, `Rubrique ${i + 1} sur ${n} : ${profil.titres[profil.modules[i]]}`),
        el("button", { type: "button", disabled: i === n - 1, onclick: () => allerEtape(i + 1, n) }, "Suivant", el("span", { "aria-hidden": "true" }, " →")),
      );
    }

    const sections = modules.map((m) => section(m, profil.titres[m], ctx));
    // replaceChildren écrirait « null » en texte : la navigation n'existe qu'en mode anti-surcharge.
    panneau.replaceChildren(...[tete, navigation, el("div", { class: "bq-modules" }, sections)].filter(Boolean));
  }

  function libelleGabarit(g) {
    return { ludique: "légère et ludique", technique: "technique", retro: "archive du robot" }[g] ?? g;
  }

  function illustration(nom) {
    const box = el("div", { class: "bq-illu-boite" });
    box.innerHTML = ILLUSTRATIONS[nom] ?? ""; // SVG statique écrit dans illustrations.js
    return box;
  }

  function section(module, titre, ctx) {
    const idTitre = `bq-titre-${module}`;
    const lire = el("button", { type: "button", class: "bq-lire-section", "aria-describedby": idTitre }, "Écouter");
    const pliable = !ctx.calme && module !== "essentiel";
    const titreSection = el("h4", { id: idTitre, tabindex: "-1" }, titre);
    const s = el(pliable ? "details" : "section",
      { class: "bq-section", dataset: { module }, "aria-labelledby": idTitre, open: pliable && rubriquesOuvertes.has(module) },
      pliable ? el("summary", {}, titreSection) : el("div", { class: "bq-section-tete" }, titreSection),
      lecteur.disponible ? lire : null,
      MODULES[module](ctx),
    );
    if (pliable) s.addEventListener("toggle", () => {
      if (!panneau.contains(s)) return;
      if (s.open) rubriquesOuvertes.add(module);
      else rubriquesOuvertes.delete(module);
    });
    lire.addEventListener("click", () => {
      if (lecteur.enCours && boutonLecture === lire) {
        lecteur.arreter();
        return;
      }
      lecteur.lire(texteLisible(s));
      boutonLecture = lire;
      lire.textContent = "Arrêter";
    });
    return s;
  }

  // --- Modules.
  const MODULES = {
    essentiel({ p, profil, niveau }) {
      const d = profil.discours;
      const blocs = [];
      if (p.prix.jetons) {
        blocs.push(el("p", { class: "bq-prix" }, `${p.prix.jetons} jetons de mémoire`, el("span", { class: "bq-prix-note" }, " (prix symbolique : rien n'est débité)")));
      } else {
        const { min, max, precedent } = p.prix;
        blocs.push(
          el(
            "p",
            { class: "bq-prix" },
            min === max ? euros.format(min) : `de ${euros.format(min)} à ${euros.format(max)}`,
            precedent ? el("span", { class: "bq-prix-note" }, " au lieu de ", el("s", {}, euros.format(precedent))) : null,
          ),
        );
      }
      if (p.id === "chaussettes") {
        const choix = el("select", { id: "bq-lots" }, [1, 2, 3].map(n => el("option", { value: String(n) }, n === 1 ? "1 lot" : n + " lots")));
        const total = el("output", { id: "bq-lots-total", for: "bq-lots", "aria-live": "polite" });
        const afficherTotal = () => {
          const n = Number(choix.value) || 1;
          total.textContent = n * 3 + " paires · " + euros.format(n * p.prix.min) + " à " + euros.format(n * p.prix.max);
        };
        afficherTotal();
        choix.addEventListener("change", afficherTotal);
        blocs.push(el("div", { class: "bq-lots" }, el("label", { for: "bq-lots" }, "Lots de 3 paires"), choix, total));
      }
      if (p.note) {
        blocs.push(
          el("p", { class: "bq-note" }, etoiles(p.note.moyenne), ` ${nombreFr.format(p.note.moyenne)}/5 sur ${nombreFr.format(p.note.nombre)} avis `, tag("decathlon")),
        );
      }
      blocs.push(el("p", { class: "bq-accroche" }, d.accroche, niveau === "debutant" && p.source === "decathlon" ? [" ", tag("musee", "Texte du musée, d'après la fiche")] : null));
      blocs.push(el("p", {}, d.pourQui));
      if (p.couleurs.length) {
        blocs.push(
          el(
            "ul",
            { class: "bq-couleurs", "aria-label": "Coloris" },
            p.couleurs.map((c) => el("li", {}, el("span", { class: "bq-pastille", style: `background:${c.hexa}`, "aria-hidden": "true" }), c.label)),
          ),
        );
      }
      return blocs;
    },

    taille(ctx) {
      const { p } = ctx;
      if (p.taille.type === "pointure") return tailleChaussettesUI(ctx);
      if (p.taille.type === "cadre") return tailleVeloUI(ctx);
      return taillePlancheUI(ctx);
    },

    situation({ p, niveau }) {
      const s = p.situation;
      if (p.id === "velo") return situationVelo(p, niveau);
      const choix = etat.scenario[p.id] ?? s.scenarios[0].id;
      const zone = el("div", { class: "bq-scenario", "aria-live": "polite" });
      const afficher = (id) => {
        const sc = s.scenarios.find((x) => x.id === id);
        zone.replaceChildren(
          el("p", {}, tag(sc.source === "decathlon" ? "decathlon" : "musee", sc.source === "decathlon" ? "D'après la fiche" : "Imaginé par le musée")),
          el("ol", { class: "bq-frise" }, sc.etapes.map((e) => el("li", {}, el("strong", {}, `${e.moment} : `), e.texte))),
        );
      };
      const nom = `bq-scen-${p.id}`;
      const groupe = el(
        "fieldset",
        { class: "bq-choix" },
        el("legend", {}, "Choisis une scène"),
        s.scenarios.map((sc) =>
          el(
            "label",
            {},
            el("input", {
              type: "radio",
              name: nom,
              value: sc.id,
              checked: sc.id === choix,
              onchange: (e) => {
                etat.scenario[p.id] = e.target.value;
                afficher(e.target.value);
              },
            }),
            " ",
            sc.label,
          ),
        ),
      );
      afficher(choix);
      return [el("p", {}, s.intro), groupe, zone];
    },

    fiche({ p, profil, niveau, calme }) {
      const f = p.fiche;
      if (niveau === "debutant" || calme) {
        const points = profil.discours.points.slice(0, calme ? 3 : undefined);
        const sortie = [el("ul", { class: "bq-points" }, points.map((x) => el("li", {}, titreEtTexte(x.titre, x.texte))))];
        if (p.source === "decathlon" && niveau === "debutant") sortie.push(el("p", {}, tag("musee", "Explications du musée, tirées de la fiche")));
        if (f.tests && !calme) sortie.push(el("details", {}, el("summary", {}, "Comment Decathlon l'a testé"), paragraphes(f.tests)));
        return sortie;
      }
      const lignes = new Map();
      for (const c of f.caracteristiques) lignes.set(c.label, [...(lignes.get(c.label) ?? []), c.valeur]);
      const sortie = [
        el(
          "table",
          { class: "bq-table" },
          el("caption", {}, p.source === "imaginaire" ? "Caractéristiques (fiction du musée)" : "Caractéristiques (données Decathlon)"),
          el("tbody", {}, [...lignes].map(([k, v]) => el("tr", {}, el("th", { scope: "row" }, k), el("td", {}, v.join(", "))))),
        ),
      ];
      if (p.discours.expert.points.length) {
        sortie.push(el("dl", { class: "bq-benefices" }, p.discours.expert.points.map((x) => [el("dt", {}, x.titre), el("dd", {}, x.texte)])));
      }
      if (f.composition || f.poids) sortie.push(el("p", {}, [f.composition, f.poids ? `Poids annoncé : ${f.poids}` : null].filter(Boolean).join(" · ")));
      if (f.notePoids) sortie.push(el("p", { class: "bq-aide" }, f.notePoids, " ", tag("analyse")));
      if (f.restriction) sortie.push(el("p", { class: "bq-alerte" }, f.restriction));
      for (const fn of f.fonctionnalites) {
        sortie.push(el("details", { class: "bq-fonction" }, el("summary", {}, fn.titre), paragraphes(fn.texte)));
      }
      if (f.tests) sortie.push(el("details", {}, el("summary", {}, "Tests en laboratoire et sur le terrain"), paragraphes(f.tests)));
      if (f.notice) sortie.push(el("p", {}, el("a", { href: f.notice, target: "_blank", rel: "noopener noreferrer" }, "Notice d'utilisation (PDF, site Decathlon, nouvel onglet)")));
      return sortie;
    },

    entretien({ p, niveau, calme }) {
      const e = p.entretien;
      const sortie = [];
      const consignes = calme || niveau === "debutant" ? e.consignes.slice(0, 2) : e.consignes;
      sortie.push(el("div", { class: "bq-consignes" }, consignes.flatMap((c) => paragraphes(c)), p.source === "decathlon" ? tag("decathlon") : null));
      if (e.symboles.length) {
        sortie.push(el("ul", { class: "bq-symboles", "aria-label": "Symboles d'entretien" }, e.symboles.map((s) => el("li", {}, s))));
      }
      if (!calme && e.conseils.length) {
        sortie.push(el("ul", { class: "bq-conseils" }, e.conseils.map((c) => el("li", {}, c.texte, " ", tag(c.source)))));
      }
      return sortie;
    },

    secondeVie({ p, niveau }) {
      const sv = p.secondeVie;
      const sortie = [];
      if (sv.impact) sortie.push(impactUI(sv.impact, niveau));
      if (sv.reparabilite) {
        sortie.push(el("ul", { class: "bq-points" }, sv.reparabilite.map((r) => el("li", {}, titreEtTexte(r.titre, r.texte, " ", tag(r.source))))));
      }
      if (sv.idees) {
        sortie.push(el("ul", { class: "bq-points" }, sv.idees.map((r) => el("li", {}, titreEtTexte(r.titre, r.texte, " ", p.source === "decathlon" ? tag("musee") : null)))));
      }
      return sortie;
    },

    accessoires({ p, niveau }) {
      const choix = accessoiresDe(p.id).slice(0, niveau === "expert" ? 5 : 3);
      const intro =
        niveau === "expert"
          ? "Classement par similarité cosinus entre la fiche du produit et la description de chaque accessoire (TF-IDF). Le score et les mots partagés expliquent le choix."
          : "Choisis automatiquement parmi le catalogue du musée, selon les mots qu'ils partagent avec ce produit.";
      return [
        el("p", {}, intro),
        el(
          "ul",
          { class: "bq-accessoires" },
          choix.map((r) =>
            el(
              "li",
              {},
              el("strong", {}, r.accessoire.nom),
              r.accessoire.ref ? el("span", { class: "bq-ref" }, ` réf. ${r.accessoire.ref}`) : null,
              " ",
              tag(r.accessoire.source),
              el("p", {}, r.accessoire.texte),
              el(
                "p",
                { class: "bq-pourquoi" },
                niveau === "expert" ? `Similarité ${Math.round(r.score * 100)} % · ` : "",
                `Mots en commun : ${r.termesCommuns.join(", ") || "aucun"}`,
              ),
              niveau === "expert" ? el("span", { class: "bq-barre", "aria-hidden": "true" }, el("span", { style: `width:${Math.min(100, Math.round(r.score * 250))}%` })) : null,
            ),
          ),
        ),
      ];
    },

    avis(ctx) {
      return avisUI(ctx);
    },

    glossaire({ p }) {
      return el("dl", { class: "bq-glossaire" }, p.glossaire.map((g) => [el("dt", {}, g.terme), el("dd", {}, g.definition)]));
    },
  };

  // --- Guides des tailles.
  function formulaire({ champs, bouton, calculer }) {
    const sortie = el("output", { class: "bq-resultat", "aria-live": "polite" });
    const form = el("form", { class: "bq-form", novalidate: true }, champs, el("button", { type: "submit" }, bouton));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sortie.replaceChildren(...[calculer(new FormData(form))].flat().filter(Boolean));
    });
    return [form, sortie];
  }
  function champ(nom, label, attrs = {}, aide = null) {
    const id = `bq-${nom}`;
    return el(
      "p",
      { class: "bq-champ" },
      el("label", { for: id }, label),
      el("input", { id, name: nom, type: "number", inputmode: "decimal", ...attrs, "aria-describedby": aide ? `${id}-aide` : null }),
      aide ? el("span", { class: "bq-aide", id: `${id}-aide` }, aide) : null,
    );
  }
  function messageResultat(r) {
    return el("p", { class: "bq-message", dataset: { statut: r.statut } }, r.message, r.hypothese ? [" ", tag("hypothese", "Conseil du musée")] : null);
  }

  function tailleChaussettesUI({ p, niveau }) {
    const grille = grilleChaussettes(p.taille.tailles);
    const [form, sortie] = formulaire({
      champs: champ("pointure", "Ta pointure", { min: 20, max: 50, step: 0.5, placeholder: "41" }),
      bouton: "Trouver ma taille",
      calculer: (fd) => {
        const r = tailleChaussettes(fd.get("pointure"), grille);
        const dispo = r.taille
          ? el("p", {}, "Disponible en ligne : ", p.couleurs.filter((c) => c.tailles.some((t) => t.taille === r.taille && t.disponible)).map((c) => c.label).join(", ") || "aucun coloris pour l'instant", " ", tag("decathlon"))
          : null;
        return [messageResultat(r), dispo, r.taille ? recompenser(`taille-${p.id}`, `Boutique : taille trouvée (${p.nomCourt})`) : null];
      },
    });
    const sortieListe = [el("p", {}, `Trois tailles, chacune couvre quatre pointures : ${grille.map((g) => g.taille).join(", ")}.`), form, sortie];
    if (niveau === "expert") {
      sortieListe.push(
        el(
          "table",
          { class: "bq-table" },
          el("caption", {}, "Disponibilité en ligne par coloris et prix (données Decathlon)"),
          el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Coloris"), grille.map((g) => el("th", { scope: "col" }, g.taille)))),
          el(
            "tbody",
            {},
            p.couleurs.map((c) =>
              el(
                "tr",
                {},
                el("th", { scope: "row" }, c.label),
                grille.map((g) => {
                  const t = c.tailles.find((x) => x.taille === g.taille);
                  return el("td", {}, t ? `${t.disponible ? "oui" : "non"} · ${euros.format(t.prix)}` : "–");
                }),
              ),
            ),
          ),
        ),
      );
    }
    return sortieListe;
  }

  function tailleVeloUI({ p, niveau, calme }) {
    const grille = grilleVelo(p.taille.grilleTexte);
    const entrejambe = champ("entrejambe", "Entrejambe (cm, facultatif)", { min: 50, max: 110, step: 1, placeholder: "82" }, "Pieds nus, dos au mur, un livre calé à l'entrejambe : mesure du sol au haut du livre.");
    const champs = [
      champ("taille", "Ta taille (cm)", { min: 100, max: 230, step: 1, placeholder: "176" }),
      niveau === "expert" ? entrejambe : calme ? null : el("details", {}, el("summary", {}, "J'ai aussi mesuré mon entrejambe"), entrejambe),
    ];
    const [form, sortie] = formulaire({
      champs,
      bouton: "Calculer ma taille de cadre",
      calculer: (fd) => {
        const r = tailleVelo(fd.get("taille"), fd.get("entrejambe") ?? "", grille);
        return [
          messageResultat(r),
          r.notes?.length ? el("ul", { class: "bq-notes" }, r.notes.map((n) => el("li", {}, n.texte, n.hypothese ? [" ", tag("hypothese")] : null))) : null,
          r.taille ? recompenser(`taille-${p.id}`, `Boutique : taille trouvée (${p.nomCourt})`) : null,
        ];
      },
    });
    const sortieListe = [form, sortie];
    if (niveau === "expert") {
      const absentes = p.taille.skus.filter((s) => !grille.some((g) => g.taille === s));
      sortieListe.push(
        el(
          "table",
          { class: "bq-table" },
          el("caption", {}, "Grille de la fiche Decathlon"),
          el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Taille"), el("th", { scope: "col" }, "Votre taille"))),
          el("tbody", {}, grille.map((g) => el("tr", {}, el("th", { scope: "row" }, g.taille), el("td", {}, `${g.min} à ${g.max} cm`)))),
        ),
        el(
          "details",
          { open: true },
          el("summary", {}, "Méthode du calcul"),
          el(
            "ul",
            {},
            el("li", {}, "La tranche de taille vient de la fiche. ", tag("decathlon")),
            el("li", {}, "Entre deux tailles, la fiche conseille la plus petite, plus confortable et maniable en gravel. ", tag("decathlon")),
            el("li", {}, `« Entre deux tailles » = à ${MARGE_LIMITE} cm ou moins d'une limite de tranche. `, tag("hypothese")),
            el("li", {}, `Hauteur de selle de départ = entrejambe × ${nombreFr.format(COEF_SELLE)} (méthode répandue, pas une donnée Decathlon). `, tag("hypothese")),
            el("li", {}, `Rapport entrejambe / taille : au-dessus de ${nombreFr.format(RAPPORT_JAMBES.long)}, jambes plutôt longues ; en dessous de ${nombreFr.format(RAPPORT_JAMBES.court)}, plutôt courtes. `, tag("hypothese")),
            absentes.length ? el("li", {}, `La fiche vend aussi la taille ${absentes.join(", ")}, sans fourchette de taille indiquée.`) : null,
          ),
        ),
      );
    }
    return sortieListe;
  }

  function taillePlancheUI({ p, niveau }) {
    const [form, sortie] = formulaire({
      champs: champ("pointure-planche", "Ta pointure", { min: 25, max: 52, step: 0.5, placeholder: "41" }),
      bouton: "Trouver ma largeur",
      calculer: (fd) => {
        const r = largeurPlanche(fd.get("pointure-planche"));
        return [messageResultat(r), r.taille ? recompenser(`taille-${p.id}`, `Boutique : taille trouvée (${p.nomCourt})`) : null];
      },
    });
    const sortieListe = [form, sortie];
    if (niveau === "expert") {
      let precedent = 0;
      sortieListe.push(
        el(
          "table",
          { class: "bq-table" },
          el("caption", {}, "Repères usuels du skate (indicatifs)"),
          el(
            "tbody",
            {},
            GRILLE_PLANCHE.map((g) => {
              const ligne = el("tr", {}, el("th", { scope: "row" }, g.max >= 99 ? `${precedent + 1} et plus` : `${precedent ? precedent + 1 : "jusqu'à"} ${precedent ? "à " : ""}${g.max}`), el("td", {}, g.largeur));
              precedent = g.max;
              return ligne;
            }),
          ),
        ),
      );
    }
    return sortieListe;
  }

  // --- Mise en situation du vélo : charge et check-list.
  function situationVelo(p, niveau) {
    const s = p.situation;
    const jauge = el("meter", { min: 0, max: 130, low: 100, high: 110, optimum: 60, value: 0, "aria-label": "Charge totale" });
    const [form, sortie] = formulaire({
      champs: [champ("poids", "Ton poids (kg)", { min: 20, max: 200, step: 1, placeholder: "75" }), champ("bagages", "Bagages et sacoches (kg)", { min: 0, max: 60, step: 0.5, placeholder: "10" })],
      bouton: "Vérifier ma charge",
      calculer: (fd) => {
        const r = chargeVelo(fd.get("poids"), fd.get("bagages"), s.restriction);
        if (r.total !== undefined) jauge.value = r.total;
        return [el("p", { class: "bq-message", dataset: { statut: r.statut === "trop" ? "hors" : r.statut } }, r.message, " ", tag("decathlon", "Limite de la fiche"))];
      },
    });
    const coches = etat.checklist[p.id] ?? (etat.checklist[p.id] = new Set());
    const compteur = el("p", { class: "bq-compteur", "aria-live": "polite" });
    const majCompteur = () => (compteur.textContent = `${coches.size} sur ${s.checklist.length} prêts.`);
    majCompteur();
    const liste = el(
      "ul",
      { class: "bq-checklist" },
      s.checklist.map((c, i) =>
        el(
          "li",
          {},
          el(
            "label",
            {},
            el("input", {
              type: "checkbox",
              checked: coches.has(i),
              onchange: (e) => {
                e.target.checked ? coches.add(i) : coches.delete(i);
                majCompteur();
              },
            }),
            " ",
            c.texte,
          ),
        ),
      ),
    );
    return [
      el("p", {}, s.intro),
      el("h5", {}, "Mon chargement"),
      form,
      jauge,
      sortie,
      el("h5", {}, niveau === "expert" ? "Check-list avant départ (fiche Decathlon)" : "Avant de partir"),
      liste,
      compteur,
    ];
  }

  // --- Impact carbone et durée d'usage (chaussettes).
  function impactUI(impact, niveau) {
    const total = Number(impact.total);
    const id = "bq-duree";
    const resultat = el("output", { for: id, class: "bq-resultat", "aria-live": "polite" });
    const curseur = el("input", { type: "range", id, min: 3, max: 36, step: 3, value: 12 });
    const maj = () => {
      const mois = Number(curseur.value);
      resultat.textContent = `Gardées ${mois} mois : ${nombreFr.format(Math.round((total / mois) * 1000))} g de CO₂e par mois d'usage. Les garder deux fois plus longtemps divise ce chiffre par deux.`;
    };
    curseur.addEventListener("input", maj);
    maj();
    const blocs = [
      el("p", {}, `Impact climat annoncé : ${nombreFr.format(Math.round(total * 100) / 100)} kg CO₂e. `, tag("decathlon")),
      el("p", { class: "bq-champ" }, el("label", { for: id }, "Combien de mois vas-tu les garder ?"), curseur),
      resultat,
      el("p", { class: "bq-aide" }, "Calcul du musée : impact total divisé par la durée d'usage. Le JSON ne précise pas si la valeur porte sur le lot ou sur une paire."),
    ];
    if (niveau === "expert") {
      const libelles = { production: "Production", transport: "Transport", use: "Usage", endOfLife: "Fin de vie", total: "Total" };
      blocs.push(
        el(
          "table",
          { class: "bq-table" },
          el("caption", {}, "Détail fourni par Decathlon (kg CO₂e, valeurs telles quelles)"),
          el("tbody", {}, Object.entries(impact).map(([k, v]) => el("tr", {}, el("th", { scope: "row" }, libelles[k] ?? k), el("td", {}, nombreFr.format(Math.round(Number(v) * 1000) / 1000))))),
        ),
      );
    }
    return el("div", { class: "bq-impact" }, blocs);
  }

  // --- Avis : résumé extractif, filtres, liste.
  function avisUI({ p, niveau, calme }) {
    const analyses = analysesDe(p.id);
    const avertissement =
      p.source === "decathlon"
        ? el("p", { class: "bq-aide" }, `Note réelle : ${nombreFr.format(p.note.moyenne)}/5 sur ${nombreFr.format(p.note.nombre)} avis. Le JSON du défi ne contient pas le texte des avis : les ${analyses.length} avis ci-dessous sont des exemples rédigés par l'équipe pour montrer le tri automatique.`)
        : el("p", { class: "bq-aide" }, "Avis imaginaires de visiteurs du musée.");
    const resume = resumer(analyses).slice(0, niveau === "expert" && !calme ? 6 : 3);
    const blocResume = el(
      "div",
      { class: "bq-resume" },
      el("h5", {}, "Ce que disent les avis"),
      el(
        "ul",
        {},
        resume.map((r) =>
          el(
            "li",
            { dataset: { tendance: r.tendance } },
            el("strong", {}, r.label),
            ` · ${r.nombre} avis, ${LABELS_SENTIMENT[r.tendance].toLowerCase()}${niveau === "expert" ? ` (${pluriel(r.positifs, "positif")}, ${pluriel(r.negatifs, "négatif")})` : ""} : `,
            el("q", {}, r.citation),
          ),
        ),
      ),
      el("p", { class: "bq-aide" }, "Résumé extractif : pour chaque thème, la phrase d'avis la plus proche du centre du thème. Aucune phrase n'est inventée."),
    );
    if (calme) return [avertissement, blocResume];

    const compteur = el("p", { class: "bq-compteur", "aria-live": "polite" });
    const liste = el("div", { class: "bq-liste-avis" });
    const voirTous = el("button", { type: "button" });
    const presents = Object.keys(THEMES).filter((t) => analyses.some((a) => a.themes.includes(t)));

    const select = (nom, label, options, valeur) => {
      const id = `bq-filtre-${nom}`;
      const s = el("select", { id }, options.map(([v, l]) => el("option", { value: v, selected: v === valeur }, l)));
      s.addEventListener("change", () => {
        etat.avis[nom] = s.value;
        majListe(true);
      });
      return el("p", { class: "bq-champ" }, el("label", { for: id }, label), s);
    };
    const filtres = el(
      "div",
      { class: "bq-filtres" },
      select("theme", "Thème", [["tous", "Tous les thèmes"], ...presents.map((t) => [t, `${THEMES[t].label} (${analyses.filter((a) => a.themes.includes(t)).length})`])], etat.avis.theme),
      niveau === "expert" ? select("sentiment", "Sentiment", [["tous", "Tous"], ...Object.entries(LABELS_SENTIMENT)], etat.avis.sentiment) : null,
      select(
        "tri",
        "Trier par",
        [
          ["pertinence", niveau === "expert" ? "Utiles pour un expert" : "Utiles pour débuter"],
          ["positifs", "Les plus positifs"],
          ["negatifs", "Les plus critiques"],
          ["note", "Note"],
        ],
        etat.avis.tri,
      ),
    );

    function majListe(annonce) {
      const resultats = filtrerTrier(analyses, { ...etat.avis, sentiment: niveau === "expert" ? etat.avis.sentiment : "tous", niveau });
      const limite = etat.avis.tous || niveau === "expert" ? resultats.length : 3;
      liste.replaceChildren(...resultats.slice(0, limite).map((a) => carteAvis(a, niveau)));
      compteur.textContent = `${Math.min(limite, resultats.length)} avis affichés sur ${resultats.length}.`;
      voirTous.hidden = limite >= resultats.length;
      voirTous.textContent = `Voir les ${resultats.length} avis`;
      if (annonce) annoncer(compteur.textContent);
    }
    voirTous.addEventListener("click", () => {
      etat.avis.tous = true;
      majListe(true);
      liste.querySelector("article")?.focus();
    });
    majListe(false);
    return [avertissement, blocResume, filtres, compteur, liste, voirTous];
  }

  function carteAvis(a, niveau) {
    const themes = a.themes.map((t) => (t === "general" ? "général" : THEMES[t].label));
    return el(
      "article",
      { class: "bq-avis", tabindex: "-1", dataset: { sentiment: a.sentiment.label } },
      el("p", { class: "bq-avis-tete" }, etoiles(a.note), el("span", { class: "bq-sentiment" }, LABELS_SENTIMENT[a.sentiment.label]), themes.map((t) => el("span", { class: "bq-puce" }, t))),
      el("blockquote", {}, a.texte),
      niveau === "expert"
        ? el(
            "p",
            { class: "bq-pourquoi" },
            `Sentiment ${a.sentiment.score > 0 ? "+" : ""}${nombreFr.format(a.sentiment.score)} · mots qui comptent : ${a.sentiment.indices.map((i) => `${i.mot} (${i.poids > 0 ? "+" : ""}${nombreFr.format(i.poids)})`).join(", ") || "aucun"} · technicité ${Math.round(a.technicite * 100)} %`,
          )
        : null,
    );
  }

  rendre();

  return () => {
    lecteur.detruire();
    lien.remove();
  };
}
