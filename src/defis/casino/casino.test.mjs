// Tests de la logique pure du Casino du Temps. Lancer : node src/defis/casino/casino.test.mjs
import assert from "node:assert/strict";
import { musee } from "../../data/musee-catalogue.js";
import { choisirCarte, construireIndex, cosinus, expliquer, profilVide, tokeniser, visitePersonnalisee } from "./ia.js";
import {
  composition,
  cote,
  evaluerPari,
  indiceCarte,
  paiement,
  probaDansBooster,
  probaReussite,
  questionsQuiz,
  secteurs,
  tirerBooster,
  tirerQuestion,
  tirerSecteur,
} from "./jeu.js";

let n = 0;
const test = (nom, fn) => {
  fn();
  n += 1;
  console.log(`ok - ${nom}`);
};

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function graine(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const expos = musee.exposition;
const t0 = performance.now();
const index = construireIndex(expos);
const dureeIndex = performance.now() - t0;

test("tokeniser : accents, mots vides, pluriels, nombres", () => {
  assert.deepEqual(tokeniser("Les éoliennes et 2046 panneaux solaires"), ["eolienne", "panneau", "solaire"]);
});

test("cosinus : identique = 1, disjoint = 0", () => {
  const a = new Map([["x", 1], ["y", 2]]);
  assert.ok(Math.abs(cosinus(a, a) - 1) < 1e-9);
  assert.equal(cosinus(a, new Map([["z", 3]])), 0);
  assert.equal(cosinus(a, new Map()), 0);
});

test(`index TF-IDF : 36 vecteurs normés, similarité symétrique, construit en ${dureeIndex.toFixed(1)} ms`, () => {
  assert.equal(index.vecteurs.size, 36);
  for (const v of index.vecteurs.values()) {
    const norme = Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0));
    assert.ok(Math.abs(norme - 1) < 1e-9);
  }
  assert.ok(Math.abs(index.sim("sante:vaccin-arn", "sante:vaccins-locaux") - index.sim("sante:vaccins-locaux", "sante:vaccin-arn")) < 1e-12);
});

test("similarité pertinente : les fiches « vaccin » se ressemblent", () => {
  const voisins = index.voisins("sante:vaccin-arn", 3).map((v) => v.expo.id);
  assert.ok(voisins.some((id) => id.includes("vaccin")), `voisins de vaccin-arn : ${voisins}`);
  assert.ok(index.termesCommuns("sante:vaccin-arn", "sante:vaccins-locaux").some((m) => m.startsWith("vaccin")));
});

test("indice de carte : années masquées, mention « Scénario fictif » retirée", () => {
  for (const e of expos) {
    const texte = indiceCarte(e).map((s) => (s.masque ? "????" : s.texte)).join("");
    assert.ok(!/\b(19|20)\d{2}\b/.test(texte), `année visible : ${e.id}`);
    assert.ok(!/sc[ée]nario fictif/i.test(texte), `mention fiction visible : ${e.id}`);
    assert.match(texte, /^[A-ZÀ-Ý]/, `majuscule initiale : ${e.id}`);
  }
});

test("cotes : équitables (espérance nulle), bornées, indice année = 1", () => {
  assert.equal(probaReussite({ essais: 0, reussis: 0 }), 0.5);
  assert.equal(cote(0.5), 2);
  assert.equal(cote(0.25), 4);
  assert.equal(cote(0.5, { indiceAnnee: true }), 1);
  assert.equal(probaReussite({ essais: 100, reussis: 100 }), 0.9);
  assert.equal(probaReussite({ essais: 100, reussis: 0 }), 0.2);
  for (const p of [0.2, 0.3, 0.5, 0.75, 0.9]) {
    const esperance = p * cote(p) - 1;
    assert.ok(Math.abs(esperance) < 0.06, `espérance ${esperance} pour p=${p}`);
  }
  assert.deepEqual(paiement(2, 2), { total: 4, net: 2 });
  assert.deepEqual(paiement(0, 3.3), { total: 0, net: 0 });
});

test("cote adaptative : un thème raté paie plus qu'un thème réussi", () => {
  const profil = profilVide();
  profil.rates["espace:dart"] = 3;
  profil.reussis["sante:crispr"] = 3;
  const espace = evaluerPari(index, profil, index.parId.get("espace:james-webb"));
  const sante = evaluerPari(index, profil, index.parId.get("sante:vaccin-arn"));
  assert.ok(espace.cote > sante.cote, `${espace.cote} > ${sante.cote}`);
});

test("sabot : 18 réelles, 18 imaginées", () => {
  assert.deepEqual(composition(expos), { reel: 18, futur: 18, total: 36 });
});

test("carte adaptative : favorise le thème raté, explication qui cite l'erreur", () => {
  const profil = profilVide();
  for (const id of ["espace:dart", "espace:james-webb", "espace:base-lunaire"]) profil.rates[id] = 2;
  const comptes = {};
  const rng = graine(42);
  for (let i = 0; i < 300; i += 1) {
    const { expo } = choisirCarte(index, profil, { rng });
    comptes[expo.buildingId] = (comptes[expo.buildingId] ?? 0) + 1;
  }
  const max = Object.entries(comptes).sort((a, b) => b[1] - a[1])[0][0];
  assert.equal(max, "espace", JSON.stringify(comptes));
  const { raison } = choisirCarte(index, profil, { rng: graine(1) });
  assert.ok(raison.length > 10);
  assert.match(expliquer(index, profil, "espace:orbite-nettoyee"), /trompé/);
});

test("carte : exclut les cartes récentes et n'écrit jamais la période dans la raison", () => {
  const profil = profilVide();
  const recentes = expos.slice(0, 6).map((e) => e.id);
  for (let i = 0; i < 50; i += 1) {
    const { expo, raison } = choisirCarte(index, profil, { recentes, rng: graine(i) });
    assert.ok(!recentes.includes(expo.id));
    assert.ok(!/r[ée]el|fiction|imagin|futur/i.test(raison), raison);
  }
});

test("carte : 50 % réel / 50 % futur même avec un profil biaisé (la cote affichée reste vraie)", () => {
  const profil = profilVide();
  for (const e of expos.filter((x) => x.period === "history").slice(0, 8)) profil.rates[e.id] = 3;
  const rng = graine(2024);
  let reel = 0;
  const essais = 4000;
  for (let i = 0; i < essais; i += 1) if (choisirCarte(index, profil, { rng }).expo.period === "history") reel += 1;
  assert.ok(Math.abs(reel / essais - 0.5) < 0.03, `part réelle ${reel / essais}`);
});

test("explication : « proche de … que vous avez aimée »", () => {
  const profil = profilVide();
  profil.aimes.push("sante:vaccin-arn");
  assert.match(expliquer(index, profil, "sante:vaccins-locaux"), /Proche de « Les vaccins à ARN messager », que vous avez aimée/);
});

test("roulette : 12 secteurs distincts, chacun 3 fiches, tirage uniforme", () => {
  const liste = secteurs();
  assert.equal(liste.length, 12);
  assert.equal(new Set(liste.map((s) => s.nom)).size, 12);
  for (const s of liste) assert.equal(expos.filter((e) => e.buildingId === s.buildingId && e.period === s.period).length, 3);
  const rng = graine(7);
  const comptes = new Array(12).fill(0);
  for (let i = 0; i < 12000; i += 1) comptes[tirerSecteur(rng).index] += 1;
  for (const c of comptes) assert.ok(c > 850 && c < 1150, `secteur tiré ${c} fois sur 12000`);
  assert.equal(tirerSecteur(() => 0.999999).index, 11);
});

test("visite : 3 fiches distinctes, ancre dans le secteur, l'autre période représentée, raisons", () => {
  const profil = profilVide();
  profil.aimes.push("energie:led-bleue");
  for (const s of secteurs()) {
    const etapes = visitePersonnalisee(index, profil, s, graine(3));
    assert.equal(etapes.length, 3);
    assert.equal(new Set(etapes.map((e) => e.expo.id)).size, 3);
    assert.equal(etapes[0].expo.buildingId, s.buildingId);
    assert.equal(etapes[0].expo.period, s.period);
    assert.ok(etapes.some((e) => e.expo.period !== s.period), `pas d'autre période pour ${s.nom}`);
    for (const e of etapes) assert.ok(e.raison.length > 5);
  }
});

test("booster : 3 cartes distinctes, favorise les thèmes inexplorés, proba exacte cohérente", () => {
  const profil = profilVide();
  for (const e of expos.filter((x) => x.buildingId !== "societe")) profil.collection[e.id] = 1;
  const rng = graine(99);
  let societe = 0;
  let tirees = 0;
  for (let i = 0; i < 2000; i += 1) {
    const { cartes } = tirerBooster(expos, profil, rng);
    assert.equal(new Set(cartes.map((c) => c.id)).size, 3);
    societe += cartes.filter((c) => c.buildingId === "societe").length;
    tirees += 3;
  }
  // 6 cartes sur 36 (17 %) mais sorties bien plus souvent car inexplorées et absentes.
  assert.ok(societe / tirees > 0.4, `part Société : ${(societe / tirees).toFixed(2)}`);

  const vide = profilVide();
  const id = expos.find((e) => e.year === 2046).id;
  const exacte = probaDansBooster(expos, vide, id);
  assert.ok(Math.abs(exacte - 3 / 36) < 1e-9, `profil vide : poids égaux, 3/36 attendu, obtenu ${exacte}`);
  const total = expos.reduce((s, e) => s + probaDansBooster(expos, profil, e.id), 0);
  assert.ok(Math.abs(total - 3) < 1e-9, `somme des probabilités = 3 cartes, obtenu ${total}`);
  let jackpots = 0;
  const r2 = graine(5);
  for (let i = 0; i < 20000; i += 1) if (tirerBooster(expos, vide, r2).jackpot) jackpots += 1;
  assert.ok(Math.abs(jackpots / 20000 - exacte) < 0.01, `simulation ${jackpots / 20000} vs exacte ${exacte}`);
});

test("quiz : 18 questions valides, pas de répétition immédiate", () => {
  const qs = questionsQuiz(musee.quiz);
  assert.equal(qs.length, 18);
  for (const q of qs) assert.ok(q.answer >= 0 && q.answer < q.choices.length);
  const posees = [];
  const rng = graine(11);
  for (let i = 0; i < 9; i += 1) {
    const q = tirerQuestion(qs, posees, rng);
    assert.ok(!posees.includes(q.question));
    posees.push(q.question);
  }
});

const memoire = process.memoryUsage().heapUsed / 1024 / 1024;
console.log(`\n${n} tests réussis. Index TF-IDF : ${dureeIndex.toFixed(1)} ms, ${index.idf.size} termes. Tas Node : ${memoire.toFixed(1)} Mo.`);
