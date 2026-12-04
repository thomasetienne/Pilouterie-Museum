// Produits de la boutique du musée et leur « profil caméléon ».
// - Les faits produit (prix, tailles, fiche, entretien, garantie…) viennent de donnees-decathlon.js,
//   copie fidèle des JSON du défi.
// - Les textes de discours (débutant / expert), le glossaire, les conseils marqués `equipe`, les
//   accessoires « suggestion du musée » et toute la planche du robot sont des AJOUTS DE L'ÉQUIPE.
//   L'interface les signale par la mention « ajout du musée ».
import { DECATHLON } from "./donnees-decathlon.js";
import { AVIS } from "./avis.js";

const D = DECATHLON;

function fonction(p, debutTitre) {
  return p.fonctionnalites.find((f) => f.titre.toUpperCase().startsWith(debutTitre))?.texte ?? "";
}

function prixDe(p) {
  const offres = p.modeles.flatMap((m) => m.tailles).filter((t) => t.disponible && typeof t.prix === "number");
  const toutes = p.modeles.flatMap((m) => m.tailles).filter((t) => typeof t.prix === "number");
  const base = offres.length ? offres : toutes;
  const prix = base.map((t) => t.prix);
  const precedents = base.map((t) => t.prixPrecedent).filter((x) => typeof x === "number");
  return {
    min: Math.min(...prix),
    max: Math.max(...prix),
    precedent: precedents.length ? Math.max(...precedents) : null,
  };
}

function couleursDe(p) {
  return p.modeles.map((m) => ({
    label: m.couleur,
    hexa: m.hexa,
    nom: m.nom,
    composition: m.composition,
    tailles: m.tailles,
  }));
}

/** Note moyenne et nombre d'avis, champs `reviews.notation` et `reviews.count` du JSON. */
function noteDe(p) {
  return p.avis ? { moyenne: p.avis.notation, nombre: p.avis.count } : null;
}

/** Libellé de garantie : le premier nombre du champ est la durée légale en années. */
function garantieDe(p) {
  const [annees, ...reste] = String(p.garantie ?? "").split("\n");
  return { annees: Number(annees) || null, detail: reste.join(" ").trim() || null };
}

// ---------------------------------------------------------------------------------------------
// Accessoires : un seul catalogue, l'IA choisit les plus proches de chaque produit.
// `source: "fiche"` = cité dans la fiche Decathlon (référence reprise telle quelle) ;
// `source: "musee"` = suggestion de l'équipe, sans prix ni référence.

export const ACCESSOIRES = [
  {
    id: "pedales-auto",
    nom: "Pédales automatiques",
    source: "fiche",
    texte: "La fiche du vélo gravel conseille des pédales automatiques à la place des pédales plates livrées, pour exploiter pleinement le vélo.",
  },
  {
    id: "valves-tubeless",
    nom: "Valves tubeless",
    ref: "8551979",
    source: "fiche",
    texte: "Valves pour passer les pneus Hutchinson Touareg en tubeless, sans chambre à air, sur les roues tubeless ready du vélo gravel.",
  },
  {
    id: "liquide-preventif",
    nom: "Liquide préventif anti-crevaison",
    ref: "8363393",
    source: "fiche",
    texte: "Liquide préventif pour le montage tubeless des pneus du vélo gravel : il colmate les petites crevaisons sur les chemins.",
  },
  {
    id: "stickers-cadre",
    nom: "Stickers de protection du cadre",
    ref: "8486947",
    source: "fiche",
    texte: "Stickers transparents qui protègent le cadre aluminium du vélo sous les sacoches et accessoires, résistants à l'eau et aux UV.",
  },
  {
    id: "sacoches-fourche",
    nom: "Sacoches ou porte-bidons de fourche",
    source: "fiche",
    texte: "Les trois inserts latéraux de la fourche carbone du vélo gravel accueillent sacoches ou porte-bidons pour le bikepacking.",
  },
  {
    id: "garde-boue",
    nom: "Garde-boue et porte-bagage",
    source: "fiche",
    texte: "Le cadre et la fourche du vélo gravel sont compatibles garde-boue et porte-bagage, pour rouler sur les chemins mouillés.",
  },
  {
    id: "pompe",
    nom: "Pompe à pied avec manomètre",
    source: "musee",
    texte: "Pour vérifier la pression des pneus du vélo avant chaque sortie, en bar ou en psi, comme le conseille la fiche d'entretien.",
  },
  {
    id: "lubrifiant",
    nom: "Lubrifiant de transmission",
    source: "musee",
    texte: "Pour lubrifier la transmission et la chaîne du vélo après le lavage et le séchage au chiffon.",
  },
  {
    id: "filet-lavage",
    nom: "Filet de lavage",
    source: "musee",
    texte: "Un filet pour laver les chaussettes en machine avec un programme délicat à 40 degrés sans les perdre ni les abîmer.",
  },
  {
    id: "kit-reprise",
    nom: "Kit de reprisage",
    source: "musee",
    texte: "Aiguille et fil de coton pour repriser une chaussette trouée au talon ou à la pointe et lui donner une seconde vie.",
  },
  {
    id: "chaussures-salle",
    nom: "Chaussures de tennis ou de padel",
    source: "musee",
    texte: "Des chaussures de sport de raquette pour le court de tennis, de padel ou de badminton, à porter avec des chaussettes hautes.",
  },
  {
    id: "poignets",
    nom: "Poignets éponge",
    source: "musee",
    texte: "Bandeaux en coton bouclette pour essuyer la transpiration pendant un match de tennis, de padel ou de squash.",
  },
  {
    id: "roulements",
    nom: "Roulements de rechange",
    source: "musee",
    texte: "Roulements pour les roues de la planche de skate : on les remplace au lieu de jeter la planche.",
  },
  {
    id: "cle-skate",
    nom: "Clé de skate",
    source: "musee",
    texte: "Une clé pour resserrer les trucks et les roues de la planche de skate après une session au skatepark.",
  },
  {
    id: "grip",
    nom: "Feuille de grip",
    source: "musee",
    texte: "Grip neuf à coller sur le plateau de la planche de skate pour retrouver l'adhérence des chaussures.",
  },
];

// ---------------------------------------------------------------------------------------------

const chaussettes = D.chaussettes;
const velo = D.velo;

export const PRODUITS = {
  chaussettes: {
    id: "chaussettes",
    source: "decathlon",
    nomCourt: "Chaussettes RS 100",
    nom: chaussettes.nom,
    marque: chaussettes.marque,
    nature: chaussettes.nature,
    illustration: "chaussette",
    prix: prixDe(chaussettes),
    note: noteDe(chaussettes),
    couleurs: couleursDe(chaussettes),
    garantie: garantieDe(chaussettes),
    profil: {
      gabarit: "ludique",
      ton: "Léger, tutoiement, une idée par bloc : on choisit des chaussettes en trente secondes.",
      modules: ["essentiel", "taille", "situation", "fiche", "entretien", "secondeVie", "accessoires", "avis", "glossaire"],
      modulesCalme: ["essentiel", "taille", "entretien", "avis"],
    },
    discours: {
      debutant: {
        accroche: "Trois paires douces pour tes premiers matchs. Plus épaisses là où le pied frotte, et c'est tout ce qu'on leur demande.",
        pourQui: "Pour qui ? Toute personne qui débute un sport de raquette et veut éviter les ampoules.",
        points: [
          { titre: "Pas d'ampoules", texte: "Une couche plus épaisse, la bouclette, protège le talon, les orteils et la plante des pieds." },
          { titre: "Elles restent en place", texte: "Un peu d'élasthanne les rend élastiques : elles épousent le pied sans glisser." },
          { titre: "Un lot de 3", texte: "Trois paires dans la boîte : une sur toi, une au sale, une de secours." },
        ],
      },
      expert: {
        accroche: chaussettes.accroche,
        pourQui: `Conçues pour ${chaussettes.concuPour}`,
        points: chaussettes.benefices.map((b) => ({ titre: b.label, texte: b.valeur })),
      },
    },
    fiche: {
      caracteristiques: chaussettes.caracteristiques,
      fonctionnalites: chaussettes.fonctionnalites,
      composition: chaussettes.modeles[0].composition,
      poids: chaussettes.poids,
      tests: chaussettes.tests,
      sports: chaussettes.sports,
    },
    taille: { type: "pointure", tailles: chaussettes.modeles[0].tailles.map((t) => t.taille) },
    entretien: {
      symboles: chaussettes.symbolesEntretien,
      consignes: chaussettes.consignesEntretien,
      conseils: [
        { texte: "Retourne-les avant la machine : la bouclette intérieure se nettoie mieux et bouloche moins.", source: "equipe" },
        { texte: "Sèche-linge possible, mais à basse température : l'élasthanne n'aime pas la chaleur.", source: "equipe" },
      ],
    },
    secondeVie: {
      impact: chaussettes.impactCarbone,
      idees: [
        { titre: "Repriser", texte: "Un petit trou au talon se reprise en dix minutes avec du fil de coton." },
        { titre: "Chiffon d'atelier", texte: "Une chaussette enfilée sur la main fait un excellent chiffon pour cirer ou lustrer." },
        { titre: "Collecte textile", texte: "En fin de vie, les points de collecte textile acceptent aussi les chaussettes dépareillées." },
      ],
    },
    situation: {
      titre: "Mise en situation",
      intro: `Sports prévus par la fiche : ${chaussettes.sports.slice(0, 8).join(", ")}…`,
      scenarios: [
        {
          id: "tennis",
          label: "Un match de tennis",
          source: "decathlon",
          etapes: [
            { moment: "Avant", texte: "Choisis la taille de ta pointure et enfile-les bien à plat : elles sont formées pour épouser le pied." },
            { moment: "Pendant", texte: "Les appuis et les freinages frottent sous le talon et la pointe : c'est là que la bouclette et les renforts travaillent." },
            { moment: "Après", texte: "Lavage à 40 °C maximum, programme délicat. Pas de repassage, pas de javel." },
          ],
        },
        {
          id: "padel",
          label: "Une partie de padel",
          source: "decathlon",
          etapes: [
            { moment: "Avant", texte: "La tige haute arrive à mi-mollet : elle couvre la cheville au-dessus de la chaussure." },
            { moment: "Pendant", texte: "La fiche les classe en intensité faible : pour une longue session, le musée conseille une paire de rechange." },
            { moment: "Après", texte: "Elles sont à 79 % en coton : laisse-les sécher à l'air libre avant de les ranger." },
          ],
        },
        {
          id: "skate",
          label: "Une sortie au skatepark du musée",
          source: "musee",
          etapes: [
            { moment: "Avant", texte: "Imaginée par le musée : ces chaussettes ne sont pas conçues pour le skate, la fiche parle de sports de raquette." },
            { moment: "Pendant", texte: "Les renforts du talon et de la pointe visent les frottements ; au skate, ce sont aussi ces zones qui travaillent (hypothèse du musée)." },
            { moment: "Après", texte: "Une paire trouée au skatepark ? Direction le module « seconde vie » : on la reprise." },
          ],
        },
      ],
    },
    glossaire: [
      { terme: "Bouclette", definition: "Tricot en petites boucles, plus épais, qui amortit et absorbe la transpiration." },
      { terme: "Élasthanne", definition: "Fibre très élastique (on parle aussi de lycra) : quelques pour cent suffisent pour le maintien." },
      { terme: "Polyamide", definition: "Fibre synthétique solide, souvent ajoutée aux zones qui s'usent vite." },
      { terme: "Tige haute", definition: "Partie de la chaussette au-dessus de la chaussure ; ici elle monte à mi-mollet." },
      { terme: "Renforts", definition: "Zones tricotées plus serrées ou plus épaisses pour résister à l'usure." },
    ],
    vocabulaireTechnique: ["bouclette", "élasthanne", "polyamide", "polyester", "coton", "renfort", "tige", "abrasion", "pointe", "talon", "degrés"],
  },

  velo: {
    id: "velo",
    source: "decathlon",
    nomCourt: "Gravel GRVL AF",
    nom: velo.nom,
    marque: velo.marque,
    nature: velo.nature,
    illustration: "velo",
    prix: prixDe(velo),
    note: noteDe(velo),
    couleurs: couleursDe(velo),
    garantie: garantieDe(velo),
    profil: {
      gabarit: "technique",
      ton: "Précis et chiffré : composants, géométrie, entretien. Le débutant reçoit les mêmes faits, traduits.",
      modules: ["essentiel", "fiche", "taille", "situation", "entretien", "secondeVie", "accessoires", "avis", "glossaire"],
      modulesCalme: ["essentiel", "taille", "fiche", "avis"],
    },
    discours: {
      debutant: {
        accroche: "Un vélo pour quitter le goudron et suivre les chemins. De gros pneus, des freins puissants et une seule commande de vitesses à droite.",
        pourQui: `Pour qui ? Decathlon le classe au niveau « ${velo.caracteristiques.find((c) => c.label === "niveau de pratique")?.valeur ?? "?"} » : il s'adresse à qui roule déjà régulièrement et veut partir à l'aventure.`,
        points: [
          { titre: "Il passe partout", texte: "Des pneus de 45 mm de large pour le gravier et la terre ; le cadre en accepte jusqu'à 50 mm." },
          { titre: "Il freine fort", texte: "Des freins à disque hydrauliques : un freinage puissant et précis, selon la fiche." },
          { titre: "Des vitesses simples", texte: "Un seul plateau devant, 12 vitesses derrière : une seule manette à gérer." },
        ],
      },
      expert: {
        accroche: velo.accroche,
        pourQui: velo.concuPour,
        points: velo.benefices.map((b) => ({ titre: b.label, texte: b.valeur })),
      },
    },
    fiche: {
      caracteristiques: velo.caracteristiques,
      fonctionnalites: velo.fonctionnalites,
      composition: velo.modeles[0].composition,
      poids: velo.poids,
      tests: velo.tests,
      sports: velo.sports,
      notice: velo.notice,
      restriction: velo.restriction,
      notePoids: "Les données donnent trois poids : 11,3 kg (poids communiqué), 10,88 kg en taille M (bénéfices) et 10,5 kg (caractéristiques, le poids annoncé pour la taille XS). Nous les affichons sans les corriger.",
      contenuBoite: fonction(velo, "LES PETITES CHOSES"),
    },
    taille: { type: "cadre", grilleTexte: fonction(velo, "CHOISIR LA TAILLE"), skus: velo.modeles[0].tailles.map((t) => t.taille) },
    entretien: {
      symboles: [],
      consignes: [velo.entretien, velo.stockage, fonction(velo, "CONSEILS D'ENTRETIEN")].filter(Boolean),
      conseils: [],
    },
    secondeVie: {
      piecesDetachees: velo.modeles[0].piecesDetachees,
      reparabilite: [
        { titre: "Garantie", texte: velo.garantie.split("\n").slice(1).join(" "), source: "decathlon" },
        { titre: "Pièces détachées", texte: "La fiche renvoie vers une page de pièces détachées dédiée à ce modèle.", source: "decathlon" },
        { titre: "Standards répandus", texte: "Boîtier de pédalier BSA 68 mm, disques centerlock 160 mm, axes traversants 12 mm, tige de selle 27,2 mm : des formats courants, que la plupart des ateliers savent remplacer.", source: "analyse" },
        { titre: "Tubeless possible", texte: "Jantes tubeless ready : on peut passer sans chambre à air avec les références citées par la fiche.", source: "decathlon" },
      ],
    },
    situation: {
      titre: "Mise en situation : un week-end de bikepacking",
      intro: "La fiche présente le GRVL AF pour « vos premières aventures en bikepacking ». Vérifie ton chargement et ta check-list.",
      restriction: velo.restriction,
      checklist: [
        { texte: "Pression des pneus entre 2,5 et 3,5 bar (38 à 51 psi) en chambre à air.", source: "decathlon" },
        { texte: "Efficacité des freins vérifiée avant de partir.", source: "decathlon" },
        { texte: "Sacoches fixées sur les inserts de fourche, cadre protégé par des stickers.", source: "decathlon" },
        { texte: "Clé dynamométrique (livrée) dans la sacoche pour resserrer en route.", source: "decathlon" },
        { texte: "Éclairage avant et arrière (livrés) chargés et montés.", source: "decathlon" },
      ],
    },
    glossaire: [
      { terme: "Gravel", definition: "Vélo à cintre de route, pensé pour les chemins de gravier et la terre." },
      { terme: "Mono plateau (1x12)", definition: "Un seul plateau à l'avant, 12 pignons à l'arrière : une seule manette de vitesses." },
      { terme: "Cassette 11/44", definition: "Les pignons arrière, du plus petit (11 dents, rapide) au plus grand (44 dents, pour grimper)." },
      { terme: "Tubeless", definition: "Pneu monté sans chambre à air, avec un liquide qui bouche les petites crevaisons." },
      { terme: "Freins hydrauliques", definition: "Freins à disque commandés par un liquide : plus puissants et dosables qu'un câble." },
      { terme: "Axe traversant", definition: "Axe vissé qui traverse le moyeu et le cadre : la roue est plus rigide et mieux centrée." },
      { terme: "Flare", definition: "Évasement du bas du cintre vers l'extérieur ; ici 16°, pour mieux contrôler le vélo sur les chemins." },
      { terme: "Centerlock", definition: "Fixation du disque de frein par un écrou central plutôt que par six vis." },
    ],
    vocabulaireTechnique: ["sram", "apex", "transmission", "cassette", "plateau", "mono", "derailleur", "tubeless", "carbone", "aluminium", "fourche", "rigide", "nerveux", "relance", "hydrauliques", "disque", "developpement", "inserts", "valves", "cadre", "1x12", "11/44"],
  },

  planche: {
    id: "planche",
    source: "imaginaire",
    nomCourt: "Planche PILO-46",
    nom: "Planche PILO-46 du robot Pilouterie",
    marque: "Pilouterie",
    nature: "planche de skate",
    illustration: "planche",
    prix: { jetons: 46 },
    note: null,
    couleurs: [{ label: "vert musée", hexa: "#172d28", tailles: [{ taille: '7,75"', disponible: true }, { taille: '8,0"', disponible: true }, { taille: '8,25"', disponible: true }, { taille: '8,5"', disponible: true }] }],
    garantie: { annees: null, detail: "Le robot la répare lui-même, tant qu'il reste un tournevis à l'atelier." },
    profil: {
      gabarit: "retro",
      ton: "Le robot de 2046 raconte sa planche, en carnet de bord. Rien n'est à vendre.",
      modules: ["essentiel", "situation", "taille", "fiche", "secondeVie", "accessoires", "avis", "glossaire"],
      modulesCalme: ["essentiel", "situation", "taille", "avis"],
    },
    discours: {
      debutant: {
        accroche: "La planche qui m'a ramené de 2046. Elle roule, elle tient, et je la répare moi-même.",
        pourQui: "Pour qui ? Pour qui veut rouler au skatepark du musée sans rien jeter.",
        points: [
          { titre: "Elle se répare", texte: "Roues, roulements, grip : chaque pièce se change sans jeter le reste." },
          { titre: "Elle se choisit à la pointure", texte: "Plus ton pied est grand, plus la planche est large." },
          { titre: "Elle raconte", texte: "Ses trois sœurs exposées au musée portent le logotype PILOUTERIE." },
        ],
      },
      expert: {
        accroche: "Plateau 7 plis, concave moyen, trucks réparables, roulements standard. Spécifications imaginaires, archivées en 2046.",
        pourQui: "Pour le street et le bowl du skatepark du musée.",
        points: [
          { titre: "Plateau", texte: "7 plis d'érable recollés à partir de planches cassées (fiction du musée)." },
          { titre: "Roulements", texte: "Format standard, remplaçables à la main." },
          { titre: "Antenne", texte: "Capte les vieilles ondes du musée. Fragile, voir les avis." },
        ],
      },
    },
    fiche: {
      caracteristiques: [
        { label: "statut", valeur: "produit imaginaire du musée, non commercialisé" },
        { label: "plateau", valeur: "7 plis (fiction)" },
        { label: "largeurs", valeur: '7,75" à 8,5"' },
        { label: "origine", valeur: "Bureau des retours, 2046 → 2026" },
      ],
      fonctionnalites: [],
      sports: ["skateboard"],
    },
    taille: { type: "planche" },
    entretien: {
      symboles: [],
      consignes: ["Un chiffon sec sur le grip, on resserre les trucks, on vérifie que les roues tournent librement."],
      conseils: [],
    },
    secondeVie: {
      idees: [
        { titre: "Réparer avant de jeter", texte: "Au musée, le robot répare son propre bras avec un tournevis poli par les années. Sa planche suit la même règle." },
        { titre: "Plateau cassé", texte: "Un plateau fendu devient étagère, banc ou panneau d'exposition." },
        { titre: "Roues usées", texte: "Les roues trop usées pour le skate font de bonnes roulettes de chariot d'atelier." },
      ],
    },
    situation: {
      titre: "Carnet de bord du robot",
      intro: "Deux entrées du carnet, retrouvées dans la mémoire fissurée du robot.",
      scenarios: [
        {
          id: "gare",
          label: "Le quai de la gare",
          source: "musee",
          etapes: [
            { moment: "2046", texte: "Je descends le quai en roulant doucement, la petite lampe à LED s'allume au-dessus de moi." },
            { moment: "2026", texte: "Au musée, la même pente mène au skatepark. Pointure 41 ? Une planche de 8,0 suffit." },
          ],
        },
        {
          id: "bowl",
          label: "Le bowl du skatepark",
          source: "musee",
          etapes: [
            { moment: "2046", texte: "Le concave tient mes pieds métalliques dans la courbe. L'antenne vibre, je capte les brèves de Flash 2046." },
            { moment: "2026", texte: "Les panneaux du skatepark diffusent encore ces brèves. Roule et écoute." },
          ],
        },
      ],
    },
    glossaire: [
      { terme: "Plateau (deck)", definition: "La planche en bois sur laquelle on se tient." },
      { terme: "Trucks", definition: "Les essieux métalliques qui portent les roues et permettent de tourner." },
      { terme: "Grip", definition: "Le papier abrasif collé sur le plateau pour que les chaussures accrochent." },
      { terme: "Concave", definition: "Le creux du plateau d'un bord à l'autre : il cale les pieds." },
      { terme: "Ollie", definition: "Le saut de base : on fait décoller la planche sans les mains." },
    ],
    vocabulaireTechnique: ["plateau", "trucks", "grip", "concave", "roulements", "ollie", "pop", "plis", "largeur"],
  },
};

export const ORDRE = ["chaussettes", "velo", "planche"];

/** Texte qui représente le produit pour la similarité avec les accessoires. */
export function texteProduit(p) {
  return [
    p.nom,
    p.nature,
    ...(p.fiche.sports ?? []),
    ...p.fiche.caracteristiques.map((c) => `${c.label} ${c.valeur}`),
    ...p.fiche.fonctionnalites.map((f) => `${f.titre} ${f.texte}`),
    ...p.discours.expert.points.map((x) => `${x.titre} ${x.texte}`),
    ...p.entretien.consignes,
    ...(p.secondeVie.idees ?? []).map((x) => x.texte),
  ].join(" ");
}

for (const id of ORDRE) PRODUITS[id].avis = AVIS[id] ?? [];

export const PROVENANCE = {
  depot: "https://github.com/Weamix/nuit_info_2026_decathlon_smart_description",
  commit: "c3f9b652a23d4e0906944e910de85cfc92f139a4",
  miseAJour: { chaussettes: chaussettes.miseAJour, velo: velo.miseAJour },
};
