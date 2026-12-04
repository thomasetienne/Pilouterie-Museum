// Géométrie du guidage. La grille de déplacement et les arêtes bloquées
// restent la référence pour chaque raccourci et chaque portion de courbe.
import { cellAt, directions, pointAt } from './pathfinder.js';

const blocked = -32768;
const halfWidth = 0.44;
const stepIndex = new Map(directions.map(([x, z], i) => [3 * z + x, i]));
const lengthXZ = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function clearEdge(x, z, dx, dz, heights, obstacles) {
  const a = cellAt(x, z), b = cellAt(x + dx, z + dz);
  return a >= 0 && b >= 0 && heights[a] !== blocked && heights[b] !== blocked
    && !(obstacles[a] & (1 << stepIndex.get(3 * dz + dx)));
}

// Traverse précisément les frontières des cases, même pour une diagonale
// qui ne fait qu'effleurer le coin d'une clôture.
export function clearSegment(a, b, heights, obstacles, offset = 0) {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  const length = Math.hypot(dx, dz) || 1;
  const x = a[0] - offset * dz / length, z = a[2] + offset * dx / length;
  let col = Math.round(x), row = Math.round(z);
  const sx = Math.sign(dx), sz = Math.sign(dz);
  const stepX = dx ? 1 / Math.abs(dx) : Infinity;
  const stepZ = dz ? 1 / Math.abs(dz) : Infinity;
  let tx = dx ? (col + sx * 0.5 - x) / dx : Infinity;
  let tz = dz ? (row + sz * 0.5 - z) / dz : Infinity;
  let t = 0;
  while (true) {
    const end = Math.min(1, tx, tz);
    const cell = cellAt(col, row);
    const y = a[1] + (b[1] - a[1]) * (t + end) / 2;
    if (cell < 0 || heights[cell] === blocked || Math.abs(heights[cell] / 100 - y) > 0.55) return false;
    if (end >= 1) return true;
    const moveX = tx <= end + 1e-9 ? sx : 0;
    const moveZ = tz <= end + 1e-9 ? sz : 0;
    if (!clearEdge(col, row, moveX, moveZ, heights, obstacles)) return false;
    if (moveX && moveZ && (
      !clearEdge(col, row, moveX, 0, heights, obstacles)
      || !clearEdge(col, row, 0, moveZ, heights, obstacles)
      || !clearEdge(col + moveX, row, 0, moveZ, heights, obstacles)
      || !clearEdge(col, row + moveZ, moveX, 0, heights, obstacles))) return false;
    col += moveX;
    row += moveZ;
    if (moveX) tx += stepX;
    if (moveZ) tz += stepZ;
    t = end;
  }
}

function clearRibbon(a, b, heights, obstacles) {
  return clearSegment(a, b, heights, obstacles)
    && clearSegment(a, b, heights, obstacles, halfWidth)
    && clearSegment(a, b, heights, obstacles, -halfWidth);
}

export function buildCurve(start, field, heights, obstacles) {
  let cell = cellAt(start[0], start[2]);
  if (cell < 0 || field[cell] < 0) return [];
  const raw = [start];
  while (true) {
    const p = pointAt(cell, heights);
    if (lengthXZ(raw.at(-1), p) > 0.01) raw.push(p);
    if (field[cell] === cell) break;
    cell = field[cell];
  }
  if (raw.length < 3) return raw;

  // Préserver le terrain et la largeur du ruban en supprimant l'escalier de la grille.
  const knots = [raw[0]];
  for (let i = 0; i < raw.length - 1;) {
    let end = Math.min(i + 12, raw.length - 1);
    while (end > i + 1 && !clearRibbon(raw[i], raw[end], heights, obstacles)) end--;
    knots.push(raw[end]);
    i = end;
  }

  const curve = [knots[0]];
  for (let i = 1; i < knots.length - 1; i++) {
    const [a, corner, b] = [knots[i - 1], knots[i], knots[i + 1]];
    const before = lengthXZ(a, corner), after = lengthXZ(corner, b);
    let rounded = false;
    for (let trim = Math.min(3, before * 0.45, after * 0.45); trim >= 0.16; trim *= 0.5) {
      const enter = lerp(corner, a, trim / before), leave = lerp(corner, b, trim / after);
      const samples = [enter];
      const steps = Math.max(3, Math.ceil(trim * 4));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        samples.push(lerp(lerp(enter, corner, t), lerp(corner, leave, t), t));
      }
      if (!samples.every((p, k) => !k || clearRibbon(samples[k - 1], p, heights, obstacles))) continue;
      curve.push(...samples);
      rounded = true;
      break;
    }
    if (!rounded) curve.push(corner);
  }
  curve.push(knots.at(-1));
  return curve;
}
