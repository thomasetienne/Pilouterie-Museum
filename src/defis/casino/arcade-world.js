import { O as BoxGeometry, jr as PlaneGeometry, L as CanvasTexture, Qi as SRGBColorSpace, qt as Group }
  from "../../vendor/three/core.js";
import { ARCADES, CURB_MULTIPLIERS } from "./arcade-rules.js";

const FRAME = "#122622";
const PAPER = "#fff1ce";
const PANEL = "#30504a";
const width = 640, height = 420;
export const BORNE_X = -4.78;

function texte(ctx, label, x, y, size, color = PAPER, family = "monospace") {
  ctx.font = `700 ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(label, x, y, width - 48);
}

function deck(ctx, state, t, accent) {
  const cote = state.choix ?? 0;
  const angle = Math.PI * (cote + (state.result ? (6 + state.result.cote - cote) * t : 0));
  const cos = Math.cos(angle);
  ctx.save();
  ctx.translate(320, 208);
  ctx.rotate(-0.15);
  ctx.scale(1, Math.max(Math.abs(cos), 0.045));
  ctx.beginPath();
  ctx.roundRect(-148, -40, 296, 80, 38);
  ctx.fillStyle = cos >= 0 ? "#122a23" : accent;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAPER;
  ctx.stroke();
  if (cos < 0) {
    ctx.fillStyle = "#703d45";
    ctx.fillRect(-57, -38, 13, 76);
    ctx.fillRect(44, -38, 13, 76);
    texte(ctx, "PILOU", 0, 10, 29, FRAME, "Georgia");
  } else {
    ctx.fillStyle = "#577a6c";
    for (let x = -103; x <= 103; x += 16) {
      for (let y = -24; y <= 24; y += 12) ctx.fillRect(x, y, 2, 2);
    }
    ctx.lineWidth = 4;
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-92, 0); ctx.lineTo(91, 0); ctx.stroke();
  }
  ctx.restore();
}

function drop(ctx, state, t, accent) {
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = row % 2 ? "#72998f" : accent;
      ctx.beginPath();
      ctx.arc(103 + i * 66 + (row % 2 ? 30 : 0), 112 + row * 37, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const [i, value] of CURB_MULTIPLIERS.entries()) {
    const x = 70 + i * 100;
    const winner = state.result?.caseIndex === i && t >= 1;
    ctx.fillStyle = winner ? accent : "#234b43";
    ctx.fillRect(x, 297, 96, 46);
    texte(ctx, `×${value}`, x + 48, 327, 22, winner ? FRAME : PAPER);
  }
  const x = state.result ? 320 + (state.result.caseIndex - 2) * 100 * t
    + Math.sin(t * Math.PI * 8) * (1 - t) * 41 : 320;
  const y = state.result ? 79 + 212 * t - Math.abs(Math.sin(t * Math.PI * 8)) * (1 - t) * 12 : 79;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fillStyle = PAPER;
  ctx.fill();
}

function combo(ctx, state, t, accent) {
  const value = state.result && t >= 1 ? state.result.combo : state.combo ?? 3;
  texte(ctx, `×${value}`, 320, 223, 118, accent, "Georgia");
  if (state.result && t >= 1) texte(ctx, value === state.combo ? "＝" : value < state.combo ? "↓" : "↑", 320, 290, 43);
  else afficherChoix(ctx, ["←  PLUS BAS", "PLUS HAUT  →"], state.choix ?? 0, accent);
}

function afficherChoix(ctx, choix, actif, accent) {
  for (const [i, label] of choix.entries()) {
    const x = 89 + i * 244;
    ctx.fillStyle = i === actif ? accent : "#234b43";
    ctx.fillRect(x, 265, 218, 45);
    texte(ctx, label, x + 109, 294, 20, i === actif ? FRAME : PAPER);
  }
}

export function monterBornes(parent, { piece, geo, mat }) {
  return new Map(ARCADES.map(game => {
    const group = new Group();
    group.name = `borne-${game.id}`;
    group.position.set(BORNE_X, 0, game.z);
    group.rotation.y = Math.PI / 2;
    parent.add(group);
    const box = (size, at, color) => piece(geo(new BoxGeometry(...size)), mat(color), at, group);
    box([1.37, 2.24, 0.52], [0, 1.12, 0], FRAME);
    box([1.44, 0.24, 0.59], [0, 2.18, 0.025], game.accent);
    box([1.32, 0.17, 0.75], [0, 0.99, 0.15], PANEL);
    box([1.25, 0.068, 0.38], [0, 1.10, 0.35], game.accent);
    box([1.24, 0.83, 0.045], [0, 1.57, 0.267], PANEL);
    for (const side of [-1, 1]) {
      box([0.053, 1.98, 0.06], [side * 0.65, 1.14, 0.28], game.accent);
    }
    const touche = (x, largeur, color) => {
      box([largeur + 0.05, 0.052, 0.21], [x, 1.155, 0.46], FRAME);
      const cap = box([largeur, 0.075, 0.16], [x, 1.205, 0.46], color);
      return { cap, enfonceeJusqua: 0 };
    };
    const boutons = { jouer: touche(0, 0.30, PAPER) };
    if (game.options.length) {
      boutons.gauche = touche(-0.4, 0.17, game.accent);
      boutons.droite = touche(0.4, 0.17, game.accent);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    piece(geo(new PlaneGeometry(1.14, 0.75)), mat("#fff", { map: texture }), [0, 1.57, 0.30], group);

    let state = null;
    let portefeuille = null;
    let debut = 0;
    let actif = false;
    function draw(t) {
      ctx.fillStyle = "#0e2924";
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "#275147";
      for (let y = 0; y < height; y += 14) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }
      texte(ctx, game.title.toUpperCase(), 320, 52, 33, game.accent, "Georgia");
      if (portefeuille !== null) texte(ctx, `${portefeuille} PIÈCE${portefeuille === 1 ? "" : "S"}`, 547, 77, 17, game.accent);
      const data = state ?? {};
      if (game.id === "deck-flip") {
        deck(ctx, data, t, game.accent);
        if (!data.result) afficherChoix(ctx, ["←  GRIP", "DESSIN  →"], data.choix ?? 0, game.accent);
      }
      else if (game.id === "curb-drop") drop(ctx, data, t, game.accent);
      else combo(ctx, data, t, game.accent);
      ctx.fillStyle = FRAME;
      ctx.fillRect(0, 349, width, 71);
      texte(ctx, t >= 1 && data.message ? data.message : game.ecran, 320, 395, 25);
      texture.needsUpdate = true;
    }
    draw(1);
    return [game.id, {
      z: game.z,
      texture,
      afficher(data) {
        state = data;
        debut = performance.now();
        actif = data.duration > 0;
        draw(actif ? 0 : 1);
      },
      solde(valeur) {
        if (portefeuille === valeur) return;
        portefeuille = valeur;
        if (!actif) draw(1);
      },
      appuyer(touche) {
        const bouton = boutons[touche];
        if (bouton) bouton.enfonceeJusqua = performance.now() + 140;
      },
      update(now) {
        for (const bouton of Object.values(boutons)) {
          bouton.cap.position.y = now < bouton.enfonceeJusqua ? 1.158 : 1.205;
        }
        if (!actif) return;
        const t = Math.min(1, (now - debut) / state.duration);
        draw(t);
        if (t >= 1) actif = false;
      },
    }];
  }));
}
