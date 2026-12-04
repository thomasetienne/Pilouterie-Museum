// Les brèves sont des fictions du musée. Une phrase par panneau pour les lire en roulant.
export const museumNews = [
  { title: "Des radis sur Mars", detail: "Le rover pose avec sa première récolte.", place: "Mars" },
  { title: "Le banc roule", detail: "À Lille, le banc du maire gagne la course de skate.", place: "Lille" },
  { title: "Un bus sur la Lune", detail: "Six places. Terminus au cratère Tycho.", place: "Lune" },
  { title: "La cour boit la pluie", detail: "À Brest, la pluie du lycée arrose les tomates.", place: "Brest" },
];

// La police gravée dans les écrans 3D contient les capitales latines sans accents.
export function screenText(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}
