import {
  O as BoxGeometry, jr as PlaneGeometry,
  L as CanvasTexture, Qi as SRGBColorSpace,
} from "../../vendor/three/core.js";
import { etiquetteSecteur, ROUE_TEINTES } from "./roulette-style.js";

export const FACADE = { x: 91.335, y: 11, z: -60.51, width: 27.75, depth: 8.68, height: 6.34 };
export const ROOM = { x: 92.535, y: 11, z: -64.85, width: 10.8, depth: 8.4, height: 4.35 };
export const DOOR = { x: 1.2, width: 3.6, height: 3.7 };
export const COLORS = {
  ceiling: "#233b37", wall: "#27423c", panel: "#30574c", dark: "#102823",
  brass: "#bf9051", gold: "#f6c56a", aqua: "#75efd2", ivory: "#fff2ce",
  coral: "#e86650", timber: "#715042",
};

const w = ROOM.width / 2, d = ROOM.depth / 2, h = ROOM.height;
const wallWidth = 0.22, entrance = DOOR.width + 0.2;
export const ROOM_WALLS = [
  { at: [0, -0.07, 0], size: [ROOM.width, 0.14, ROOM.depth], color: COLORS.timber },
  { at: [0, h + 0.07, 0], size: [ROOM.width, 0.14, ROOM.depth], color: COLORS.ceiling },
  { at: [0, h / 2, -d + wallWidth / 2], size: [ROOM.width, h, wallWidth], color: COLORS.wall },
  ...[-1, 1].flatMap(side => [
    { at: [side * (w - wallWidth / 2), h / 2, 0], size: [wallWidth, h, ROOM.depth], color: COLORS.wall },
    {
      at: [side * (w + entrance / 2) / 2, h / 2, d - wallWidth / 2],
      size: [w - entrance / 2, h, wallWidth], color: COLORS.wall,
    },
  ]),
  { at: [0, (h + DOOR.height) / 2, d - wallWidth / 2], size: [entrance, h - DOOR.height, wallWidth], color: COLORS.dark },
];

function painting(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d"));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function cadranRoulette() {
  return painting(512, 512, ctx => {
    const radius = 256;
    const step = Math.PI / 6;
    ctx.translate(radius, radius);
    ROUE_TEINTES.forEach((color, i) => {
      const start = i * step - Math.PI / 2;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, start, start + step + 0.002);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.rotate((i + 0.5) * step);
      ctx.fillStyle = "#fff2ce";
      ctx.font = "700 24px monospace";
      ctx.textAlign = "center";
      ctx.fillText(etiquetteSecteur(i), 0, -184, 116);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.dark;
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.font = "700 38px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.gold;
    ctx.fillText("2046", 0, 13);
  });
}

function carpet() {
  return painting(512, 512, ctx => {
    ctx.fillStyle = "#183d34";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#286253";
    ctx.lineWidth = 1.3;
    for (let x = 16; x < 512; x += 32) {
      for (let y = 16; y < 512; y += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y - 10);
        ctx.lineTo(x + 10, y);
        ctx.lineTo(x, y + 10);
        ctx.lineTo(x - 10, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = "#98734b";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    for (const [gap, color, line] of [[8, "#132f29", 8], [14, "#d2a35d", 3], [21, "#b4864a", 1]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.strokeRect(gap, gap, 512 - gap * 2, 512 - gap * 2);
    }
  });
}

function signTexture(title, subtitle, accent) {
  return painting(768, 192, ctx => {
    ctx.fillStyle = "#102823";
    ctx.fillRect(0, 0, 768, 192);
    ctx.strokeStyle = "#b99055";
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 748, 172);
    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    ctx.font = "700 64px Georgia, serif";
    ctx.fillText(title, 384, subtitle ? 104 : 118, 670);
    if (subtitle) {
      ctx.fillStyle = "#fff2ce";
      ctx.font = "600 21px monospace";
      ctx.fillText(subtitle, 384, 145, 630);
    }
  });
}

export function amenagerSalle(parent, { piece, geo, mat }) {
  const ressources = [];
  const box = (size, at, color) => piece(geo(new BoxGeometry(...size)), mat(color), at, parent);
  const surface = (texture, size, at, flat = false) => {
    ressources.push(texture);
    const mesh = piece(geo(new PlaneGeometry(...size)), mat("#fff", { map: texture }), at, parent);
    if (flat) mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };
  const sign = (title, subtitle, at, size, color = COLORS.gold) => surface(signTexture(title, subtitle, color), size, at);
  for (const { size, at, color } of ROOM_WALLS) box(size, at, color);
  surface(carpet(), [ROOM.width - 0.7, ROOM.depth - 0.65], [0, 0.015, 0], true);

  for (const side of [-1, 1]) {
    const x = side * (w - wallWidth - 0.04);
    box([0.06, 0.15, ROOM.depth - 0.42], [x, 0.14, 0], COLORS.dark);
    box([0.065, 0.045, ROOM.depth - 0.42], [x, 1.04, 0], COLORS.brass);
    box([0.065, 0.05, ROOM.depth - 0.42], [x, h - 0.50, 0], COLORS.aqua);
    for (let slot = -3; slot <= 3; slot++) {
      box([0.05, 2.45, 0.84], [x, 2.4, slot * 1.06], COLORS.panel);
      box([0.062, 2.45, 0.022], [x - side * 0.035, 2.4, slot * 1.06 - 0.42], COLORS.brass);
    }
  }

  for (const x of [-3.6, 0, 3.6]) {
    box([0.13, 0.13, ROOM.depth - 0.5], [x, h - 0.06, 0], COLORS.brass);
    for (const z of [-2.7, 0, 2.7]) {
      box([0.75, 0.048, 0.24], [x, h - 0.15, z], COLORS.ivory);
    }
  }
  for (const x of [-4.7, 4.7]) {
    box([0.09, 3.3, 0.09], [x, 1.68, -d + 0.25], COLORS.brass);
    box([0.29, 1.03, 0.16], [x, 2.42, -d + 0.30], COLORS.aqua);
  }
  sign("CASINO DU TEMPS", "PILOUTERIE  /  2046", [0, 3.62, -d + 0.235], [4.6, 1.03]);
  sign("ROULETTE", "", [-3.0, 4.02, -d + 0.235], [2.20, 0.40], COLORS.aqua);
  sign("BOOSTERS", "", [3.05, 2.85, -d + 0.235], [2.28, 0.54], COLORS.coral);
  sign("QUIZ", "", [3.84, 2.03, 1.4], [1.32, 0.33], COLORS.ivory);
  sign("VRAI OU FUTUR", "", [0, 1.12, 0.68], [1.36, 0.34], COLORS.gold);
  return ressources;
}
