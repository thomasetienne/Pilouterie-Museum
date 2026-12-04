export const ROUE_TEINTES = [
  "#2c6e5e", "#8c4937", "#326764", "#7f3946", "#376f4d", "#8d502e",
  "#315c63", "#75394d", "#2a6856", "#895148", "#346064", "#81493e",
];

const THEMES = ["ÉNERGIE", "SANTÉ", "VIVANT", "ESPACE", "INFO", "SOCIÉTÉ"];

export function etiquetteSecteur(index) {
  return `${THEMES[Math.floor(index / 2)]} ${index % 2 ? "F" : "R"}`;
}
