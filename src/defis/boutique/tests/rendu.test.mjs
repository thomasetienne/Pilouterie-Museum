// Test de fumée du rendu (DOM factice) : node --test src/defis/boutique/tests/rendu.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { installerDom, installerVoix } from "./mini-dom.mjs";

const dom = installerDom();
const enonces = installerVoix();
const { monter } = await import("../index.js");
const { PRODUITS, ORDRE } = await import("../produits.js");

const gains = [];
const jetons = { gagner: (n, motif) => gains.push([n, motif]) };

function boutons(racine, texte) {
  return racine.querySelectorAll("button").filter((b) => b.textContent.includes(texte));
}
function remplirEtValider(form, valeurs) {
  for (const [nom, v] of Object.entries(valeurs)) {
    const input = form.querySelectorAll("input").find((i) => i.getAttribute("name") === nom);
    assert.ok(input, `champ ${nom}`);
    input.value = v;
  }
  form.dispatchEvent({ type: "submit" });
}

const conteneur = dom.creer("div");
const nettoyer = await monter(conteneur, { jetons });
const racine = conteneur.querySelector(".bq");

test("la page se monte et propose les trois produits", () => {
  assert.ok(racine);
  const onglets = racine.querySelectorAll('[role="tab"]');
  assert.equal(onglets.length, 3);
  assert.equal(racine.querySelectorAll('[aria-selected="true"]').length, 1);
});

test("chaque produit, chaque niveau, avec et sans anti-surcharge : rendu sans erreur et modules attendus", async () => {
  const { profilDe } = await import("../profils.js");
  for (const id of ORDRE) {
    racine.querySelector(`#bq-onglet-${id}`).click();
    for (const niveau of ["debutant", "expert"]) {
      boutons(racine, niveau === "expert" ? "Expert" : "Débutant")[0].click();
      const attendus = profilDe(id, niveau).modules;
      const vus = racine.querySelectorAll(".bq-section").map((s) => s.getAttribute("data-module"));
      assert.deepEqual(vus, attendus, `${id} ${niveau}`);
      assert.equal(racine.getAttribute("data-gabarit"), PRODUITS[id].profil.gabarit);
      // Anti-surcharge : une rubrique à la fois, on les parcourt toutes.
      boutons(racine, "anti-surcharge")[0].click();
      assert.ok(racine.hasAttribute("data-calme"));
      const n = PRODUITS[id].profil.modulesCalme.length;
      for (let i = 0; i < n; i++) {
        assert.equal(racine.querySelectorAll(".bq-section").length, 1);
        if (i < n - 1) boutons(racine, "Suivant")[0].click();
      }
      assert.equal(boutons(racine, "Suivant")[0].disabled, true);
      boutons(racine, "anti-surcharge")[0].click();
      assert.ok(!racine.hasAttribute("data-calme"));
    }
  }
});

test("les deux produits Decathlon ont des pages différentes", () => {
  const sortie = {};
  for (const id of ["chaussettes", "velo"]) {
    racine.querySelector(`#bq-onglet-${id}`).click();
    sortie[id] = racine.querySelectorAll(".bq-section h4").map((h) => h.textContent);
  }
  assert.notDeepEqual(sortie.chaussettes, sortie.velo);
  console.log("  chaussettes :", sortie.chaussettes.join(" | "));
  console.log("  vélo        :", sortie.velo.join(" | "));
});

test("guides des tailles et récompense unique", () => {
  boutons(racine, "Débutant")[0].click();
  racine.querySelector("#bq-onglet-velo").click();
  const formVelo = racine.querySelector('[data-module="taille"] form');
  remplirEtValider(formVelo, { taille: "173", entrejambe: "85" });
  const resultat = racine.querySelector('[data-module="taille"] output').textContent;
  assert.match(resultat, /entre S et M/);
  assert.match(resultat, /75 cm/);
  remplirEtValider(formVelo, { taille: "176", entrejambe: "" });
  assert.match(racine.querySelector('[data-module="taille"] output').textContent, /taille M/);

  racine.querySelector("#bq-onglet-chaussettes").click();
  const formC = racine.querySelector('[data-module="taille"] form');
  remplirEtValider(formC, { pointure: "41" });
  assert.match(racine.querySelector('[data-module="taille"] output').textContent, /39\/42/);
  assert.equal(gains.length, 2, "un jeton par produit, une seule fois");
});

test("charge du vélo", () => {
  racine.querySelector("#bq-onglet-velo").click();
  const form = racine.querySelector('[data-module="situation"] form');
  remplirEtValider(form, { poids: "100", bagages: "15" });
  assert.match(racine.querySelector('[data-module="situation"] output').textContent, /au-delà des 110 kg/);
});

test("filtres des avis (expert)", () => {
  boutons(racine, "Expert")[0].click();
  const select = racine.querySelector("#bq-filtre-sentiment");
  select.value = "negatif";
  select.dispatchEvent({ type: "change" });
  const cartes = racine.querySelectorAll(".bq-avis");
  assert.ok(cartes.length >= 2);
  assert.ok(cartes.every((c) => c.getAttribute("data-sentiment") === "negatif"));
  assert.match(racine.querySelector('[data-module="avis"] .bq-compteur').textContent, /avis affichés/);
});

test("lecture audio : texte propre, sans glyphes décoratifs", () => {
  enonces.length = 0;
  boutons(racine, "Écouter la page")[0].click();
  const texte = enonces.map((u) => u.text).join(" ");
  assert.ok(texte.includes(PRODUITS.velo.nom));
  assert.ok(!texte.includes("★"), "les étoiles décoratives ne sont pas lues");
  assert.ok(enonces.every((u) => u.lang === "fr-FR"));
  console.log("  début lu :", texte.slice(0, 160));
});

test("préférences mémorisées et nettoyage", () => {
  const prefs = JSON.parse(dom.stock.get("pilouterie.boutique.prefs"));
  assert.equal(prefs.produit, "velo");
  assert.equal(prefs.niveau, "expert");
  const lien = dom.head.querySelector("link");
  assert.ok(lien);
  nettoyer();
  assert.equal(dom.head.querySelector("link"), null);
});
