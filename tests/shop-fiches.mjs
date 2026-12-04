import test from "node:test";
import assert from "node:assert/strict";
import { meilleurAccord } from "../src/game/shop/fiches.js";

test("l’accord privilégie la teinte principale et départage deux pièces avec leur seconde couleur", () => {
  const paire = ["#204060", "#e0e0e0"];
  const candidats = [
    { item: "sans nuancier", palette: [] },
    { item: "accent seul", palette: ["#eea230", "#e0e0e0"] },
    { item: "bleu et noir", palette: ["#204060", "#101010"] },
    { item: "bleu et blanc", palette: ["#204060", "#f0f0f0"] },
  ];
  assert.equal(meilleurAccord(paire, candidats), candidats[3]);
  assert.equal(meilleurAccord([], candidats), null);
  assert.equal(meilleurAccord(paire, []), null);
});
