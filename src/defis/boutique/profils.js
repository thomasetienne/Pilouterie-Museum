// Le « profil caméléon » : à partir du produit et du niveau du lecteur, choisit le gabarit,
// les modules affichés, leur ordre et leurs titres. Aucun accès au DOM : testable dans Node.
import { PRODUITS } from "./produits.js";

export const NIVEAUX = { debutant: "Débutant", expert: "Expert" };

// Titres des modules selon le gabarit et le niveau. Le même module ne parle pas pareil
// à un joueur qui débute qu'à un cycliste qui compare des cassettes.
const TITRES = {
  ludique: {
    essentiel: { debutant: "En deux mots", expert: "L'essentiel" },
    taille: { debutant: "Quelle taille pour mes pieds ?", expert: "Guide des tailles et disponibilités" },
    situation: { debutant: "Mise en situation", expert: "Mise en situation" },
    fiche: { debutant: "Ce qu'il faut savoir", expert: "Fiche technique" },
    entretien: { debutant: "Comment les laver ?", expert: "Entretien" },
    secondeVie: { debutant: "Une seconde vie", expert: "Impact et seconde vie" },
    accessoires: { debutant: "Ça va bien avec", expert: "Accessoires proches (similarité)" },
    avis: { debutant: "Ce qu'en disent les joueurs", expert: "Analyse des avis" },
    glossaire: { debutant: "Les mots du rayon", expert: "Glossaire" },
  },
  technique: {
    essentiel: { debutant: "Ce vélo en bref", expert: "Synthèse" },
    taille: { debutant: "Trouver ma taille de cadre", expert: "Calcul de la taille de cadre" },
    situation: { debutant: "Partir un week-end", expert: "Bikepacking : charge et check-list" },
    fiche: { debutant: "Ce qui le rend différent", expert: "Composants et géométrie" },
    entretien: { debutant: "Le garder en forme", expert: "Entretien et stockage" },
    secondeVie: { debutant: "Le réparer, le garder longtemps", expert: "Réparabilité et garantie" },
    accessoires: { debutant: "Pour aller plus loin", expert: "Accessoires compatibles (similarité)" },
    avis: { debutant: "Ce qu'en disent les cyclistes", expert: "Analyse des avis" },
    glossaire: { debutant: "Le vocabulaire du vélo", expert: "Glossaire" },
  },
  retro: {
    essentiel: { debutant: "Fiche d'archive", expert: "Fiche d'archive" },
    taille: { debutant: "Quelle largeur ?", expert: "Largeur selon la pointure" },
    situation: { debutant: "Carnet de bord", expert: "Carnet de bord" },
    fiche: { debutant: "Ce qu'elle a de spécial", expert: "Spécifications (imaginaires)" },
    secondeVie: { debutant: "Ne rien jeter", expert: "Réparation et seconde vie" },
    accessoires: { debutant: "Pièces de rechange", expert: "Pièces de rechange (similarité)" },
    avis: { debutant: "Avis des visiteurs", expert: "Analyse des avis" },
    glossaire: { debutant: "Lexique du skate", expert: "Lexique" },
  },
};

/** Modules affichés pour un produit, un niveau et le mode anti-surcharge. */
export function modulesVisibles(id, { niveau = "debutant", calme = false } = {}) {
  const p = PRODUITS[id];
  if (calme) return [...p.profil.modulesCalme];
  return p.profil.modules.filter((m) => !(m === "glossaire" && niveau === "expert"));
}

export function titreModule(id, module, niveau) {
  const gabarit = PRODUITS[id].profil.gabarit;
  return TITRES[gabarit][module]?.[niveau] ?? module;
}

/** Profil complet prêt à afficher. */
export function profilDe(id, niveau = "debutant", calme = false) {
  const p = PRODUITS[id];
  if (!p) throw new Error(`Produit inconnu : ${id}`);
  const modules = modulesVisibles(id, { niveau, calme });
  return {
    id,
    gabarit: p.profil.gabarit,
    ton: p.profil.ton,
    niveau,
    calme,
    modules,
    titres: Object.fromEntries(modules.map((m) => [m, titreModule(id, m, niveau)])),
    discours: p.discours[niveau],
  };
}
