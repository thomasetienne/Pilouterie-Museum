// Le rig du skateur a une pose debout, mais aucun cycle de marche.
const FOULEE = 1.12;
const APPUI = 0.56;

function memoriser(objet) {
  return { objet, position: objet.position.clone(), rotation: objet.quaternion.clone() };
}

function restaurer({ objet, position, rotation }) {
  objet.position.copy(position);
  objet.quaternion.copy(rotation);
}

export function creerMarcheCasino(modele, rig, resoudreMembre) {
  const { space, hip, limbs } = rig;
  const supportPlanche = modele.getObjectByName("Board_mesh")?.parent;
  const couchesPlanche = new Map();
  const squelette = [modele];
  function releverOs(os) {
    if (os === rig.board) return;
    if (os.isBone) squelette.push(os);
    for (const enfant of os.children) releverOs(enfant);
  }
  if (space) releverOs(space);
  const repos = squelette.slice(1).map(memoriser);
  const precedent = squelette.map(memoriser);
  const membres = limbs.map(membre => ({
    ...membre,
    origine: membre.end.position.clone(),
    charniere: membre.hingeBind?.clone(),
    gauche: membre.upper.name.endsWith("L"),
  }));
  let phase = 0;
  let elan = 0;
  let part = 0;
  let poseAppliquee = false;

  function restaurerPose() {
    if (!poseAppliquee) return;
    for (const pose of precedent) restaurer(pose);
    poseAppliquee = false;
  }

  function cacherPlanche(cacher) {
    if (!cacher) {
      for (const [objet, masque] of couchesPlanche) objet.layers.mask = masque;
      couchesPlanche.clear();
      return;
    }
    for (const objet of supportPlanche?.children ?? []) {
      if (objet.name !== "Board_mesh" && !/^wear:board~?$/.test(objet.name)) continue;
      if (!couchesPlanche.has(objet)) couchesPlanche.set(objet, objet.layers.mask);
      objet.layers.mask = 0;
    }
  }

  function animerMembre(membre, amplitude) {
    const t = (phase + (membre.gauche ? 0 : 0.5)) % 1;
    const point = membre.end.position.copy(membre.origine);
    if (membre.leg) {
      const balancement = Math.max(0, (t - APPUI) / (1 - APPUI));
      const arrivee = balancement * balancement * (3 - 2 * balancement);
      const trajet = t <= APPUI ? 0.5 - t / APPUI : arrivee - 0.5;
      point.z += amplitude * FOULEE * APPUI * trajet;
      point.y += amplitude * 0.14 * Math.sin(Math.PI * balancement);
    } else {
      point.x *= 0.70;
      point.y -= 0.04;
      point.z -= amplitude * 0.15 * Math.cos(2 * Math.PI * t);
    }
    resoudreMembre(membre);
  }

  return {
    restaurerPose,
    update(dansCasino, vitesse, dt) {
      cacherPlanche(dansCasino);
      const objectif = dansCasino ? 1 : 0;
      part += (objectif - part) * (1 - Math.exp(-19 * dt));
      if (Math.abs(part - objectif) < 0.003) part = objectif;
      if (!space || !hip || part === 0) return;

      const marche = dansCasino && vitesse > 0.10 ? Math.min(1, vitesse / 1.1) : 0;
      elan += (marche - elan) * (1 - Math.exp(-14 * dt));
      if (marche > 0) phase = (phase + vitesse * dt / FOULEE) % 1;
      else if (elan < 0.02) {
        elan = 0;
        phase = 0;
      }

      for (const pose of precedent) {
        pose.position.copy(pose.objet.position);
        pose.rotation.copy(pose.objet.quaternion);
      }
      for (const pose of repos) restaurer(pose);

      // Le modèle au repos regarde vers +Z. Le corps physique avance suivant -Z.
      modele.rotation.y = Math.PI;
      hip.position.y -= 0.025 + elan * (0.046 - 0.018 * Math.sin(4 * Math.PI * phase));
      hip.position.x += elan * 0.022 * Math.sin(2 * Math.PI * phase);
      for (const membre of membres) animerMembre(membre, elan);

      if (part < 1) {
        for (const { objet, position, rotation } of precedent) {
          objet.position.lerp(position, 1 - part);
          objet.quaternion.slerp(rotation, 1 - part);
        }
      }
      poseAppliquee = true;
    },
    dispose() {
      restaurerPose();
      cacherPlanche(false);
    },
  };
}
