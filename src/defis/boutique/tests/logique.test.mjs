// Tests de la logique de la boutique (sans navigateur) : node --test src/defis/boutique/tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { sentiment, analyserAvis, filtrerTrier, resumer, accessoiresSimilaires, racine, pertinence } from "../ia.js";
import { tailleChaussettes, grilleChaussettes, tailleVelo, grilleVelo, chargeVelo, largeurPlanche } from "../tailles.js";
import { PRODUITS, ORDRE, ACCESSOIRES, texteProduit } from "../produits.js";
import { profilDe, modulesVisibles } from "../profils.js";

test("racinisation légère", () => {
  assert.equal(racine("confortables"), racine("confortable"));
  assert.equal(racine("trouees"), "trou");
  assert.equal(racine("grattent"), "gratt");
});

test("sentiment : polarité, négation, intensifs, « trop »", () => {
  assert.equal(sentiment("Très confortables, je recommande.").label, "positif");
  assert.equal(sentiment("Trouées au talon, déçu.").label, "negatif");
  assert.equal(sentiment("Elles ne grattent pas.").label, "positif");
  assert.equal(sentiment("Pas confortable du tout.").label, "negatif");
  assert.equal(sentiment("Trop petites pour moi.").label, "negatif");
  assert.equal(sentiment("Trop bien !").label, "positif");
  assert.ok(sentiment("Vraiment excellent").score > sentiment("excellent").score);
  // « plus » seul compare, il ne nie pas.
  assert.equal(sentiment("Plus confortables que les anciennes.").label, "positif");
  assert.equal(sentiment("Plus de crevaison depuis.").label, "positif");
  assert.equal(sentiment("Livrées mardi.").label, "mitige");
});

test("chaque avis d'exemple reçoit un sentiment cohérent avec sa note", () => {
  let accords = 0;
  let total = 0;
  for (const id of ORDRE) {
    for (const a of analyserAvis(PRODUITS[id].avis, PRODUITS[id].vocabulaireTechnique)) {
      total += 1;
      const attendu = a.note >= 4 ? "positif" : a.note <= 2 ? "negatif" : null;
      if (attendu === null || a.sentiment.label === attendu) accords += 1;
      else console.log(`  désaccord ${a.id} (note ${a.note}) : ${a.sentiment.label} ${a.sentiment.score}`);
    }
  }
  console.log(`  accord note/sentiment : ${accords}/${total}`);
  assert.ok(accords / total >= 0.85, `accord trop faible : ${accords}/${total}`);
});

test("thèmes des avis", () => {
  const analyses = analyserAvis(PRODUITS.chaussettes.avis, PRODUITS.chaussettes.vocabulaireTechnique);
  const par = Object.fromEntries(analyses.map((a) => [a.id, a.themes]));
  for (const a of analyses) console.log(`  ${a.id} ${a.themes.join(",")} ${a.sentiment.label}`);
  assert.ok(par.c4.includes("taille"), "c4 parle de taille");
  assert.ok(par.c3.includes("solidite"), "c3 parle de solidité");
  assert.ok(par.c2.includes("prix"), "c2 parle de prix");
  assert.ok(par.c1.includes("confort"), "c1 parle de confort");
  const v = analyserAvis(PRODUITS.velo.avis, PRODUITS.velo.vocabulaireTechnique);
  const pv = Object.fromEntries(v.map((a) => [a.id, a.themes]));
  for (const a of v) console.log(`  ${a.id} ${a.themes.join(",")} ${a.sentiment.label} tech=${a.technicite}`);
  assert.ok(pv.v1.includes("performance"));
  assert.ok(pv.v7.includes("taille"));
  assert.ok(pv.v12.includes("entretien"));
  // « j'ai pris la taille M » ne parle pas de prix.
  assert.ok(!pv.v2.includes("prix") && !par.c4.includes("prix"));
});

test("filtres et tris", () => {
  const analyses = analyserAvis(PRODUITS.velo.avis, PRODUITS.velo.vocabulaireTechnique);
  const negatifs = filtrerTrier(analyses, { sentiment: "negatif" });
  assert.ok(negatifs.length >= 2 && negatifs.every((a) => a.sentiment.label === "negatif"));
  const taille = filtrerTrier(analyses, { theme: "taille" });
  assert.ok(taille.length >= 2 && taille.every((a) => a.themes.includes("taille")));
  const tri = filtrerTrier(analyses, { tri: "positifs" });
  for (let i = 1; i < tri.length; i++) assert.ok(tri[i - 1].sentiment.score >= tri[i].sentiment.score);
  // Le premier avis « expert » est plus technique que le premier avis « débutant ».
  const exp = filtrerTrier(analyses, { niveau: "expert" })[0];
  const deb = filtrerTrier(analyses, { niveau: "debutant" })[0];
  console.log(`  premier expert ${exp.id} (tech ${exp.technicite}), premier débutant ${deb.id} (tech ${deb.technicite})`);
  assert.ok(exp.technicite > deb.technicite);
  assert.ok(pertinence(exp, "expert") >= pertinence(deb, "expert"));
});

test("résumé extractif", () => {
  for (const id of ORDRE) {
    const r = resumer(analyserAvis(PRODUITS[id].avis, PRODUITS[id].vocabulaireTechnique));
    assert.ok(r.length >= 2, `${id} : au moins deux thèmes`);
    for (const ligne of r) {
      const source = PRODUITS[id].avis.find((a) => a.id === ligne.avisId);
      assert.ok(source.texte.includes(ligne.citation), "la citation est extraite telle quelle");
    }
    console.log(`  ${id} : ${r.map((x) => `${x.theme}(${x.nombre},${x.tendance})`).join(" ")}`);
  }
});

test("accessoires par similarité", () => {
  const choix = Object.fromEntries(
    ORDRE.map((id) => [id, accessoiresSimilaires(texteProduit(PRODUITS[id]), ACCESSOIRES, { k: 4 }).map((r) => r.accessoire.id)]),
  );
  console.log("  ", JSON.stringify(choix));
  const velo = new Set(["pedales-auto", "valves-tubeless", "liquide-preventif", "stickers-cadre", "sacoches-fourche", "garde-boue", "pompe", "lubrifiant"]);
  const chaussettes = new Set(["filet-lavage", "kit-reprise", "chaussures-salle", "poignets"]);
  const planche = new Set(["roulements", "cle-skate", "grip"]);
  assert.ok(choix.velo.every((x) => velo.has(x)), "le vélo ne reçoit que des accessoires vélo");
  assert.ok(choix.chaussettes.filter((x) => chaussettes.has(x)).length >= 3, "chaussettes");
  assert.ok(choix.planche.filter((x) => planche.has(x)).length >= 2, "planche");
});

test("guide des tailles des chaussettes", () => {
  const g = grilleChaussettes(PRODUITS.chaussettes.taille.tailles);
  assert.deepEqual(g.map((x) => x.taille), ["35/38", "39/42", "43/46"]);
  assert.equal(tailleChaussettes(40, g).taille, "39/42");
  assert.equal(tailleChaussettes("38", g).taille, "35/38");
  const entre = tailleChaussettes("38,5", g);
  assert.equal(entre.statut, "entre");
  assert.equal(entre.taille, "39/42");
  assert.equal(entre.hypothese, true);
  assert.equal(tailleChaussettes(48, g).statut, "hors");
  assert.equal(tailleChaussettes("abc", g).statut, "invalide");
});

test("guide des tailles du vélo (grille lue dans la fiche)", () => {
  const g = grilleVelo(PRODUITS.velo.taille.grilleTexte);
  assert.deepEqual(
    g.map((x) => `${x.taille}:${x.min}-${x.max}`),
    ["XS:154-165", "S:165-173", "M:173-180", "L:180-188", "XL:188-200"],
  );
  assert.equal(tailleVelo(176, "", g).taille, "M");
  assert.equal(tailleVelo(160, undefined, g).taille, "XS");
  const limite = tailleVelo(173, "", g);
  assert.equal(limite.statut, "entre");
  assert.equal(limite.taille, "S", "entre deux tailles, la fiche conseille la plus petite");
  assert.equal(limite.voisine, "M");
  assert.equal(tailleVelo(145, "", g).statut, "hors");
  const avecJambes = tailleVelo(173, 85, g);
  assert.equal(avecJambes.hauteurSelle, 75);
  assert.ok(avecJambes.notes.some((n) => n.hypothese && n.texte.includes("M")), "jambes longues : essayer la voisine");
  assert.ok(tailleVelo(176, 300, g).notes[0].texte.startsWith("Entrejambe ignoré"));
});

test("charge maximale du vélo", () => {
  const r = PRODUITS.velo.situation.restriction;
  assert.equal(chargeVelo(80, 12, r).statut, "ok");
  assert.equal(chargeVelo(80, 12, r).marge, 18);
  assert.equal(chargeVelo(100, 15, r).statut, "trop");
  assert.equal(chargeVelo("", 5, r).statut, "invalide");
});

test("planche imaginaire", () => {
  assert.equal(largeurPlanche(41).taille, '8,0"');
  assert.equal(largeurPlanche(46).taille, '8,5"');
  assert.equal(PRODUITS.planche.source, "imaginaire");
});

test("profil caméléon : modules et bascule débutant / expert / anti-surcharge", () => {
  const c = profilDe("chaussettes", "debutant");
  const v = profilDe("velo", "expert");
  assert.equal(c.gabarit, "ludique");
  assert.equal(v.gabarit, "technique");
  assert.notDeepEqual(c.modules, v.modules, "les deux produits n'ont pas la même page");
  assert.equal(modulesVisibles("velo", { niveau: "expert", calme: false }).includes("glossaire"), false, "pas de glossaire pour l'expert");
  assert.equal(modulesVisibles("velo", { niveau: "debutant", calme: false }).includes("glossaire"), true);
  assert.deepEqual(modulesVisibles("velo", { niveau: "debutant", calme: true }), PRODUITS.velo.profil.modulesCalme);
  assert.notEqual(c.discours.accroche, profilDe("chaussettes", "expert").discours.accroche);
});
