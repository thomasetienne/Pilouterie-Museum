export const CURB_MULTIPLIERS = [0, 1, 3, 1, 0];

export const ARCADES = [
  {
    id: "deck-flip", title: "Deck Flip", accent: "#f6ba62", z: 2.45,
    options: ["Grip", "Dessin"], question: "Quel côté finira vers le haut ?", ecran: "1 CHANCE SUR 2 · GAIN ×2", action: "Retourner la board",
    rules: "Chaque côté a une chance sur deux. Un bon choix rapporte deux fois la mise.",
  },
  {
    id: "curb-drop", title: "Curb Drop", accent: "#7ce6cb", z: 0.72,
    options: [], question: "La case d’arrivée décide du gain.", ecran: "LA CASE D’ARRIVÉE DÉCIDE DU GAIN", action: "Lâcher la bille",
    rules: "Les cinq cases sont équiprobables. Elles paient ×0, ×1, ×3, ×1 et ×0.",
  },
  {
    id: "high-low", title: "High or Low", accent: "#ff9178", z: -1.02,
    options: ["Plus bas", "Plus haut"], question: "Le prochain combo va monter ou baisser ?", ecran: "GAIN ×2 · ÉGALITÉ REMBOURSÉE", action: "Révéler le combo",
    rules: "Les trois résultats sont équiprobables. Payé ×2 si vous devinez, remboursé en cas d’égalité.",
  },
];

export function nouveauCombo(rng = Math.random) {
  return 2 + Math.floor(rng() * 4);
}

export function tirerArcade(id, choix, combo, rng = Math.random) {
  const hasard = rng();
  if (id === "deck-flip") {
    const cote = hasard < 0.5 ? 0 : 1;
    return { cote, multiplicateur: cote === choix ? 2 : 0 };
  }
  if (id === "curb-drop") {
    const caseIndex = Math.floor(hasard * CURB_MULTIPLIERS.length);
    return { caseIndex, multiplicateur: CURB_MULTIPLIERS[caseIndex] };
  }
  const ecart = Math.floor(hasard * 3) - 1;
  return { combo: combo + ecart, multiplicateur: ecart === 0 ? 1 : (ecart < 0 ? 0 : 1) === choix ? 2 : 0 };
}
