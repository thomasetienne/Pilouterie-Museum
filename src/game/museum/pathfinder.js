// One sample per world unit, from the rideable surfaces of beach.glb.
// Heights in centimeters, ordered west to east, then north to south.
export const pedestalTopRadius = 0.9;
export const gridWidth = 306;
export const gridDepth = 251;
const minX = -115;
const minZ = -115;
const blocked = -32768;
export const directions = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
  [-1, -1], [1, -1], [-1, 1], [1, 1],
];

export function cellAt(x, z) {
  const column = Math.round(x) - minX;
  const row = Math.round(z) - minZ;
  return column >= 0 && column < gridWidth && row >= 0 && row < gridDepth
    ? row * gridWidth + column : -1;
}

export function pointAt(cell, heights) {
  return [cell % gridWidth + minX, heights[cell] / 100, Math.floor(cell / gridWidth) + minZ];
}

// Les flancs du socle sont praticables. On contourne le plateau et l’œuvre.
export function markExhibits(heights, exhibits) {
  for (const { position: [x, y, z], size } of exhibits) {
    const radius = Math.max(pedestalTopRadius, size / 2) + 0.44;
    const reach = Math.ceil(radius);
    for (let dz = -reach; dz <= reach; dz++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const cell = cellAt(x + dx, z + dz);
        if (cell >= 0 && Math.hypot(dx, dz) <= radius && Math.abs(heights[cell] / 100 - y) < 2.4)
          heights[cell] = blocked;
      }
    }
  }
}

class Frontier {
  items = [];

  push(cell, cost) {
    const items = this.items;
    const entry = { cell, cost };
    let i = items.length;
    items.push(entry);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent].cost <= cost) break;
      items[i] = items[parent];
      i = parent;
    }
    items[i] = entry;
  }

  pop() {
    const items = this.items;
    const first = items[0];
    const end = items.pop();
    if (items.length === 0) return first;
    let i = 0;
    while (i * 2 + 1 < items.length) {
      let child = i * 2 + 1;
      if (child + 1 < items.length && items[child + 1].cost < items[child].cost) child++;
      if (end.cost <= items[child].cost) break;
      items[i] = items[child];
      i = child;
    }
    items[i] = end;
    return first;
  }
}

function rampCell(x, z) {
  return z === 3 && x >= -83 && x <= -66
    || x === -66 && z >= 4 && z <= 5
    || x === -65 && z >= 6 && z <= 7;
}

// A nearby cell across a fence is not an entrance to the exhibit.
function facesExhibit(x, z, dx, dz, obstacles) {
  const steps = Math.max(Math.abs(dx), Math.abs(dz));
  let lastX = x;
  let lastZ = z;
  for (let i = 1; i <= steps; i++) {
    const nextX = x + Math.round(dx * i / steps);
    const nextZ = z + Math.round(dz * i / steps);
    const edge = directions.findIndex(([u, v]) => u === nextX - lastX && v === nextZ - lastZ);
    if (obstacles[cellAt(lastX, lastZ)] & (1 << edge)) return false;
    lastX = nextX;
    lastZ = nextZ;
  }
  return true;
}

export function buildDirections(heights, targets, obstacles) {
  const next = new Int32Array(heights.length).fill(-1);
  const owner = new Int16Array(heights.length).fill(-1);
  const distances = new Float64Array(heights.length).fill(Infinity);
  const frontier = new Frontier();
  // Every accessible side of every eligible exhibit is a destination.
  for (const [index, [x, y, z]] of targets.entries()) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) > 3) continue;
        const cell = cellAt(x + dx, z + dz);
        if (cell < 0 || heights[cell] === blocked || Math.abs(heights[cell] / 100 - y) > 1.2
          || distances[cell] === 0 || !facesExhibit(x + dx, z + dz, -dx, -dz, obstacles)) continue;
        distances[cell] = 0;
        next[cell] = cell;
        owner[cell] = index;
        frontier.push(cell, 0);
      }
    }
  }

  while (frontier.items.length) {
    const { cell, cost } = frontier.pop();
    if (cost !== distances[cell]) continue;
    const x = cell % gridWidth + minX;
    const z = Math.floor(cell / gridWidth) + minZ;
    const y = heights[cell];
    for (const [index, [dx, dz]] of directions.entries()) {
      if (obstacles[cell] & (1 << index)) continue;
      const neighbor = cellAt(x + dx, z + dz);
      if (neighbor < 0 || heights[neighbor] === blocked) continue;
      const dy = Math.abs(y - heights[neighbor]);
      const diagonal = dx !== 0 && dz !== 0;
      const onRamp = rampCell(x, z) && rampCell(x + dx, z + dz);
      if (dy > (onRamp ? 160 : diagonal ? 102 : 72)) continue;
      if (diagonal) {
        const horizontal = cellAt(x + dx, z), vertical = cellAt(x, z + dz);
        const xEdge = dx < 0 ? 1 : 2, zEdge = dz < 0 ? 4 : 8;
        if ((obstacles[cell] & (xEdge | zEdge)) || (obstacles[horizontal] & zEdge)
          || (obstacles[vertical] & xEdge)) continue;
        const a = heights[horizontal];
        const b = heights[vertical];
        if (a === blocked || b === blocked) continue;
        if (!onRamp && (Math.abs(a - y) > 80 || Math.abs(b - y) > 80
          || Math.abs(a - heights[neighbor]) > 80 || Math.abs(b - heights[neighbor]) > 80)) continue;
      }
      const newCost = cost + Math.hypot(diagonal ? Math.SQRT2 : 1, dy / 100);
      if (newCost >= distances[neighbor]) continue;
      distances[neighbor] = newCost;
      next[neighbor] = cell;
      owner[neighbor] = owner[cell];
      frontier.push(neighbor, newCost);
    }
  }
  return { next, owner };
}

export function readGrid(binary) {
  const view = new DataView(binary);
  if (view.byteLength !== gridWidth * gridDepth * 2) throw new Error('Grille de navigation incomplète');
  const heights = new Int16Array(gridWidth * gridDepth);
  for (let i = 0; i < heights.length; i++) heights[i] = view.getInt16(i * 2, true);
  return heights;
}
