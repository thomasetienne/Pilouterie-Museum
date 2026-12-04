// Run with the beach scene loaded. The game physics uses the opposite Z axis.
import { riderState } from '../rider-state.js';
import { cellAt, directions, gridDepth, gridWidth, pointAt, readGrid } from './pathfinder.js';

export async function bakeMuseumObstacles() {
  const { world, ctrl } = riderState.sim;
  const vec = ctrl.body.position.constructor;
  const response = await fetch('/assets/models/museum/beach-navigation.bin');
  if (!response.ok) throw new Error('Grille de navigation indisponible');
  const heights = readGrid(await response.arrayBuffer());
  const mask = new Uint8Array(gridWidth * gridDepth);
  const reverse = directions.map(([x, z]) => directions.findIndex(([u, v]) => x === -u && z === -v));
  for (let cell = 0; cell < mask.length; cell++) {
    if (heights[cell] === -32768) continue;
    const [x, y, z] = pointAt(cell, heights);
    for (const [index, [dx, dz]] of directions.entries()) {
      const other = cellAt(x + dx, z + dz);
      if (other <= cell || heights[other] === -32768) continue;
      const dy = (heights[other] - heights[cell]) / 100;
      if (Math.abs(dy) > 1.6) continue;
      const span = Math.hypot(dx, dz);
      const delta = new vec(dx, dy, -dz);
      const length = Math.hypot(span, dy);
      const hit = [-0.38, 0, 0.38].some(side => [0.35, 1.1].some(lift => {
        const start = new vec(x - dz / span * side, y + lift, -z - dx / span * side);
        return world.raycast(start, delta, length) !== null;
      }));
      if (hit) {
        mask[cell] |= 1 << index;
        mask[other] |= 1 << reverse[index];
      }
    }
  }
  return mask;
}
