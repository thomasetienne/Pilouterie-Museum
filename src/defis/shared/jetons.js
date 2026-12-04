// Jetons de mémoire : la monnaie commune des défis (casino, passage secret, quiz, MCP).
// Aucun argent réel. Stockage local séparé, tolérant un stockage indisponible.

const KEY = "pilouterie.jetons";
export const JETONS_EVENT = "pilou:jetons";

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (value && Number.isInteger(value.solde) && value.solde >= 0) return value;
  } catch {
    // Stockage indisponible ou illisible : on repart de zéro.
  }
  return { solde: 0, historique: [] };
}

let state = read();

function commit(motif, delta) {
  state = {
    solde: state.solde + delta,
    historique: [{ motif, delta, t: Date.now() }, ...state.historique].slice(0, 50),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // La partie continue en mémoire.
  }
  window.dispatchEvent(new CustomEvent(JETONS_EVENT, { detail: { solde: state.solde, motif, delta } }));
}

export const jetons = {
  solde: () => state.solde,
  historique: () => state.historique,
  /** Gagne des jetons en apprenant (quiz, exposition, briques…). */
  gagner(n, motif) {
    if (!Number.isInteger(n) || n <= 0) return state.solde;
    commit(motif, n);
    return state.solde;
  },
  /** Dépense si le solde suffit ; renvoie false sinon. */
  depenser(n, motif) {
    if (!Number.isInteger(n) || n <= 0 || n > state.solde) return false;
    commit(motif, -n);
    return true;
  },
  /** Écoute les changements de solde ; renvoie la fonction de désabonnement. */
  ecouter(fn) {
    const handler = (event) => fn(event.detail);
    window.addEventListener(JETONS_EVENT, handler);
    return () => window.removeEventListener(JETONS_EVENT, handler);
  },
};
