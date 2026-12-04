// Règles du Casino du Temps : cotes transparentes, indices masqués, roulette, booster, quiz.
// Module pur (sans DOM ni stockage) : chaque tirage accepte un générateur `rng` pour les tests.

import { nomBatiment, statsParBatiment } from "./ia.js";

export const PERIODES = {
  history: { court: "Réel", long: "Réel (2006–2026)" },
  future: { court: "Futur imaginé", long: "Futur imaginé (2026–2046)" },
};

/** Probabilité estimée de bonne réponse sur un thème : (réussites + 1) / (essais + 2), bornée. */
export function probaReussite(stats) {
  const p = ((stats?.reussis ?? 0) + 1) / ((stats?.essais ?? 0) + 2);
  return Math.min(0.9, Math.max(0.2, p));
}

/**
 * Cote équitable = 1 / probabilité, arrondie au dixième. Espérance de gain nulle :
 * ici la maison ne prend aucune marge. Avec l'indice « année », la réponse est certaine : cote 1.
 */
export function cote(p, { indiceAnnee = false } = {}) {
  if (indiceAnnee) return 1;
  return Math.round(10 / p) / 10;
}

/** Ce que rapporte une mise gagnante (mise comprise), et le gain net. */
export function paiement(mise, c) {
  const total = Math.round(mise * c);
  return { total, net: total - mise };
}

/** Résumé de cote lisible pour une exposition et un profil. */
export function evaluerPari(index, profil, expo, { indiceAnnee = false } = {}) {
  const stats = statsParBatiment(profil, index)[expo.buildingId];
  const p = indiceAnnee ? 1 : probaReussite(stats);
  return { p, cote: cote(p, { indiceAnnee }), stats, theme: nomBatiment(expo.buildingId) };
}

/** Composition du sabot : combien de fiches réelles et imaginées. */
export function composition(expositions) {
  const reel = expositions.filter((e) => e.period === "history").length;
  return { reel, futur: expositions.length - reel, total: expositions.length };
}

/**
 * Indice affiché sur la carte : résumé sans la mention « Scénario fictif » et années masquées.
 * Renvoie des segments { texte } ou { masque: true } pour que l'interface choisisse le rendu.
 */
export function indiceCarte(expo) {
  let texte = String(expo.summary ?? "").replace(/^\s*sc[ée]nario fictif\s*:\s*/i, "");
  texte = texte.charAt(0).toUpperCase() + texte.slice(1);
  const segments = [];
  let dernier = 0;
  for (const m of texte.matchAll(/\b(?:19|20)\d{2}\b/g)) {
    if (m.index > dernier) segments.push({ texte: texte.slice(dernier, m.index) });
    segments.push({ masque: true });
    dernier = m.index + m[0].length;
  }
  if (dernier < texte.length) segments.push({ texte: texte.slice(dernier) });
  return segments;
}

// ---------- Roulette des époques ----------

export const BATIMENTS = ["energie", "sante", "biodiversite", "espace", "informatique", "societe"];

/** 12 secteurs : chaque bâtiment, alternativement réel puis imaginé. */
export function secteurs() {
  return BATIMENTS.flatMap((buildingId) =>
    ["history", "future"].map((period) => ({
      buildingId,
      period,
      nom: `${nomBatiment(buildingId)} · ${PERIODES[period].court}`,
    })),
  );
}

export function tirerSecteur(rng = Math.random) {
  const liste = secteurs();
  const i = Math.min(liste.length - 1, Math.floor(rng() * liste.length));
  return { index: i, secteur: liste[i] };
}

/** Pari plein sur un secteur : 1 chance sur 12, cote équitable 12. */
export const COTE_ROULETTE = 12;

// ---------- Booster de cartes ----------

export const PRIX_BOOSTER = 5;
export const BONUS_JACKPOT = 20;

/**
 * Poids d'une carte dans le booster : les thèmes peu explorés et les cartes absentes de la collection
 * sortent plus souvent. Poids = 1 + 3 x part inexplorée du bâtiment + 2 si carte non possédée.
 */
export function poidsBooster(expositions, profil) {
  const parBatiment = {};
  for (const e of expositions) {
    const b = (parBatiment[e.buildingId] ??= { total: 0, explore: 0 });
    b.total += 1;
    if ((profil.vus[e.id] ?? 0) > 0 || (profil.collection[e.id] ?? 0) > 0) b.explore += 1;
  }
  return expositions.map((e) => {
    const b = parBatiment[e.buildingId];
    const inexplore = 1 - b.explore / b.total;
    return { expo: e, poids: 1 + 3 * inexplore + ((profil.collection[e.id] ?? 0) > 0 ? 0 : 2) };
  });
}

/** Probabilité exacte qu'une carte donnée sorte dans un booster de 3 (tirage pondéré sans remise). */
export function probaDansBooster(expositions, profil, id) {
  const urne = poidsBooster(expositions, profil);
  const cible = urne.find((x) => x.expo.id === id);
  if (!cible) return 0;
  const w = cible.poids;
  const autres = urne.filter((x) => x !== cible).map((x) => x.poids);
  const W = urne.reduce((s, x) => s + x.poids, 0);
  let p = w / W;
  for (let i = 0; i < autres.length; i += 1) {
    const a = autres[i];
    p += (a / W) * (w / (W - a));
    for (let j = 0; j < autres.length; j += 1) {
      if (j === i) continue;
      const b = autres[j];
      p += (a / W) * (b / (W - a)) * (w / (W - a - b));
    }
  }
  return p;
}

/** Tirage pondéré sans remise de `n` cartes. Jackpot si une carte de l'an 2046 sort. */
export function tirerBooster(expositions, profil, rng = Math.random, n = 3) {
  const urne = poidsBooster(expositions, profil);
  const cartes = [];
  while (cartes.length < n && urne.length) {
    const total = urne.reduce((s, x) => s + x.poids, 0);
    let r = rng() * total;
    let i = 0;
    while (i < urne.length - 1 && r >= urne[i].poids) {
      r -= urne[i].poids;
      i += 1;
    }
    cartes.push(urne.splice(i, 1)[0].expo);
  }
  return { cartes, jackpot: cartes.some((c) => c.year === 2046) };
}

// ---------- Quiz pour regagner des jetons ----------

export const GAIN_QUIZ = 3;

export function questionsQuiz(quiz) {
  return Object.entries(quiz).flatMap(([buildingId, liste]) => liste.map((q) => ({ ...q, buildingId })));
}

/** Question suivante : on évite les dernières posées. */
export function tirerQuestion(questions, dejaPosees = [], rng = Math.random) {
  const recentes = new Set(dejaPosees.slice(-Math.floor(questions.length / 2)));
  const pool = questions.filter((q) => !recentes.has(q.question));
  const liste = pool.length ? pool : questions;
  return liste[Math.min(liste.length - 1, Math.floor(rng() * liste.length))];
}
