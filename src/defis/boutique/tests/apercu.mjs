// Aperçu texte d'une page, pour relire le discours sans navigateur :
// node src/defis/boutique/tests/apercu.mjs velo expert
import { installerDom } from "./mini-dom.mjs";

const [id = "chaussettes", niveau = "debutant", calme] = process.argv.slice(2);
const dom = installerDom();
dom.stock.set("pilouterie.boutique.prefs", JSON.stringify({ produit: id, niveau, calme: calme === "calme" }));
const { monter } = await import("../index.js");
const conteneur = dom.creer("div");
await monter(conteneur, {});

function imprimer(n, prof = 0) {
  for (const c of n.childNodes) {
    if (!c.tagName) continue;
    const bloc = /^(H\d|P|LI|DT|DD|CAPTION|TR|SUMMARY|BLOCKQUOTE|OUTPUT|LEGEND|LABEL|BUTTON)$/.test(c.tagName);
    if (bloc) {
      const t = c.textContent.replace(/\s+/g, " ").trim();
      if (t) console.log(`${"  ".repeat(prof)}${c.tagName.toLowerCase().padEnd(10)} ${t}`);
    } else imprimer(c, c.tagName === "SECTION" ? prof + 1 : prof);
  }
}
imprimer(conteneur.querySelector(".bq-panneau"));
