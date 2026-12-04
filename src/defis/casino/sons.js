// Sons courts synthétisés en WebAudio : aucun fichier, aucun réseau.
// Coupés par défaut si le visiteur préfère réduire les animations ; le choix est mémorisé.

const CLE = "pilouterie.casino.sons";

function preferenceInitiale() {
  try {
    const v = localStorage.getItem(CLE);
    if (v === "1") return true;
    if (v === "0") return false;
  } catch {
    // Stockage indisponible.
  }
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

let actifs = preferenceInitiale();
let contexte = null;
let fermeture = null;

function ctx() {
  if (!contexte) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    contexte = new AC();
  }
  if (contexte.state === "suspended") contexte.resume().catch(() => {});
  return contexte;
}

function note(freq, debut, duree, { type = "sine", volume = 0.12 } = {}) {
  const c = ctx();
  if (!c) return;
  const t = c.currentTime + debut;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + duree + 0.02);
}

const MOTIFS = {
  jeton: () => note(1320, 0, 0.06, { type: "triangle", volume: 0.08 }),
  gain: () => [660, 880, 1100].forEach((f, i) => note(f, i * 0.08, 0.14, { type: "triangle" })),
  perte: () => [330, 247].forEach((f, i) => note(f, i * 0.12, 0.2, { type: "sine", volume: 0.1 })),
  tic: () => note(1800, 0, 0.025, { type: "square", volume: 0.03 }),
  jackpot: () =>
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.09, 0.16, { type: "triangle" })),
};

export const sons = {
  actifs: () => actifs,
  basculer() {
    actifs = !actifs;
    try {
      localStorage.setItem(CLE, actifs ? "1" : "0");
    } catch {
      // Le choix vaut pour la session.
    }
    if (actifs) MOTIFS.jeton();
    return actifs;
  },
  jouer(nom) {
    if (!actifs) return;
    try {
      MOTIFS[nom]?.();
    } catch {
      // Audio indisponible : le jeu continue en silence.
    }
  },
  fermer() {
    const ancien = contexte;
    contexte = null;
    if (!ancien || ancien.state === "closed") return;
    // Laisse les notes déjà programmées se terminer : fermer un contexte actif
    // pendant une animation WebAudio peut lever InvalidStateError.
    clearTimeout(fermeture);
    fermeture = setTimeout(() => ancien.close?.().catch(() => {}), 900);
  },
};
