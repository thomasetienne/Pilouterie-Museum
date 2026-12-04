// Guides des tailles. Les grilles viennent des données Decathlon quand elles existent ;
// chaque règle ajoutée par l'équipe porte `hypothese: true` pour être affichée comme telle.

/** Lit « XS : 154 - 165 cm » dans le texte de la fiche vélo. */
export function grilleVelo(texte) {
  const grille = [];
  for (const m of String(texte).matchAll(/^\s*(X{0,2}[SML]|XXL)\s*:\s*(\d{3})\s*-\s*(\d{3})\s*cm/gim)) {
    grille.push({ taille: m[1].toUpperCase(), min: Number(m[2]), max: Number(m[3]) });
  }
  return grille.sort((a, b) => a.min - b.min);
}

/** Lit « 35/38 » en { taille, min, max }. */
export function grilleChaussettes(tailles) {
  return tailles
    .map((t) => {
      const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(t).trim());
      return m ? { taille: t, min: Number(m[1]), max: Number(m[2]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.min - b.min);
}

function nombre(v) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(",", ".").trim());
  return Number.isFinite(n) ? n : NaN;
}

/** Décimale à la française : 0.883 -> « 0,883 ». */
function virgule(x) {
  return String(x).replace(".", ",");
}

/**
 * Pointure -> taille de chaussettes.
 * Données : tranches 35/38, 39/42, 43/46. Une demi-pointure entre deux tranches (38,5)
 * est un cas que les données ne tranchent pas : le musée conseille la tranche du dessus (hypothèse).
 */
export function tailleChaussettes(pointureSaisie, grille) {
  const p = nombre(pointureSaisie);
  if (!Number.isFinite(p) || p <= 0) return { statut: "invalide", message: "Indique une pointure, par exemple 41." };
  const dedans = grille.find((g) => p >= g.min && p <= g.max);
  if (dedans) return { statut: "ok", taille: dedans.taille, message: `Pointure ${p} : prends la taille ${dedans.taille}.` };
  const dessous = [...grille].reverse().find((g) => g.max < p);
  const dessus = grille.find((g) => g.min > p);
  if (dessous && dessus) {
    return {
      statut: "entre",
      taille: dessus.taille,
      voisine: dessous.taille,
      hypothese: true,
      message: `Pointure ${p}, entre ${dessous.taille} et ${dessus.taille} : le musée conseille ${dessus.taille}, pour ne pas comprimer les orteils.`,
    };
  }
  return {
    statut: "hors",
    message: `La pointure ${p} sort de la grille (${grille[0].min} à ${grille.at(-1).max}). Ce modèle n'existe pas dans ta taille.`,
  };
}

/** Coefficient de hauteur de selle (méthode LeMond, très répandue ; pas une donnée Decathlon). */
export const COEF_SELLE = 0.883;
/** Rapport entrejambe / taille considéré comme moyen (hypothèse de l'équipe). */
export const RAPPORT_JAMBES = { court: 0.44, long: 0.48 };
/** Écart (cm) à une limite de tranche en deçà duquel on est « entre deux tailles » (hypothèse). */
export const MARGE_LIMITE = 1;

/**
 * Taille (cm) et entrejambe facultatif (cm) -> taille de cadre.
 * Données : tranches de taille, et « entre 2 tailles, prenez la plus petite ».
 * Hypothèses de l'équipe : marge de 1 cm autour des limites, lecture de l'entrejambe.
 */
export function tailleVelo(tailleSaisie, entrejambeSaisi, grille) {
  const h = nombre(tailleSaisie);
  if (!Number.isFinite(h) || h < 100 || h > 230) {
    return { statut: "invalide", message: "Indique ta taille en centimètres, par exemple 176." };
  }
  const notes = [];
  const contenant = grille.filter((g) => h >= g.min - MARGE_LIMITE && h <= g.max + MARGE_LIMITE);
  let resultat;
  if (h < grille[0].min - MARGE_LIMITE || h > grille.at(-1).max + MARGE_LIMITE) {
    resultat = {
      statut: "hors",
      message: `${h} cm sort de la grille de la fiche (${grille[0].min} à ${grille.at(-1).max} cm). Un essai en magasin s'impose.`,
    };
  } else if (contenant.length >= 2) {
    const [petite, grande] = contenant;
    resultat = {
      statut: "entre",
      taille: petite.taille,
      voisine: grande.taille,
      message: `${h} cm, à la limite entre ${petite.taille} et ${grande.taille} : la fiche conseille la plus petite, ${petite.taille}, plus confortable et maniable sur les chemins.`,
    };
  } else {
    const g = contenant[0];
    resultat = { statut: "ok", taille: g.taille, message: `${h} cm : taille ${g.taille} (${g.min} à ${g.max} cm).` };
  }

  const ej = nombre(entrejambeSaisi);
  if (entrejambeSaisi !== undefined && String(entrejambeSaisi).trim() !== "") {
    if (!Number.isFinite(ej) || ej < 50 || ej > 110 || ej >= h * 0.6) {
      notes.push({ hypothese: false, texte: "Entrejambe ignoré : la valeur semble incohérente (entre 50 et 110 cm attendus)." });
    } else {
      const rapport = ej / h;
      resultat.hauteurSelle = Math.round(ej * COEF_SELLE);
      notes.push({
        hypothese: true,
        texte: `Hauteur de selle de départ : environ ${resultat.hauteurSelle} cm, du centre du pédalier au haut de la selle (entrejambe × ${virgule(COEF_SELLE)}, méthode répandue, à affiner).`,
      });
      if (rapport >= RAPPORT_JAMBES.long) {
        notes.push({
          hypothese: true,
          texte:
            resultat.statut === "entre"
              ? `Jambes plutôt longues (rapport ${virgule(rapport.toFixed(2))}) : la taille ${resultat.voisine} mérite aussi un essai.`
              : `Jambes plutôt longues (rapport ${virgule(rapport.toFixed(2))}) : vérifie la hauteur de selle à l'essai.`,
        });
      } else if (rapport <= RAPPORT_JAMBES.court) {
        notes.push({
          hypothese: true,
          texte: `Jambes plutôt courtes (rapport ${virgule(rapport.toFixed(2))}) : la plus petite taille possible est la bonne piste.`,
        });
      }
    }
  }
  return { ...resultat, notes };
}

/** Charge totale cycliste + bagages comparée à la limite lue dans la fiche (« 110 Kg »). */
export function chargeVelo(poidsCycliste, bagages, restriction) {
  const max = nombre(/(\d+(?:[.,]\d+)?)\s*kg/i.exec(String(restriction))?.[1]);
  const p = nombre(poidsCycliste);
  const b = nombre(bagages === "" || bagages === undefined ? 0 : bagages);
  if (!Number.isFinite(max)) return { statut: "inconnu", message: "La fiche ne donne pas de charge maximale." };
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(b) || b < 0) {
    return { statut: "invalide", max, message: "Indique ton poids et celui de tes bagages en kilos." };
  }
  const total = Math.round((p + b) * 10) / 10;
  const marge = Math.round((max - total) * 10) / 10;
  return marge >= 0
    ? { statut: "ok", total, max, marge, message: `${total} kg chargés sur ${max} kg autorisés : il reste ${marge} kg de marge.` }
    : { statut: "trop", total, max, marge, message: `${total} kg : ${-marge} kg au-delà des ${max} kg autorisés. Allège le chargement.` };
}

/**
 * Largeur de planche selon la pointure. Produit imaginaire : ce sont des repères usuels
 * du skate, indicatifs (hypothèse), pas une donnée Decathlon.
 */
export const GRILLE_PLANCHE = [
  { max: 38, largeur: '7,75"' },
  { max: 42, largeur: '8,0"' },
  { max: 44, largeur: '8,25"' },
  { max: 99, largeur: '8,5"' },
];

export function largeurPlanche(pointureSaisie) {
  const p = nombre(pointureSaisie);
  if (!Number.isFinite(p) || p < 25 || p > 52) return { statut: "invalide", message: "Indique une pointure, par exemple 42." };
  const g = GRILLE_PLANCHE.find((x) => p <= x.max);
  return { statut: "ok", taille: g.largeur, hypothese: true, message: `Pointure ${p} : une planche de ${g.largeur} de large.` };
}
