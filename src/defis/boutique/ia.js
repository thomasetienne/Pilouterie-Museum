// IA classique et légère, sans modèle ni service distant : tout tient dans ce fichier.
// - TF-IDF (fréquence du terme × rareté dans le corpus) sur des racines de mots en français ;
// - thèmes d'avis par lexique pondéré par le TF-IDF ;
// - sentiment par lexique, avec négation et intensifs ;
// - résumé extractif : la phrase la plus centrale de chaque thème ;
// - accessoires choisis par similarité cosinus entre fiches.
// Aucune dépendance au DOM : le module se teste dans Node.

const MOTS_VIDES = new Set(
  (
    "a au aux avec ce ces cet cette c ca d dans de des du elle elles en et est etait eu il ils j je " +
    "l la le les leur leurs lui m ma mais me meme mes moi mon n nos notre nous on ou par pour qu que " +
    "qui s sa se ses son sur t ta te tes toi ton tu un une vos votre vous y ete etre avoir ai as avons " +
    "avez ont fait faire sont suis cela ceci tout tous toute toutes comme aussi bien sur deja encore " +
    "apres avant quand si donc alors car ni ne pas plus tres trop peu moins sans"
  ).split(" "),
);
// Les mots de négation et d'intensité sont retirés du TF-IDF mais gardés pour le sentiment.
const NEGATIONS = new Set(["pas", "jamais", "aucun", "aucune", "rien", "sans", "ni", "plus"]);
const INTENSIFS = new Map([
  ["tres", 1.5],
  ["vraiment", 1.5],
  ["hyper", 1.6],
  ["super", 1.5],
  ["vachement", 1.5],
  ["tellement", 1.5],
  ["assez", 0.8],
  ["plutot", 0.8],
]);

/** Minuscules, sans accents, apostrophes unifiées. */
export function normaliser(texte) {
  return String(texte ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]/g, " ")
    .replace(/œ/g, "oe");
}

/** Mots bruts (normalisés), dans l'ordre, mots vides compris. */
export function mots(texte) {
  return normaliser(texte).match(/[a-z0-9]+(?:[.,][0-9]+)?/g) ?? [];
}

/** Racinisation légère du français : pluriels, féminins et adverbes en -ment. */
export function racine(mot) {
  let m = mot;
  if (/^[0-9]/.test(m)) return m;
  if (m.length > 6 && m.endsWith("ement")) m = m.slice(0, -5);
  if (m.length > 3 && m.endsWith("s")) m = m.slice(0, -1);
  else if (m.length > 4 && m.endsWith("x")) m = m.slice(0, -1); // garde « prix » distinct de « pris »
  if (m.length > 6 && m.endsWith("ent")) m = m.slice(0, -3); // « grattent » -> « gratt »
  if (m.length > 4 && m.endsWith("e")) m = m.slice(0, -1);
  if (m.length > 4 && m.endsWith("e")) m = m.slice(0, -1); // participes féminins : « abimee » -> « abim »
  return m;
}

/** Racines des mots porteurs de sens (mots vides retirés). */
export function termes(texte) {
  return mots(texte)
    .filter((m) => !MOTS_VIDES.has(m) && m.length > 1)
    .map(racine);
}

/** Index TF-IDF d'un corpus. tf = 1 + log(n), idf = log((N + 1) / (df + 1)) + 1, vecteurs normés. */
export function construireIndex(documents) {
  const sacs = documents.map(termes);
  const df = new Map();
  for (const sac of sacs) for (const t of new Set(sac)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = documents.length;
  const idf = new Map();
  for (const [t, d] of df) idf.set(t, Math.log((n + 1) / (d + 1)) + 1);
  const index = { idf, n };
  index.vecteurs = sacs.map((sac) => vecteurDeTermes(index, sac));
  return index;
}

function vecteurDeTermes(index, sac) {
  const tf = new Map();
  for (const t of sac) tf.set(t, (tf.get(t) ?? 0) + 1);
  const v = new Map();
  let norme = 0;
  for (const [t, c] of tf) {
    // Un terme absent du corpus reçoit l'idf maximal : il est rare par définition.
    const poids = (1 + Math.log(c)) * (index.idf.get(t) ?? Math.log(index.n + 1) + 1);
    v.set(t, poids);
    norme += poids * poids;
  }
  norme = Math.sqrt(norme) || 1;
  for (const [t, p] of v) v.set(t, p / norme);
  return v;
}

export function vectoriser(index, texte) {
  return vecteurDeTermes(index, termes(texte));
}

export function cosinus(a, b) {
  const [petit, grand] = a.size < b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [t, p] of petit) s += p * (grand.get(t) ?? 0);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Thèmes. Chaque entrée de lexique est racinisée puis comparée par préfixe aux racines de l'avis
// (« confort » couvre « confortable », « confortables »). Les préfixes font au moins 4 lettres.

export const THEMES = {
  taille: {
    label: "Taille et coupe",
    lexique: ["taille", "pointure", "grand", "petit", "serre", "ajust", "entrejambe", "longueur", "court", "large", "xs", "xl", "mollet", "tige", "glisse"],
  },
  confort: {
    label: "Confort",
    lexique: ["confort", "doux", "douce", "moelleux", "agreable", "ampoule", "irrit", "frott", "position", "selle", "vibration", "fatigue", "transpir", "chaud", "respir", "bouclette"],
  },
  solidite: {
    label: "Solidité et durée",
    lexique: ["solide", "resist", "durab", "dure", "tenu", "trou", "troue", "use", "usure", "cass", "fragile", "lavage", "lavages", "bouloch", "deform", "detend", "costaud", "robuste", "mois", "annee", "km"],
  },
  prix: {
    label: "Prix",
    lexique: ["prix", "cher", "chere", "euro", "rapport", "qualite", "abordable", "promo", "lot", "budget", "vaut", "economi"],
  },
  entretien: {
    label: "Entretien et réparation",
    lexique: ["entretien", "entreten", "nettoy", "laver", "lave", "machine", "repar", "piece", "reglage", "regl", "graiss", "lubrif", "atelier", "garantie", "sav", "rechange", "chambre", "crevaison"],
  },
  performance: {
    label: "Performance sur le terrain",
    lexique: ["vitesse", "rapide", "transmission", "derailleur", "frein", "freinage", "rigid", "nervos", "leger", "legere", "poids", "pneu", "chemin", "gravier", "montee", "descente", "grip", "adherence", "match", "terrain", "relance", "pop", "ollie", "stable", "maniab", "charge", "sacoche", "bikepacking"],
  },
};

const LEXIQUES_THEMES = Object.fromEntries(
  Object.entries(THEMES).map(([id, t]) => [id, t.lexique.map((m) => racine(normaliser(m)))]),
);

function correspond(terme, entrees) {
  return entrees.some((e) => terme === e || (e.length >= 4 && terme.startsWith(e)));
}

/** Score de chaque thème pour un vecteur TF-IDF : somme des poids des termes du lexique. */
export function scoresThemes(vecteur) {
  const scores = {};
  for (const [id, entrees] of Object.entries(LEXIQUES_THEMES)) {
    let s = 0;
    for (const [t, p] of vecteur) if (correspond(t, entrees)) s += p;
    scores[id] = s;
  }
  return scores;
}

// ---------------------------------------------------------------------------------------------
// Sentiment. Poids de -2 (très négatif) à +2 (très positif), comparés après racinisation.

const POSITIFS = {
  bon: 1, bonne: 1, bien: 1, excellent: 2, excellente: 2, parfait: 2, parfaite: 2, parfaitement: 2,
  super: 1.5, top: 1.5, genial: 2, confortable: 1.5, agreable: 1.2, ravi: 2, ravie: 2, content: 1.5,
  contente: 1.5, satisfait: 1.5, satisfaite: 1.5, recommande: 1.5, solide: 1.5, robuste: 1.5,
  durable: 1.5, resistant: 1.5, resistante: 1.5, tient: 0.8, efficace: 1.5, precis: 1.2, precise: 1.2,
  fiable: 1.5, leger: 1, legere: 1, doux: 1.2, douce: 1.2, moelleux: 1.2, ideal: 1.5, ideale: 1.5,
  impeccable: 2, nickel: 2, adore: 2, plaisir: 1.5, abordable: 1.2, polyvalent: 1.2, polyvalente: 1.2,
  maniable: 1.2, rassurant: 1.2, facile: 1, simple: 0.8, joli: 1, jolie: 1, beau: 1, belle: 1,
  pratique: 1, ajuste: 0.8, merveille: 2, bravo: 1.5, rapide: 0.8, stable: 1, puissant: 1.2,
};
const NEGATIFS = {
  decu: -2, decue: -2, decevant: -2, decevante: -2, mauvais: -1.5, mauvaise: -1.5, nul: -2, nulle: -2,
  trou: -1.5, troue: -1.5, usee: -1, usure: -1, cher: -1, chere: -1, cass: -2, casse: -2, cassee: -2,
  fragile: -1.5, serre: -0.8, serrent: -0.8, gratte: -1.5, irrite: -1.5, irritation: -1.5,
  ampoule: -1.5, lourd: -1, lourde: -1, bruit: -1, grince: -1.5, probleme: -1.5, defaut: -1.5,
  regret: -1.5, regrette: -1.5, dommage: -1, moyen: -0.6, moyenne: -0.6, bouloche: -1.5,
  detend: -1.2, detendue: -1.2, glisse: -1, deforme: -1.2, deformee: -1.2, crevaison: -1.2,
  inconfortable: -1.5, dur: -0.6, mal: -1.2, douleur: -1.5, retour: -0.5, rouille: -1.5,
  dangereux: -2, decolore: -1, perdu: -0.8, pire: -2, horrible: -2, eviter: -1.5, galere: -1.5,
};
const LEXIQUE_SENTIMENT = new Map();
for (const [m, p] of Object.entries({ ...POSITIFS, ...NEGATIFS })) LEXIQUE_SENTIMENT.set(racine(m), p);
// Racine exacte, ou préfixe pour les racines d'au moins 5 lettres (« detend » couvre « detendu »).
// Les racines courtes restent exactes : « trou » ne doit pas couvrir « trouve ».
function chargeDe(r) {
  const exact = LEXIQUE_SENTIMENT.get(r);
  if (exact !== undefined) return exact;
  for (const [cle, poids] of LEXIQUE_SENTIMENT) if (cle.length >= 5 && r.startsWith(cle)) return poids;
  return undefined;
}
// Après « trop », un mot neutre devient négatif (« trop petit »), un mot positif reste positif (« trop bien »).
const TROP = -1;

/**
 * Sentiment d'un texte. Renvoie { score ∈ [-1, 1], label, indices } où indices liste les mots
 * qui ont compté (utile pour expliquer le classement à l'écran).
 */
export function sentiment(texte) {
  const ms = mots(texte);
  let somme = 0;
  let negation = 0; // nombre de mots encore niés
  let attenteNe = false; // « ne … pas » : la négation court jusqu'au « pas » puis deux mots après
  let intensite = 1;
  let trop = false;
  const indices = [];
  for (const [i, m] of ms.entries()) {
    // « plus de crevaison », « plus d'irritation » : un « plus » suivi de « de » nie aussi.
    if (m === "plus" && !attenteNe && (ms[i + 1] === "de" || ms[i + 1] === "d")) {
      negation = 3;
      continue;
    }
    if (m === "ne" || m === "n") {
      attenteNe = true;
      continue;
    }
    // « plus » ne nie qu'après « ne » (« ne serre plus ») ; seul, il compare (« plus confortable »).
    if (NEGATIONS.has(m) && (m !== "plus" || attenteNe)) {
      negation = 3;
      attenteNe = false;
      continue;
    }
    if (m === "trop") {
      trop = true;
      continue;
    }
    if (INTENSIFS.has(m) && !LEXIQUE_SENTIMENT.has(racine(m))) {
      intensite = INTENSIFS.get(m);
      continue;
    }
    const r = racine(m);
    let poids = chargeDe(r);
    if (poids === undefined && trop && !MOTS_VIDES.has(m)) poids = TROP;
    if (poids !== undefined) {
      if (trop && poids < 0) poids *= 1.3;
      let p = poids * intensite;
      if (negation > 0 || attenteNe) p = -p * 0.8;
      somme += p;
      indices.push({ mot: m, poids: Math.round(p * 100) / 100 });
      intensite = 1;
      trop = false;
    } else if (!MOTS_VIDES.has(m)) {
      // Un mot sans charge consomme l'intensif et le « trop » en attente.
      intensite = 1;
      trop = false;
    }
    if (negation > 0) negation -= 1;
  }
  const score = Math.tanh(somme / 2.5);
  const label = score > 0.25 ? "positif" : score < -0.25 ? "negatif" : "mitige";
  return { score: Math.round(score * 1000) / 1000, label, indices };
}

export const LABELS_SENTIMENT = { positif: "Positif", mitige: "Mitigé", negatif: "Négatif" };

// ---------------------------------------------------------------------------------------------
// Avis : classement complet.

export function phrases(texte) {
  return String(texte)
    .split(/(?<=[.!?…])\s+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

/**
 * Analyse une liste d'avis { id, texte, note, niveau? }.
 * @param {string[]} vocabulaireTechnique mots qui signalent un avis technique (fiche, glossaire)
 */
export function analyserAvis(avis, vocabulaireTechnique = []) {
  const index = construireIndex(avis.map((a) => a.texte));
  const tech = new Set(vocabulaireTechnique.flatMap((m) => termes(m)));
  const SEUIL = 0.18;
  return avis.map((a, i) => {
    const vecteur = index.vecteurs[i];
    const scores = scoresThemes(vecteur);
    const themes = Object.entries(scores)
      .filter(([, s]) => s >= SEUIL)
      .sort((x, y) => y[1] - x[1])
      .map(([id]) => id);
    const sac = termes(a.texte);
    const nbTech = sac.filter((t) => tech.has(t) || /^[0-9]/.test(t)).length;
    const technicite = sac.length ? nbTech / sac.length : 0;
    return {
      ...a,
      themes: themes.length ? themes : ["general"],
      scoresThemes: scores,
      sentiment: sentiment(a.texte),
      technicite: Math.round(technicite * 1000) / 1000,
      vecteur,
    };
  });
}

/**
 * Pertinence d'un avis pour un niveau de lecteur.
 * Débutant : thèmes pratiques (taille, confort, entretien), peu de jargon, longueur moyenne.
 * Expert : jargon et chiffres, thèmes performance et solidité.
 */
export function pertinence(avisAnalyse, niveau) {
  const s = avisAnalyse.scoresThemes;
  const longueur = Math.min(1, avisAnalyse.texte.length / 220);
  if (niveau === "expert") {
    return 2 * avisAnalyse.technicite + s.performance + s.solidite + 0.3 * longueur;
  }
  return s.taille + s.confort + s.entretien + 0.4 * longueur - 2 * avisAnalyse.technicite;
}

const TRIS = {
  pertinence: (niveau) => (a, b) => pertinence(b, niveau) - pertinence(a, niveau),
  positifs: () => (a, b) => b.sentiment.score - a.sentiment.score,
  negatifs: () => (a, b) => a.sentiment.score - b.sentiment.score,
  note: () => (a, b) => b.note - a.note,
};

/** Filtre ({ theme, sentiment }) puis trie ("pertinence" | "positifs" | "negatifs" | "note"). */
export function filtrerTrier(analyses, { theme = "tous", sentiment: senti = "tous", tri = "pertinence", niveau = "debutant" } = {}) {
  return analyses
    .filter((a) => theme === "tous" || a.themes.includes(theme))
    .filter((a) => senti === "tous" || a.sentiment.label === senti)
    .sort((TRIS[tri] ?? TRIS.pertinence)(niveau));
}

/**
 * Résumé extractif « ce que disent les avis » : pour chaque thème, la phrase la plus proche
 * du centre du thème (centroïde TF-IDF), avec la part d'avis positifs et négatifs.
 */
export function resumer(analyses, { maxThemes = 6 } = {}) {
  const parTheme = new Map();
  for (const a of analyses) for (const t of a.themes) if (t !== "general") {
    if (!parTheme.has(t)) parTheme.set(t, []);
    parTheme.get(t).push(a);
  }
  const index = construireIndex(analyses.flatMap((a) => phrases(a.texte)));
  const sortie = [];
  const dejaCitees = new Set();
  // Thèmes les plus fréquents d'abord : ils choisissent leur citation en premier.
  for (const [theme, liste] of [...parTheme].sort((a, b) => b[1].length - a[1].length)) {
    const candidates = [];
    for (const a of liste) {
      for (const p of phrases(a.texte)) {
        const v = vectoriser(index, p);
        if (scoresThemes(v)[theme] > 0) candidates.push({ avis: a, phrase: p, v });
      }
    }
    if (!candidates.length) continue;
    const positifs = liste.filter((a) => a.sentiment.label === "positif").length;
    const negatifs = liste.filter((a) => a.sentiment.label === "negatif").length;
    const tendance = positifs > negatifs * 2 ? "positif" : negatifs > positifs ? "negatif" : "mitige";
    const centre = new Map();
    for (const c of candidates) for (const [t, p] of c.v) centre.set(t, (centre.get(t) ?? 0) + p / candidates.length);
    // La citation doit illustrer la tendance : on préfère les phrases du même sentiment.
    // Puis une phrase pas encore citée par un autre thème, si possible.
    let pool = candidates.filter((c) => tendance === "mitige" || sentiment(c.phrase).label === tendance);
    if (!pool.length) pool = candidates;
    const neuves = pool.filter((c) => !dejaCitees.has(c.phrase));
    if (neuves.length) pool = neuves;
    let meilleure = null;
    let meilleurScore = -Infinity;
    for (const c of pool) {
      const s = cosinus(c.v, centre) + 0.15 * Math.abs(sentiment(c.phrase).score);
      if (s > meilleurScore) {
        meilleurScore = s;
        meilleure = c;
      }
    }
    dejaCitees.add(meilleure.phrase);
    sortie.push({
      theme,
      label: THEMES[theme].label,
      nombre: liste.length,
      positifs,
      negatifs,
      tendance,
      citation: meilleure.phrase,
      avisId: meilleure.avis.id,
    });
  }
  return sortie.sort((a, b) => b.nombre - a.nombre).slice(0, maxThemes);
}

// ---------------------------------------------------------------------------------------------
// Accessoires : similarité cosinus entre la fiche du produit et chaque accessoire.

/**
 * @param {string} texteProduit
 * @param {{ id: string, nom: string, texte: string }[]} accessoires
 * @returns {{ accessoire, score: number, termesCommuns: string[] }[]} triés, score > seuil
 */
/** Racine -> premier mot rencontré, accents compris, pour afficher « chaussettes » plutôt que « chaussett ». */
export function formes(texte) {
  const carte = new Map();
  for (const m of String(texte).toLowerCase().match(/[\p{L}0-9]+/gu) ?? []) {
    const r = racine(normaliser(m));
    if (!carte.has(r)) carte.set(r, m);
  }
  return carte;
}

export function accessoiresSimilaires(texteProduit, accessoires, { k = 4, seuil = 0.04 } = {}) {
  const textes = accessoires.map((a) => `${a.nom} ${a.texte}`);
  const index = construireIndex([texteProduit, ...textes]);
  const vp = index.vecteurs[0];
  return accessoires
    .map((accessoire, i) => {
      const va = index.vecteurs[i + 1];
      const lisibles = formes(textes[i]);
      const communs = [...va.keys()]
        .filter((t) => vp.has(t))
        .sort((x, y) => vp.get(y) * va.get(y) - vp.get(x) * va.get(x))
        .slice(0, 3)
        .map((t) => lisibles.get(t) ?? t);
      return { accessoire, score: Math.round(cosinus(vp, va) * 1000) / 1000, termesCommuns: communs };
    })
    .filter((r) => r.score > seuil)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
