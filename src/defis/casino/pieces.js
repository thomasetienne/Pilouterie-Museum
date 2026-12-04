export const STOCK_CASINO = 20;
const CLE = "pilouterie.casino.pieces";

export function creerBourseCasino(stockage = () => globalThis.localStorage) {
  let solde = STOCK_CASINO;
  const abonnes = new Set();
  try {
    const valeur = stockage()?.getItem(CLE);
    if (valeur != null && /^\d+$/.test(valeur) && Number.isSafeInteger(Number(valeur))) solde = Number(valeur);
  } catch {
    // Le solde reste disponible en mémoire.
  }

  function enregistrer(valeur) {
    if (solde === valeur) return;
    solde = valeur;
    try { stockage()?.setItem(CLE, String(solde)); } catch {}
    for (const abonne of abonnes) abonne(solde);
  }

  return {
    solde: () => solde,
    regler(mise, multiplicateur) {
      if (mise > solde) return false;
      enregistrer(solde + mise * (multiplicateur - 1));
      return true;
    },
    recharger() {
      if (solde === 0) enregistrer(STOCK_CASINO);
    },
    ecouter(abonne) {
      abonnes.add(abonne);
      return () => abonnes.delete(abonne);
    },
  };
}

export const piecesCasino = creerBourseCasino();
