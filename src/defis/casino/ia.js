// IA du Casino du Temps : recherche d'information et recommandation classiques, sans LLM.
// - TF-IDF sur les textes du catalogue (titre, résumé, détails), similarité cosinus.
// - Profil d'intérêts du visiteur (fiches vues, aimées, paris gagnés ou perdus).
// - Choix de la prochaine carte (difficulté adaptative), visite personnalisée, explication en une phrase.
// Module pur : aucun accès au DOM ni au stockage, testable avec Node.

const MOTS_VIDES = new Set(
  (
    "a au aux avec ce ces cet cette dans de des du elle elles en et est eux il ils je la le les leur leurs lui " +
    "ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que qui sa se ses son sont sur ta te tes " +
    "toi ton tu un une vos votre vous y d l s n c j m t qu ete etre avoir fait plus moins tout tous toute toutes " +
    "comme sans selon chaque peut aussi entre sous apres avant lors dont ainsi ici chez tres bien deux trois " +
    "premiere premier fois annee ans an scenario fictif imagine imaginee contre environ sept dix cent mille " +
    "pourrait pourraient permet permettent rend grace partie partie"
  ).split(" "),
);

/** Minuscules, sans accents, découpé en mots ; mots vides et nombres retirés ; pluriel simple ramené au singulier. */
export function tokeniser(texte) {
  return String(texte ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((mot) => mot.length > 2 && !/^\d+$/.test(mot) && !MOTS_VIDES.has(mot))
    .map((mot) => (mot.length > 4 && /[sx]$/.test(mot) ? mot.slice(0, -1) : mot));
}

function texteExpo(expo) {
  // Le titre compte double : il résume le thème.
  return `${expo.title} ${expo.title} ${expo.summary} ${expo.details}`;
}

function normaliser(vecteur) {
  let norme = 0;
  for (const v of vecteur.values()) norme += v * v;
  norme = Math.sqrt(norme);
  if (norme > 0) for (const [k, v] of vecteur) vecteur.set(k, v / norme);
  return vecteur;
}

/** Cosinus entre deux vecteurs creux (Map terme -> poids). */
export function cosinus(a, b) {
  if (!a?.size || !b?.size) return 0;
  const [petit, grand] = a.size < b.size ? [a, b] : [b, a];
  let produit = 0;
  for (const [k, v] of petit) {
    const w = grand.get(k);
    if (w) produit += v * w;
  }
  let na = 0;
  let nb = 0;
  for (const v of a.values()) na += v * v;
  for (const v of b.values()) nb += v * v;
  return na && nb ? produit / Math.sqrt(na * nb) : 0;
}

/**
 * Construit l'index TF-IDF : un vecteur normalisé par exposition et la matrice de similarité.
 * idf(t) = ln((1 + N) / (1 + df(t))) + 1 (lissage classique).
 */
export function construireIndex(expositions) {
  const documents = expositions.map((expo) => tokeniser(texteExpo(expo)));
  const df = new Map();
  for (const mots of documents) for (const mot of new Set(mots)) df.set(mot, (df.get(mot) ?? 0) + 1);
  const n = documents.length;
  const idf = new Map([...df].map(([mot, d]) => [mot, Math.log((1 + n) / (1 + d)) + 1]));

  const vecteurs = new Map();
  expositions.forEach((expo, i) => {
    const tf = new Map();
    for (const mot of documents[i]) tf.set(mot, (tf.get(mot) ?? 0) + 1);
    const v = new Map();
    for (const [mot, f] of tf) v.set(mot, (1 + Math.log(f)) * idf.get(mot));
    vecteurs.set(expo.id, normaliser(v));
  });

  // Forme lisible de chaque terme (avec accents), pour les explications.
  const formes = new Map();
  for (const expo of expositions) {
    for (const mot of texteExpo(expo).split(/[^\p{L}\p{N}]+/u)) {
      const terme = tokeniser(mot)[0];
      if (terme && !formes.has(terme)) formes.set(terme, mot.toLowerCase());
    }
  }

  const parId = new Map(expositions.map((e) => [e.id, e]));
  const similarites = new Map();
  for (const a of expositions) {
    const ligne = new Map();
    for (const b of expositions) if (a.id !== b.id) ligne.set(b.id, cosinus(vecteurs.get(a.id), vecteurs.get(b.id)));
    similarites.set(a.id, ligne);
  }

  return {
    expositions,
    parId,
    vecteurs,
    idf,
    /** Similarité cosinus entre deux expositions (0 à 1). */
    sim: (a, b) => (a === b ? 1 : (similarites.get(a)?.get(b) ?? 0)),
    /** Les k expositions les plus proches de `id`, avec leur score. */
    voisins(id, k = 3, filtre = () => true) {
      return [...(similarites.get(id) ?? [])]
        .filter(([autre]) => filtre(parId.get(autre)))
        .sort((x, y) => y[1] - x[1])
        .slice(0, k)
        .map(([autre, score]) => ({ expo: parId.get(autre), score }));
    },
    /** Termes qui pèsent le plus dans la ressemblance entre deux fiches (pour expliquer). */
    termesCommuns(a, b, k = 3) {
      const va = vecteurs.get(a);
      const vb = vecteurs.get(b);
      if (!va || !vb) return [];
      return [...va]
        .filter(([mot]) => vb.has(mot))
        .map(([mot, w]) => [mot, w * vb.get(mot)])
        .sort((x, y) => y[1] - x[1])
        .slice(0, k)
        .map(([mot]) => formes.get(mot) ?? mot);
    },
  };
}

// ---------- Profil du visiteur ----------

export function profilVide() {
  return { vus: {}, reussis: {}, rates: {}, aimes: [], collection: {}, serie: 0 };
}

/** Statistiques de paris par bâtiment : { [buildingId]: { essais, reussis } }. */
export function statsParBatiment(profil, index) {
  const stats = {};
  for (const expo of index.expositions) {
    const s = (stats[expo.buildingId] ??= { essais: 0, reussis: 0 });
    const ok = profil.reussis[expo.id] ?? 0;
    const ko = profil.rates[expo.id] ?? 0;
    s.essais += ok + ko;
    s.reussis += ok;
  }
  return stats;
}

/**
 * Vecteur d'intérêt : somme pondérée des fiches aimées (x3), collectionnées (x1) et vues (x0,5).
 * Vecteur de faiblesse : somme des fiches ratées.
 */
export function vecteursProfil(profil, index) {
  const interet = new Map();
  const faiblesse = new Map();
  const ajouter = (cible, id, poids) => {
    const v = index.vecteurs.get(id);
    if (!v || poids <= 0) return;
    for (const [mot, w] of v) cible.set(mot, (cible.get(mot) ?? 0) + w * poids);
  };
  for (const id of profil.aimes) ajouter(interet, id, 3);
  for (const [id, n] of Object.entries(profil.collection)) ajouter(interet, id, Math.min(n, 2));
  for (const [id, n] of Object.entries(profil.vus)) ajouter(interet, id, 0.5 * Math.min(n, 2));
  for (const [id, n] of Object.entries(profil.rates)) ajouter(faiblesse, id, n);
  return { interet, faiblesse };
}

/** Fiche de référence la plus proche de `id` parmi `ids` (pour l'explication). */
function plusProche(index, id, ids) {
  let meilleur = null;
  for (const autre of ids) {
    if (autre === id || !index.parId.has(autre)) continue;
    const score = index.sim(id, autre);
    if (!meilleur || score > meilleur.score) meilleur = { id: autre, score };
  }
  return meilleur;
}

const NOMS_BATIMENTS = {
  energie: "Énergie",
  sante: "Santé",
  biodiversite: "Biodiversité",
  espace: "Espace",
  informatique: "Informatique",
  societe: "Société",
};
export const nomBatiment = (id) => NOMS_BATIMENTS[id] ?? id;

/** Une phrase qui dit pourquoi cette fiche est proposée. Ne révèle jamais la période. */
export function expliquer(index, profil, id) {
  const expo = index.parId.get(id);
  const rates = Object.keys(profil.rates).filter((x) => x !== id);
  const aimes = profil.aimes.filter((x) => x !== id);
  const rate = plusProche(index, id, rates);
  const aime = plusProche(index, id, aimes);
  const seuil = 0.03; // textes courts : les similarités utiles vont de 0,03 à 0,2
  const termes = (autre) => {
    const t = index.termesCommuns(id, autre, 2);
    return t.length ? ` (mots en commun : ${t.join(", ")})` : "";
  };
  if (rate && rate.score >= seuil && (!aime || rate.score >= aime.score)) {
    return `Proche de « ${index.parId.get(rate.id).title} », sur laquelle vous vous êtes trompé·e${termes(rate.id)}.`;
  }
  if (aime && aime.score >= seuil) {
    return `Proche de « ${index.parId.get(aime.id).title} », que vous avez aimée${termes(aime.id)}.`;
  }
  const stats = statsParBatiment(profil, index)[expo.buildingId];
  const theme = nomBatiment(expo.buildingId);
  if (!stats.essais) return `Thème encore inexploré : ${theme}.`;
  const erreurs = stats.essais - stats.reussis;
  if (erreurs * 2 >= stats.essais) return `Thème ${theme}, où vous vous êtes trompé·e ${erreurs} fois sur ${stats.essais} : on s'entraîne.`;
  return `Thème ${theme} : ${stats.reussis} bonne(s) réponse(s) sur ${stats.essais}, on varie.`;
}

/**
 * Choisit la prochaine carte du jeu « Vrai ou Futur ? ».
 * Score = nouveauté + taux d'erreur du thème + ressemblance avec ce que le visiteur rate
 *         + ressemblance avec ce qu'il aime + un peu de hasard. Les dernières cartes sont exclues.
 */
export function choisirCarte(index, profil, { recentes = [], rng = Math.random } = {}) {
  const { interet, faiblesse } = vecteursProfil(profil, index);
  const stats = statsParBatiment(profil, index);
  const exclues = new Set(recentes.slice(-6));
  // La période est tirée à pile ou face AVANT l'adaptation : la probabilité affichée (50 %)
  // reste vraie, et l'IA ne peut pas trahir la réponse en servant toujours le même type de fiche.
  const periode = rng() < 0.5 ? "history" : "future";
  let candidates = index.expositions.filter((e) => e.period === periode && !exclues.has(e.id));
  if (!candidates.length) candidates = index.expositions.filter((e) => e.period === periode);

  let meilleure = null;
  for (const expo of candidates) {
    const s = stats[expo.buildingId];
    const tauxErreur = (s.essais - s.reussis + 1) / (s.essais + 2); // lissage de Laplace
    const jouee = (profil.reussis[expo.id] ?? 0) + (profil.rates[expo.id] ?? 0);
    const score =
      (jouee ? 0 : 1) +
      1.2 * tauxErreur +
      1.5 * cosinus(faiblesse, index.vecteurs.get(expo.id)) +
      0.6 * cosinus(interet, index.vecteurs.get(expo.id)) -
      (profil.reussis[expo.id] ? 0.8 : 0) +
      0.5 * rng();
    if (!meilleure || score > meilleure.score) meilleure = { expo, score };
  }
  return { expo: meilleure.expo, raison: expliquer(index, profil, meilleure.expo.id) };
}

/**
 * Mini-visite de 3 fiches à partir d'un secteur de la roulette (bâtiment + période).
 * 1) l'ancre : la fiche du secteur la plus proche des intérêts (ou la moins vue) ;
 * 2) et 3) les fiches d'autres secteurs les plus proches de l'ancre, en privilégiant l'inédit,
 *    avec au moins une fiche de l'autre période pour comparer réel et imaginé.
 */
export function visitePersonnalisee(index, profil, { buildingId, period }, rng = Math.random) {
  const { interet } = vecteursProfil(profil, index);
  const dejaVu = (id) => (profil.vus[id] ?? 0) > 0;
  const secteur = index.expositions.filter((e) => e.buildingId === buildingId && e.period === period);
  const aDesInterets = interet.size > 0;
  const ancre = secteur
    .map((expo) => ({
      expo,
      score:
        (aDesInterets ? cosinus(interet, index.vecteurs.get(expo.id)) : 0) + (dejaVu(expo.id) ? 0 : 0.3) + 0.05 * rng(),
    }))
    .sort((a, b) => b.score - a.score)[0].expo;

  const etapes = [
    {
      expo: ancre,
      raison: aDesInterets
        ? `Dans le secteur tiré, c'est la fiche la plus proche de vos centres d'intérêt.`
        : `Point de départ tiré par la roulette.`,
    },
  ];
  const pris = new Set([ancre.id]);
  const autres = index
    .voisins(ancre.id, index.expositions.length, (e) => !(e.buildingId === buildingId && e.period === period))
    // Petit bonus au même bâtiment (cohérence de la visite) et aux fiches jamais ouvertes.
    .map((v) => ({ ...v, score: v.score + (v.expo.buildingId === buildingId ? 0.04 : 0) + (dejaVu(v.expo.id) ? 0 : 0.02) }))
    .sort((a, b) => b.score - a.score);

  const autrePeriode = autres.find((v) => v.expo.period !== period);
  const premier = autres[0];
  const choix = [premier, autrePeriode && autrePeriode !== premier ? autrePeriode : autres[1]];
  for (const v of choix) {
    if (!v || pris.has(v.expo.id)) continue;
    pris.add(v.expo.id);
    const termes = index.termesCommuns(ancre.id, v.expo.id, 2);
    etapes.push({
      expo: v.expo,
      raison: `Proche de « ${ancre.title} »${termes.length ? ` (mots en commun : ${termes.join(", ")})` : ""}.`,
    });
  }
  for (const v of autres) {
    if (etapes.length >= 3) break;
    if (pris.has(v.expo.id)) continue;
    pris.add(v.expo.id);
    etapes.push({ expo: v.expo, raison: `Proche de « ${ancre.title} ».` });
  }
  return etapes;
}
