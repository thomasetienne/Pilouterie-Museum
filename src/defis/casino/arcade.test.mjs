import assert from "node:assert/strict";
import { test } from "node:test";
import { CURB_MULTIPLIERS, nouveauCombo, tirerArcade } from "./arcade-rules.js";
import { creerBourseCasino, STOCK_CASINO } from "./pieces.js";

test("Deck Flip distribue ×2 sur un côté sur deux", () => {
  for (const choix of [0, 1]) {
    const scores = [0.25, 0.75].map(h => tirerArcade("deck-flip", choix, null, () => h).multiplicateur);
    assert.deepEqual(scores, choix === 0 ? [2, 0] : [0, 2]);
  }
});

test("Curb Drop a cinq cases équiprobables et un paiement moyen de ×1", () => {
  const cases = CURB_MULTIPLIERS.map((_, i) => tirerArcade("curb-drop", null, null, () => (i + 0.5) / 5));
  assert.deepEqual(cases.map(c => c.caseIndex), [0, 1, 2, 3, 4]);
  assert.deepEqual(cases.map(c => c.multiplicateur), [0, 1, 3, 1, 0]);
  assert.equal(cases.reduce((sum, c) => sum + c.multiplicateur, 0) / cases.length, 1);
});

test("High or Low rembourse l’égalité dans les deux sens", () => {
  assert.equal(nouveauCombo(() => 0), 2);
  assert.equal(nouveauCombo(() => 0.99), 5);
  for (const choix of [0, 1]) {
    const rondes = [0.1, 0.5, 0.9].map(h => tirerArcade("high-low", choix, 3, () => h));
    assert.deepEqual(rondes.map(r => r.combo), [2, 3, 4]);
    assert.deepEqual(rondes.map(r => r.multiplicateur), choix === 0 ? [2, 1, 0] : [0, 1, 2]);
  }
});

test("les pièces d’arcade sont conservées et la recharge est réservée au solde vide", () => {
  const valeurs = new Map();
  const stockage = () => ({ getItem: cle => valeurs.get(cle), setItem: (cle, valeur) => valeurs.set(cle, valeur) });
  const bourse = creerBourseCasino(stockage);
  const soldes = [];
  bourse.ecouter(solde => soldes.push(solde));
  assert.equal(bourse.solde(), STOCK_CASINO);
  bourse.regler(1, 3);
  bourse.recharger();
  bourse.regler(1, 1);
  for (let i = 0; i < STOCK_CASINO + 2; i++) bourse.regler(1, 0);
  assert.equal(bourse.regler(1, 2), false);
  assert.equal(creerBourseCasino(stockage).solde(), 0);
  assert.equal(soldes[0], STOCK_CASINO + 2);
  assert.equal(soldes.length, STOCK_CASINO + 3);
  bourse.recharger();
  assert.equal(creerBourseCasino(stockage).solde(), STOCK_CASINO);
});
