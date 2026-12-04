// Point d'entrée des défis partenaires : des panneaux chargés à la demande.
// Chaque défi vit dans src/defis/<nom>/index.js et exporte `monter(conteneur, ctx)`,
// qui renvoie une fonction de nettoyage. Rien n'est chargé tant que le panneau n'est pas ouvert.
import { jetons } from "./shared/jetons.js";

const DEFIS = {
  casino: { titre: "Casino du Temps", charger: () => import("./casino/index.js") },
  "casino-arcade": { titre: "Arcade du Casino", charger: () => import("./casino/arcade.js") },
  boutique: { titre: "Atelier Caméléon", charger: () => import("./boutique/index.js") },
};

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = "/src/defis/defis.css";
document.head.append(style);

const dialog = document.createElement("dialog");
dialog.className = "defis-dialog";
dialog.setAttribute("aria-labelledby", "defis-titre");
// Les touches restent dans le panneau : le skateur ne bouge pas pendant un défi.
dialog.addEventListener("keydown", (e) => e.stopPropagation());
dialog.addEventListener("keyup", (e) => {
  if (dialog.dataset.defi !== "casino-arcade") e.stopPropagation();
});
dialog.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  fermer();
});
document.body.append(dialog);

let nettoyer = null;
let session = 0;
function demonter() {
  nettoyer?.();
  nettoyer = null;
  dialog.replaceChildren();
}
// L'événement « close » arrive après coup : s'il suit un changement de défi,
// le dialog est déjà rouvert et il ne faut pas vider le nouveau panneau.
dialog.addEventListener("close", () => {
  if (!dialog.open) demonter();
});
// Fermeture explicite : on ne dépend pas de l'événement « close », absent dans certains navigateurs embarqués.
function fermer() {
  if (!dialog.open) return;
  session++;
  demonter();
  dialog.close();
}
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  fermer();
});

async function ouvrir(nom, options = {}) {
  const defi = DEFIS[nom];
  if (!defi) throw new Error(`Défi inconnu : ${nom}`);
  const courante = ++session;
  if (dialog.open) {
    demonter();
    dialog.close();
  }
  dialog.innerHTML = `<header class="defis-entete"><h2 id="defis-titre"></h2>
    <span class="defis-solde" aria-live="polite"></span>
    <button type="button" class="defis-fermer">Fermer</button></header><div class="defis-contenu"></div>`;
  dialog.dataset.defi = nom;
  dialog.querySelector("h2").textContent = options.titre ?? defi.titre;
  dialog.querySelector(".defis-fermer").addEventListener("click", fermer);
  const solde = dialog.querySelector(".defis-solde");
  const maj = () => (solde.textContent = `${jetons.solde()} jetons de mémoire`);
  maj();
  const stop = jetons.ecouter(maj);
  nettoyer = () => { stop(); options.aLaFermeture?.(); };
  dialog.showModal();
  try {
    const module = await defi.charger();
    // Fermé ou remplacé pendant le chargement : on n'installe rien.
    if (courante !== session || !dialog.open) return;
    const fin = await module.monter(dialog.querySelector(".defis-contenu"), { jetons, fermer, ...options });
    if (courante !== session || !dialog.open) {
      fin?.();
      return;
    }
    nettoyer = () => {
      stop();
      fin?.();
      options.aLaFermeture?.();
    };
  } catch (error) {
    if (courante === session && dialog.open) fermer();
    throw error;
  }
}

// Le parcours du musée en skate signale chaque invention découverte pour la première fois.
window.addEventListener("pilou:invention", (event) => {
  jetons.gagner(2, `Invention découverte : ${event.detail?.name ?? "inconnue"}`);
});

// API publique : utilisée par la passerelle MCP et la console.
window.pilouterie = { ouvrir, fermer, jetons, defis: Object.keys(DEFIS) };
