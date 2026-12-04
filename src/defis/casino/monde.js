// Casino du Temps dans le skatepark (défi CGI) : décor en géométries simples d'après la planche de design,
// et quatre meubles qui ouvrent chacun leur jeu par le bouton d'interaction du jeu.
// Les modèles pourront être remplacés par des GLB Blender sans changer les stations.
import {
  O as BoxGeometry, qt as Group, ar as Mesh, or as MeshBasicMaterial, no as Vector3,
  B as CircleGeometry, ct as CylinderGeometry,
} from "../../vendor/three/core.js";

import { amenagerSalle, cadranRoulette, COLORS as COULEURS, DOOR, FACADE, ROOM, ROOM_WALLS } from "./architecture.js";
import { ARCADES } from "./arcade-rules.js";
import { BORNE_X, monterBornes } from "./arcade-world.js";
import { piecesCasino } from "./pieces.js";

const CROUPIER = { local: new Vector3(-1.4, 0, 4.93), angle: 0.33 };
const half = FACADE.width / 2;
const sideLeft = DOOR.x - DOOR.width / 2;
const sideRight = DOOR.x + DOOR.width / 2;
const FACADE_COLLIDERS = [
  [[(sideLeft - half) / 2, 1.85, -0.17], [(sideLeft + half) / 2, 1.85, 0.17]],
  [[(sideRight + half) / 2, 1.85, -0.17], [(half - sideRight) / 2, 1.85, 0.17]],
  [[0, 5.02, -0.17], [half, 1.32, 0.17]],
  [[0, 6.215, -FACADE.depth / 2], [half, 0.125, FACADE.depth / 2]],
  [[0, -0.15, -FACADE.depth / 2], [half, 0.15, FACADE.depth / 2]],
  [[0, 3.17, -FACADE.depth + 0.17], [half, 3.17, 0.17]],
  ...[-1, 1].map(side => [[side * (half - 0.17), 3.17, -FACADE.depth / 2], [0.17, 3.17, FACADE.depth / 2]]),
];

const STATIONS = [
  { id: "accueil", titre: "Pilou, croupier de 2046", libelle: "Entrer au Casino", at: [0, 0, 5.25], height: 2.15 },
  { id: "vf", titre: "Vrai ou Futur ?", libelle: "Jouer à Vrai ou Futur ?", at: [0, 0, 1.12], height: 1.28 },
  { id: "roulette", titre: "Roulette des époques", libelle: "Jouer à la roulette", at: [-3.02, 0, -1.92], height: 2.08 },
  { id: "booster", titre: "Booster de cartes", libelle: "Ouvrir des cartes", at: [3.05, 0, -1.96], height: 1.67 },
  { id: "quiz", titre: "Quiz du musée", libelle: "Répondre au quiz", at: [2.87, 0, 1.43], height: 1.39 },
  { id: "sortie", titre: "Retour au skatepark", libelle: "Sortir du Casino", at: [0, 0, 3.86], height: 1.18 },
  ...ARCADES.map(jeu => ({
    id: jeu.id, titre: jeu.title, libelle: "Jouer à", at: [BORNE_X + 1.10, 0, jeu.z], height: 1.48,
  })),
];

const MEUBLES = [
  ["roue_pied", [-3.02, 0, -3.27], 0, [0.42, 0.84, 0.33]],
  ["table_cartes", [0, 0, -0.25], 0, [1.32, 0.52, 0.77]],
  ["distributeur_booster", [3.05, 0, -3.28], 0, [0.44, 0.93, 0.34]],
  ["comptoir_echange", [3.84, 0, 1.43], -Math.PI / 2, [0.84, 0.67, 0.32]],
];

export function createCasino({
  scene, registerInteraction, loader, world, rapier, collisionGroups, camera, canvas,
  lockInput,
}) {
  const jetables = [];
  const mat = (couleur, extra = {}) => {
    const m = new MeshBasicMaterial({ color: couleur, ...extra });
    jetables.push(m);
    return m;
  };
  const geo = (g) => (jetables.push(g), g);
  const piece = (geometrie, materiau, [x, y, z], parent) => {
    const m = new Mesh(geometrie, materiau);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const racine = new Group();
  racine.name = "casino-du-temps";
  racine.position.set(ROOM.x, ROOM.y, ROOM.z);
  scene.add(racine);
  jetables.push(...amenagerSalle(racine, { piece, geo, mat }));
  const bornes = monterBornes(racine, { piece, geo, mat });
  for (const borne of bornes.values()) jetables.push(borne.texture);

  const batiment = new Group();
  batiment.position.set(FACADE.x, FACADE.y, FACADE.z);
  scene.add(batiment);
  const roueGroupe = new Group();
  roueGroupe.position.set(-3.02, 2.45, -3.27);
  racine.add(roueGroupe);
  const croupierGroupe = new Group();
  croupierGroupe.position.copy(CROUPIER.local);
  croupierGroupe.rotation.y = CROUPIER.angle;
  racine.add(croupierGroupe);
  const marqueur = new Group();
  marqueur.name = "casino-quest-marker";
  marqueur.position.set(CROUPIER.local.x, 2.55, CROUPIER.local.z);
  racine.add(marqueur);
  piece(geo(new BoxGeometry(0.24, 0.7, 0.1)), mat(COULEURS.dark), [0, 0.31, 0], marqueur);
  piece(geo(new BoxGeometry(0.145, 0.58, 0.12)), mat(COULEURS.gold), [0, 0.31, 0.08], marqueur);
  piece(geo(new BoxGeometry(0.2, 0.2, 0.1)), mat(COULEURS.dark), [0, -0.16, 0], marqueur);
  piece(geo(new BoxGeometry(0.12, 0.12, 0.12)), mat(COULEURS.gold), [0, -0.16, 0.08], marqueur);
  // Un petit tapis circulaire rend l'accueil visible depuis le skate.
  piece(
    geo(new CylinderGeometry(0.85, 0.92, 0.025, 28)),
    mat(COULEURS.aqua),
    [CROUPIER.local.x, 0.013, CROUPIER.local.z],
    racine,
  );
  const charges = [];
  let detruit = false;
  // Keep the stage lit independently from the shaded park and preserve authored maps.
  const aplatir = (modele, garder = () => false) => {
    const convert = (origine) => {
      if (garder(origine)) return origine;
      const emissif = origine.emissive && origine.emissiveIntensity > 0 && origine.emissive.getHex() !== 0;
      const materiau = new MeshBasicMaterial({
        color: emissif ? origine.emissive : origine.color,
        map: emissif ? (origine.emissiveMap ?? origine.map) : origine.map,
        side: origine.side,
        vertexColors: origine.vertexColors,
      });
      origine.dispose();
      return materiau;
    };
    modele.traverse((o) => {
      if (!o.isMesh) return;
      o.material = Array.isArray(o.material) ? o.material.map(convert) : convert(o.material);
    });
  };
  const detruireModele = (modele) => {
    modele.traverse((o) => {
      o.geometry?.dispose();
      for (const materiau of [o.material].flat()) {
        materiau?.map?.dispose();
        materiau?.dispose();
      }
    });
  };
  const exterieur = (m) => /brique|pierre/.test(m.name ?? "");
  const charger = (nom, parent, [x, y, z] = [0, 0, 0], angle = 0) =>
    loader?.loadAsync(`/assets/models/casino/${nom}.glb`).then(({ scene: modele }) => {
      if (detruit) { detruireModele(modele); return; }
      aplatir(modele, nom === "casino_batiment" ? exterieur : undefined);
      modele.position.set(x, y, z);
      modele.rotation.y = angle;
      parent.add(modele);
      charges.push(modele);
    }).catch((erreur) => console.warn(`[casino] ${nom}.glb indisponible`, erreur));

  charger("casino_batiment", batiment);
  charger("croupier", croupierGroupe);
  charger("enseigne_neon", batiment, [DOOR.x, 4.42, 0.19]);
  for (const [nom, at, angle] of MEUBLES) charger(nom, racine, at, angle);
  charger("roue_disque", roueGroupe);
  const cadran = cadranRoulette();
  jetables.push(cadran);
  piece(geo(new CircleGeometry(1.02, 64)), mat("#fff", { map: cadran }), [0, 0, 0.326], roueGroupe);

  const rideau = new Group();
  rideau.name = "casino-rideau";
  rideau.position.set(DOOR.x, 0, -0.17);
  batiment.add(rideau);
  const tole = mat("#48645e");
  const lame = mat("#6a857b");
  piece(geo(new BoxGeometry(DOOR.width, DOOR.height, 0.10)), tole, [0, DOOR.height / 2, 0], rideau);
  for (let k = 1; k < 15; k++) {
    piece(geo(new BoxGeometry(DOOR.width, 0.026, 0.024)), lame, [0, k * DOOR.height / 15, 0.055], rideau);
  }
  piece(geo(new BoxGeometry(DOOR.width, 0.07, 0.13)), mat(COULEURS.gold), [0, 0.06, 0.05], rideau);
  const centreBaie = new Vector3(FACADE.x + DOOR.x, FACADE.y, FACADE.z + 0.85);
  let ouverture = 0;

  const corps = [];
  let collisionRideau;
  if (world && rapier) {
    const solide = (origine, angle, boites) => {
      const body = world.createRigidBody(rapier.RigidBodyDesc.fixed()
        .setTranslation(origine.x, origine.y, origine.z)
        .setRotation({ x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) }));
      for (const [[cx, cy, cz], [hx, hy, hz]] of boites) {
        const forme = rapier.ColliderDesc.cuboid(hx, hy, hz).setTranslation(cx, cy, cz).setFriction(0);
        if (collisionGroups !== undefined) forme.setCollisionGroups(collisionGroups);
        world.createCollider(forme, body);
      }
      corps.push(body);
      return body;
    };
    solide(FACADE, 0, FACADE_COLLIDERS);
    solide(ROOM, 0, ROOM_WALLS.map(({ at, size }) => [at, size.map(v => v / 2)]));
    for (const [, at, angle, demi] of MEUBLES) {
      solide(racine.localToWorld(new Vector3(...at)), angle, [[[0, demi[1], 0], demi]]);
    }
    for (const { z } of ARCADES) {
      solide(racine.localToWorld(new Vector3(BORNE_X, 0, z)), Math.PI / 2, [[[0, 1.12, 0.06], [0.71, 1.12, 0.34]]]);
    }
    const body = solide(FACADE, 0, [
      [[DOOR.x, DOOR.height / 2, -0.17], [DOOR.width / 2, DOOR.height / 2, 0.06]],
    ]);
    collisionRideau = body.collider(0);
  }

  const stations = STATIONS.map(s => ({ ...s, local: new Vector3(...s.at), hauteur: s.height }));
  const mondeStation = (s) => racine.localToWorld(s.local.clone());
  const entreeInterieure = racine.localToWorld(new Vector3(0, 0.02, 2.22));
  const sortieExterieure = new Vector3(centreBaie.x, FACADE.y, FACADE.z + 2.2);
  let rotationRoue = 0;
  let tourRoue = null;
  let cameraX = ROOM.x;
  let borneActive = null;
  let cadreBorne = null;
  let zoomBorne = 0;
  let riderMasque = null;
  const pointVise = new Vector3();
  let proche = null;
  let retirer = null;
  let interactionPoint = null;
  let ouvrirApresDialogue = false;
  let dansCasino = false;
  let transition = null;
  let directionX = 0;
  let directionAvant = 0;
  let dernierRider = null;
  let dernierZ = null;
  let voile = null;
  let indiceSortie = null;
  const bourse = document.createElement("p");
  bourse.className = "defis-jetons casino-pieces-hud";
  bourse.setAttribute("aria-live", "polite");
  const afficherSolde = (solde) => (bourse.textContent = `${solde} pièce${solde === 1 ? "" : "s"} d’arcade`);
  const retirerSolde = piecesCasino.ecouter(afficherSolde);
  afficherSolde(piecesCasino.solde());
  const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");

  function preparerVoile() {
    if (voile) return voile;
    voile = document.createElement("div");
    voile.className = "casino-transition";
    voile.innerHTML = '<div class="casino-transition-carte"><span>Casino du Temps</span><strong>Bienvenue dans la salle de jeu</strong><small>Pilou ouvre le rideau…</small></div>';
    voile.setAttribute("aria-live", "polite");
    document.body.append(voile);
    return voile;
  }

  function afficherIndiceSortie() {
    if (indiceSortie) return;
    indiceSortie = document.createElement("button");
    indiceSortie.type = "button";
    indiceSortie.className = "casino-sortie-hint";
    indiceSortie.addEventListener("click", () => {
      if (!document.querySelector(".defis-dialog[open]")) demarrerTransition(dernierRider, true);
    });
    indiceSortie.innerHTML = "<kbd>X</kbd> Sortir du Casino";
    indiceSortie.setAttribute("aria-keyshortcuts", "X");
    document.body.append(indiceSortie);
  }

  function cacherIndiceSortie() {
    indiceSortie?.remove();
    indiceSortie = null;
  }

  function surToucheCasino(event) {
    if (!dansCasino || transition || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key.toLowerCase() !== "x") return;
    if (document.querySelector(".defis-dialog[open], .museum-briefing[open]")) return;
    if (window.dialog?.conversation) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    demarrerTransition(dernierRider, true);
  }
  window.addEventListener("keydown", surToucheCasino, true);

  function teleporter(rider, point, yawDeg) {
    if (!rider?.sim) return;
    window.dispatchEvent(new CustomEvent("skate-teleport", {
      detail: { x: point.x, y: point.y + 0.58, z: point.z, yawDeg },
    }));
  }

  function definirInterieur(interieur) {
    dansCasino = interieur;
    definirDirection(0, 0);
    if (!interieur && borneActive) window.pilouterie?.fermer();
    if (interieur) {
      cameraX = ROOM.x;
      document.body.append(bourse);
      afficherIndiceSortie();
    } else {
      bourse.remove();
      cacherIndiceSortie();
    }
  }

  function demarrerTransition(rider, sortie = false) {
    if (detruit || transition || !rider?.riderPosition || (sortie ? !dansCasino : dansCasino)) return;
    retirer?.();
    retirer = null;
    proche = null;
    const el = preparerVoile();
    el.classList.add("visible", "sombre");
    el.querySelector("strong").textContent = sortie ? "Retour au skatepark" : "Bienvenue au Casino";
    el.querySelector("small").textContent = sortie ? "À bientôt !" : "Pilou ouvre le rideau…";
    transition = { rider, sortie, debut: performance.now(), teleporte: false };
    lockInput?.(true, "casino-transition");
  }

  function suivreTransition() {
    const { rider, sortie, debut } = transition;
    const age = performance.now() - debut;
    const reduit = mouvementReduit.matches;
    if (!transition.teleporte && age >= (reduit ? 45 : 320)) {
      teleporter(rider, sortie ? sortieExterieure : entreeInterieure, sortie ? 180 : 0);
      definirInterieur(!sortie);
      transition.teleporte = true;
      voile.classList.remove("sombre");
    }
    if (age >= (reduit ? 100 : 690) && transition.teleporte) {
      voile.classList.remove("visible");
      transition = null;
      lockInput?.(false, "casino-transition");
    }
  }

  function preparerDeplacement(ctrl) {
    if (!dansCasino) return;
    ctrl.crouchHeld = false;
    ctrl.jumpRequestTime = 0;
    ctrl.requestedFlip = -1;
    ctrl.standingTrickFlip = null;
  }

  function definirDirection(x, avant) {
    directionX = x;
    directionAvant = avant;
  }

  function limiterDeplacement(ctrl, dt) {
    if (!dansCasino) return;
    const velocity = ctrl.body.linearVelocity;
    const bloque = borneActive || transition;
    const x = bloque ? 0 : directionX;
    const avant = bloque ? 0 : directionAvant;
    const norme = Math.hypot(x, avant);
    const vitesse = 1.95 / Math.max(1, norme);
    const lissage = 1 - Math.exp(-(norme > 0 ? 13 : 20) * dt);
    const niveler = (valeur, cible) => valeur + (cible - valeur) * lissage;
    // Dans le repère du simulateur, +Z pointe vers le haut de l’écran du casino.
    const Direction = velocity.constructor;
    ctrl.body.linearVelocity = new Direction(
      niveler(velocity.x, x * vitesse), Math.min(velocity.y, 0.9), niveler(velocity.z, avant * vitesse),
    );
    if (norme > 0.08 && ctrl.State === "Riding") {
      const cap = Math.atan2(ctrl.heading.x, ctrl.heading.z);
      const ecart = Math.atan2(x, avant) - cap;
      const angle = cap + Math.atan2(Math.sin(ecart), Math.cos(ecart)) * (1 - Math.exp(-17 * dt));
      ctrl.heading = new Direction(Math.sin(angle), 0, Math.cos(angle));
      ctrl.applyPose(ctrl.FootPosition);
    }
  }

  function parler() {
    ouvrirApresDialogue = false;
    if (!window.dialog?.talk || !window.dialog?.anchorOn) {
      demarrerTransition(dernierRider);
      return;
    }
    const anchor = window.dialog.anchorOn(croupierGroupe, {
      offset: [0, 2.25, 0],
      radius: 0.3,
    });
    window.dialog.talk(
      {
        hi: {
          who: "npc",
          text:
            "{wave}Bienvenue au Casino du Temps !{/wave}{p=.25} Les bornes t’attendent avec une bourse de {b}pièces d’arcade{/b}.",
          choices: [
            { text: "Entrer au casino", next: "go", icon: "shop" },
            { text: "Comment ça marche ?", next: "aide", icon: "facts" },
            { text: "Plus tard", next: "bye", icon: "back" },
          ],
        },
        aide: {
          who: "npc",
          text:
            "Essaie les trois bornes sur le mur de gauche. Tu peux aussi jouer à {b}Vrai ou Futur{/b}, tourner la roulette ou ouvrir un booster.",
          choices: [
            { text: "Entrer au casino", next: "go", icon: "shop" },
            { text: "Plus tard", next: "bye", icon: "back" },
          ],
        },
        go: {
          who: "npc",
          text:
            "{pop}Les jeux sont ouverts !{/pop}{p=.25} La roulette est à gauche. {wave}Bonne chance.{/wave}",
        },
        bye: {
          who: "npc",
          text:
            "Pas de souci.{p=.2} Le temps ne presse personne… sauf en {b}2046{/b}.",
        },
      },
      "hi",
      {
        npc: {
          name: "Pilou · croupier de 2046",
          anchor,
        },
      },
      {
        onLine: (ligne) => {
          if (ligne === "go") ouvrirApresDialogue = true;
        },
        onEnd: () => {
          if (!ouvrirApresDialogue) return;
          ouvrirApresDialogue = false;
          setTimeout(() => demarrerTransition(dernierRider), 160);
        },
      },
    );
  }

  function quitterBorne() {
    if (!borneActive) return;
    borneActive = null;
    if (riderMasque) riderMasque.object.visible = riderMasque.visible;
    riderMasque = null;
    lockInput?.(false, "casino-arcade");
    if (dansCasino && !detruit) afficherIndiceSortie();
  }

  function ouvrir(station) {
    if (station.id === "accueil") {
      parler();
      return;
    }
    if (station.id === "sortie") {
      demarrerTransition(dernierRider, true);
      return;
    }
    const borne = bornes.get(station.id);
    if (borne) {
      if (!window.pilouterie || borneActive) return;
      borneActive = cadreBorne = borne;
      cacherIndiceSortie();
      const object = dernierRider?.rider?.root;
      if (object) {
        riderMasque = { object, visible: object.visible };
        object.visible = false;
      }
      lockInput?.(true, "casino-arcade");
      window.pilouterie.ouvrir("casino-arcade", {
        station: station.id,
        titre: station.titre,
        ecran: borne,
        aLaFermeture: quitterBorne,
      }).catch(error => {
        if (borneActive === borne) window.pilouterie.fermer();
        console.error("[casino] borne indisponible", error);
      });
      return;
    }
    window.pilouterie?.ouvrir("casino", {
      station: station.id,
      titre: station.titre,
      animerRoulette,
    });
  }

  function animerRoulette(index, duration) {
    const cible = (index + 0.5) * Math.PI / 6;
    const base = Math.floor(rotationRoue / (2 * Math.PI)) * 2 * Math.PI;
    const end = base + (duration ? 10 : 2) * Math.PI + cible;
    tourRoue = { from: rotationRoue, to: end, start: performance.now(), duration };
  }

  function placerCamera(obj, point) {
    if (!obj?.position || !point) return;
    const mobile = obj.aspect < 0.9;
    const x = ROOM.x + Math.max(-2.0, Math.min(2.0, (point.x - ROOM.x) * (mobile ? 0.73 : 0.40)));
    cameraX += (x - cameraX) * (mouvementReduit.matches ? 1 : 0.16);
    const lerp = (a, b, t) => a + (b - a) * t;
    zoomBorne = lerp(zoomBorne, borneActive ? 1 : 0, mouvementReduit.matches ? 1 : 0.17);
    obj.position.set(cameraX, ROOM.y + (mobile ? 3.70 : 3.82), ROOM.z + 3.94);
    pointVise.set(cameraX, ROOM.y + 1.08, ROOM.z - 1.12);
    let fov = mobile ? 82 : 76;
    if (cadreBorne && zoomBorne > 0.002) {
      const z = ROOM.z + cadreBorne.z;
      obj.position.set(
        lerp(obj.position.x, ROOM.x + BORNE_X + (mobile ? 2.45 : 1.84), zoomBorne),
        lerp(obj.position.y, ROOM.y + 1.77, zoomBorne),
        lerp(obj.position.z, z, zoomBorne),
      );
      pointVise.set(
        lerp(pointVise.x, ROOM.x + BORNE_X + 0.30, zoomBorne),
        lerp(pointVise.y, ROOM.y + 1.48, zoomBorne),
        lerp(pointVise.z, z, zoomBorne),
      );
      fov = lerp(fov, mobile ? 63 : 48, zoomBorne);
    }
    obj.lookAt(pointVise);
    if (obj.fov !== fov) {
      obj.fov = fov;
      obj.updateProjectionMatrix();
    }
    obj.updateMatrixWorld(true);
  }

  return {
    update(rider, actif, dt = 1 / 60) {
      dernierRider = rider;
      marqueur.position.y = 2.55 + (mouvementReduit.matches ? 0 : Math.sin(performance.now() / 420) * 0.07);
      marqueur.visible = actif && !dansCasino && !transition;
      croupierGroupe.position.y = mouvementReduit.matches ? 0 : Math.sin(performance.now() / 640) * 0.018;
      const pos = rider?.riderPosition;
      const procheBaie = actif && pos && Math.hypot(pos.x - centreBaie.x, pos.z - centreBaie.z) < 9
        && Math.abs(pos.y - centreBaie.y) < 4.5;
      const angleRideau = procheBaie || dansCasino || transition ? 1 : 0;
      ouverture += (angleRideau - ouverture) * (mouvementReduit.matches ? 1 : 1 - Math.exp(-10 * Math.min(dt, 0.1)));
      rideau.position.y = ouverture * (DOOR.height + 0.04);
      rideau.visible = ouverture < 0.985;
      const ferme = ouverture < 0.57;
      if (collisionRideau && collisionRideau.isEnabled() !== ferme) collisionRideau.setEnabled(ferme);

      if (tourRoue) {
        const { from, to, start, duration } = tourRoue;
        const t = duration ? Math.min(1, (performance.now() - start) / duration) : 1;
        rotationRoue = from + (to - from) * (1 - (1 - t) ** 3);
        roueGroupe.rotation.z = rotationRoue;
        if (t >= 1) tourRoue = null;
      }
      const p = actif ? rider?.riderPosition : null;
      const avant = dernierZ;
      dernierZ = p?.z ?? null;
      const now = performance.now();
      for (const borne of bornes.values()) borne.update(now);
      if (transition) { suivreTransition(); return; }
      const seuil = FACADE.z - 0.45;
      if (p && avant !== null && Math.abs(avant - p.z) < 1 && ouverture > 0.57
        && Math.abs(p.x - centreBaie.x) < DOOR.width / 2 - 0.14
        && Math.abs(p.y - (FACADE.y + 0.58)) < 1.15
        && (p.z < seuil) !== (avant < seuil)) {
        definirInterieur(p.z < seuil);
      } else if (dansCasino && (!p || Math.abs(p.x - ROOM.x) > ROOM.width / 2 + 0.4
        || Math.abs(p.y - ROOM.y) > ROOM.height || p.z < ROOM.z - ROOM.depth / 2 - 0.4
        || p.z > FACADE.z + 0.4)) {
        definirInterieur(false);
      }
      let cible = null;
      if (actif && p && !borneActive) {
        let meilleure = (dansCasino ? 2.50 : 2.85) ** 2;
        for (const s of stations) {
          if (s.id === "accueil" && dansCasino) continue;
          if (s.id === "sortie" && !dansCasino) continue;
          if (s.id !== "accueil" && s.id !== "sortie" && !dansCasino) continue;
          const w = mondeStation(s);
          const d = (w.x - p.x) ** 2 + (w.z - p.z) ** 2;
          if (bornes.has(s.id) && d > 1.45 ** 2) continue;
          if (d < meilleure && Math.abs(w.y - p.y) < 2.5) {
            meilleure = d;
            cible = s;
          }
        }
      }
      interactionPoint = null;
      if (cible && camera && canvas) {
        const ancre = mondeStation(cible);
        ancre.y += cible.hauteur + 0.25;
        ancre.project(camera);
        const visible = Math.abs(ancre.x) < 1 && Math.abs(ancre.y) < 1 && ancre.z >= -1 && ancre.z <= 1;
        const rect = canvas.getBoundingClientRect();
        interactionPoint = {
          x: visible ? rect.left + (ancre.x + 1) * rect.width / 2 : rect.left + rect.width * 0.5,
          y: visible ? rect.top + (1 - ancre.y) * rect.height / 2 : rect.bottom - 72,
          r: 0,
        };
      }
      if (cible === proche) return;
      retirer?.();
      retirer = null;
      proche = cible;
      if (cible && registerInteraction) {
        retirer = registerInteraction({
          id: `casino:${cible.id}`,
          label: bornes.has(cible.id) ? `Jouer à ${cible.titre}` : cible.libelle,
          accessibleLabel: bornes.has(cible.id) ? `Jouer à ${cible.titre}` : `${cible.libelle} · ${cible.titre}`,
          position: mondeStation(cible),
          tall: cible.hauteur,
          anchor: () => interactionPoint ? () => interactionPoint : null,
          start: () => ouvrir(cible),
        });
      }
    },
    position: () => ({ x: racine.position.x, y: racine.position.y, z: racine.position.z, angle: racine.rotation.y }),
    parler,
    entrer: () => demarrerTransition(dernierRider),
    sortir: () => demarrerTransition(dernierRider, true),
    dansCasino: () => dansCasino,
    placerCamera,
    definirDirection,
    preparerDeplacement,
    limiterDeplacement,
    stations: () =>
      stations.map((station) => {
        const point = mondeStation(station);
        return { id: station.id, titre: station.titre, x: point.x, y: point.y, z: point.z };
      }),
    dispose() {
      detruit = true;
      quitterBorne();
      window.removeEventListener("keydown", surToucheCasino, true);
      cacherIndiceSortie();
      transition = null;
      bourse.remove();
      retirerSolde();
      voile?.remove();
      lockInput?.(false, "casino-transition");
      retirer?.();
      for (const body of corps) world?.removeRigidBody(body);
      scene.remove(batiment);
      scene.remove(racine);
      for (const j of jetables) j.dispose?.();
      for (const modele of charges) detruireModele(modele);
    },
  };
}
