// Notes du costumier du musée, par silhouette. Les coloris et les conditions
// de déblocage proviennent séparément de l’inventaire réellement affiché.
export const coupes = {
  hoodie: "La capuche encadre la tête du robot. Une bonne base pour reprendre la couleur des chaussures.",
  "jeans-jacket": "Une veste courte qui laisse voir la ceinture et le haut du pantalon.",
  "puffer-jacket": "Le volume se concentre aux épaules. Fais pivoter le robot pour voir la doudoune de profil.",
  shirt: "Les manches courtes dégagent les avant-bras mécaniques.",
  "work-shirt": "Une chemise de travail pour donner à Pilou une silhouette de mécano.",
  baggy: "La coupe large descend sur les chaussures. C’est le bas le plus présent dans la silhouette.",
  "baggy-shorts": "Un short ample qui laisse les articulations des jambes bien visibles.",
  jogger: "Le bas resserré encadre la cheville et laisse lire la forme de la chaussure.",
  shorts: "Les jambes découvertes mettent les chaussures au premier plan.",
  skinny: "Une coupe près de la jambe pour faire ressortir un haut volumineux.",
  boots: "La tige montante habille la cheville du robot et donne du poids à la silhouette.",
  converse: "Une paire montante. Avec un short, on voit toute la tige.",
  runners: "Un profil de basket de course. Ses empiècements permettent de reprendre une couleur du haut.",
  slippers: "Des chaussons sur une planche. Pilou assume le trajet de la chambre au bowl.",
  vans: "Une paire basse de skate qui laisse la cheville dégagée.",
};

export const tetes = {
  Antenne: "La silhouette radio de Pilou, reconnaissable à son antenne.",
  Chat: "Deux oreilles pointues au-dessus de la visière.",
  Punk: "Une crête pour reconnaître le robot de profil, même au fond du bowl.",
  Requin: "Un profil de squale au milieu du skatepark.",
  Flèche: "Une pointe qui prolonge la silhouette vers le haut.",
  Casquette: "La visière donne une direction au visage du robot.",
  Ours: "Des oreilles rondes pour adoucir la silhouette mécanique.",
  Rond: "Une tête toute en courbes, sans angles saillants.",
};

export const effets = {
  off: ["Sans traînée", "La planche passe sans laisser de trace."],
  fire: ["Flammes", "Une trace de feu prolonge le passage du skate."],
  rainbow: ["Arc-en-ciel", "Un ruban multicolore dessine le trajet."],
  laser: ["Laser", "Un trait lumineux souligne la trajectoire."],
  ice: ["Givre", "Un sillage glacé derrière les roues."],
  confetti: ["Confettis", "Des confettis ponctuent le passage du robot."],
  "cherry blossoms": ["Fleurs de cerisier", "Des pétales accompagnent la planche."],
  nature: ["Nature", "Un sillage végétal suit le skate."],
};

const profilsPlanches = {
  "Vague mauve": ["Des ondulations mauves. Pilou les associe aux lumières de la jetée.", "laser"],
  "Marbre bleu": ["Des veines de marbre traversent le graphisme sous le plateau.", "ice"],
  "Marches": ["Un motif en escalier, comme les marches du skatepark.", "fire"],
  "Balafre": ["Une entaille graphique pour un passage qui se remarque.", "fire"],
  "Chevron": ["Le motif en pointe donne un sens au dessin du plateau.", "nature"],
  "Pilouterie · Observatoire": ["La planche des chasseurs de balises du musée.", "confetti"],
  "Pilouterie · Orbite binaire": ["Une pièce du musée qui s’obtient en retrouvant les lettres PILO.", "laser"],
  "Pilouterie · Onde sonore": ["Le plateau souvenir du contre-la-montre de la plage.", "rainbow"],
};
export function profilPlanche(nom) {
  return profilsPlanches[nom] ?? ["Un plateau de la collection du skatepark.", "laser"];
}

function distanceCouleur(a, b) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const delta = shift => ((x >> shift) & 255) - ((y >> shift) & 255);
  return 2 * delta(16) ** 2 + 4 * delta(8) ** 2 + 3 * delta(0) ** 2;
}

// Classe les pièces disponibles selon leur couleur principale, puis leur
// couleur secondaire en cas de proximité. Le résultat est stable à égalité.
export function meilleurAccord(palette, candidats) {
  if (!palette.length) return null;
  let meilleur = null, minimum = Infinity;
  for (const candidat of candidats) {
    if (!candidat.palette.length) continue;
    const score = distanceCouleur(palette[0], candidat.palette[0]) +
      .2 * distanceCouleur(palette[1] ?? palette[0], candidat.palette[1] ?? candidat.palette[0]);
    if (score < minimum) {
      meilleur = candidat;
      minimum = score;
    }
  }
  return meilleur;
}
