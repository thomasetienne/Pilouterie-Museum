import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { exhibits, route } from '../src/game/museum/route.js';
import { buildDirections, cellAt, directions, gridDepth, gridWidth, markExhibits, pointAt, readGrid } from '../src/game/museum/pathfinder.js';

import { buildCurve, clearSegment } from '../src/game/museum/route-curve.js';

function trace(start, next) {
  const cells = [start];
  while (next[cells.at(-1)] !== cells.at(-1)) {
    const step = next[cells.at(-1)];
    assert.ok(step >= 0 && cells.length < next.length);
    cells.push(step);
  }
  return cells;
}

test('la voie la plus courte contourne le mur et respecte ses angles', () => {
  const grid = new Int16Array(gridWidth * gridDepth).fill(-32768);
  for (let x = 0; x <= 14; x++) {
    for (let z = 0; z <= 8; z++) {
      if (x !== 5 || z === 8) grid[cellAt(x, z)] = 0;
    }
  }
  const obstacles = new Uint8Array(grid.length);
  const { next } = buildDirections(grid, [[13, 0, 3]], obstacles);
  const cells = trace(cellAt(2, 3), next);
  const coords = cells.map(cell => pointAt(cell, grid));
  assert.ok(cells.includes(cellAt(5, 8)));
  let length = 0;
  for (let i = 1; i < coords.length; i++) {
    const [x, , z] = coords[i - 1];
    const [xx, , zz] = coords[i];
    assert.equal(grid[cellAt(xx, z)], 0);
    assert.equal(grid[cellAt(x, zz)], 0);
    length += Math.hypot(xx - x, zz - z);
  }
  // Mandatory passage (4,8) -> (5,8) -> (6,8); enumerate all legal end cells.
  const octile = (dx, dz) => Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  const endings = coordsForGoal(13, 3).filter(([x, z]) => grid[cellAt(x, z)] === 0);
  const best = octile(2, 5) + 2 + Math.min(...endings.map(([x, z]) => octile(x - 6, 8 - z)));
  assert.ok(Math.abs(length - best) < 1e-8);
  grid[cellAt(5, 8)] = -32768;
  assert.equal(buildDirections(grid, [[13, 0, 3]], obstacles).next[cellAt(2, 3)], -1);
});

test('une clôture fine coupe la liaison entre deux cases de même hauteur', () => {
  const grid = new Int16Array(gridWidth * gridDepth).fill(-32768);
  const obstacles = new Uint8Array(grid.length);
  for (let x = 0; x <= 10; x++) grid[cellAt(x, 0)] = 0;
  const start = cellAt(0, 0);
  const goals = [[10, 0, 0]];
  assert.ok(buildDirections(grid, goals, obstacles).next[start] >= 0);
  const east = directions.findIndex(([dx, dz]) => dx === 1 && dz === 0);
  const west = directions.findIndex(([dx, dz]) => dx === -1 && dz === 0);
  obstacles[cellAt(4, 0)] = 1 << east;
  obstacles[cellAt(5, 0)] = 1 << west;
  assert.equal(buildDirections(grid, goals, obstacles).next[start], -1);
});

function coordsForGoal(x, z) {
  const points = [];
  for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++)
    if (Math.hypot(dx, dz) <= 3) points.push([x + dx, z + dz]);
  return points;
}

test('les 51 socles sont joignables depuis le départ et les objets de la même année se partagent la carte', () => {
  const data = readFileSync(new URL('../assets/models/museum/beach-navigation.bin', import.meta.url));
  const grid = readGrid(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  const obstacles = readFileSync(new URL('../assets/models/museum/beach-obstacles.bin', import.meta.url));
  assert.equal(obstacles.length, grid.length);
  assert.ok(obstacles.some(Boolean));
  markExhibits(grid, Object.values(exhibits));
  const [sx, , sz] = route[0];
  const spawn = cellAt(sx, sz);
  assert.equal(Object.keys(exhibits).length, 51);
  for (const [id, { position: [x, y, z] }] of Object.entries(exhibits)) {
    const { next } = buildDirections(grid, [[x, y, z]], obstacles);
    assert.ok(next[spawn] >= 0, id);
    const path = trace(spawn, next);
    assert.ok(path.length < 1024, id);
    const [gx, gy, gz] = pointAt(path.at(-1), grid);
    assert.ok(Math.hypot(gx - x, gz - z) <= 3 && Math.abs(gy - y) <= 1.2, id);
    assert.equal(next[cellAt(x, z)], -1, id);
  }
  const field = buildDirections(grid, [exhibits.kindle.position, exhibits['iphone-2007'].position], obstacles);
  assert.equal(field.owner[cellAt(42, 10)], 0);
  assert.equal(field.owner[cellAt(137, -7)], 1);
});

test('le ruban arrondit les virages et reste sur le terrain accessible', () => {
  const heights = new Int16Array(gridWidth * gridDepth).fill(-32768);
  const obstacles = new Uint8Array(heights.length);
  for (let x = 0; x <= 30; x++) for (let z = 0; z <= 22; z++) heights[cellAt(x, z)] = 0;
  // Un mur fin traverserait le raccourci direct, même si toutes les cases sont de plain-pied.
  for (let z = 0; z < 14; z++) {
    for (const [i, [dx, dz]] of directions.entries()) {
      if (dx === 1 && z + dz < 14) {
        obstacles[cellAt(12, z)] |= 1 << i;
        if (z + dz >= 0) obstacles[cellAt(13, z + dz)] |= 1 << directions.findIndex(([u, v]) => u === -dx && v === -dz);
      }
    }
  }
  const start = [2, 0, 3];
  const { next } = buildDirections(heights, [[26, 0, 4]], obstacles);
  const curve = buildCurve(start, next, heights, obstacles);
  assert.deepEqual(curve[0], start);
  assert.deepEqual(curve.at(-1), pointAt(trace(cellAt(2, 3), next).at(-1), heights));
  assert.equal(clearSegment(start, curve.at(-1), heights, obstacles), false);
  assert.ok(curve.some(([x, , z]) => !Number.isInteger(x) && !Number.isInteger(z)));
  for (let i = 1; i < curve.length; i++) assert.ok(clearSegment(curve[i - 1], curve[i], heights, obstacles), JSON.stringify(curve.slice(i - 1, i + 1)));
  heights[cellAt(10, 18)] = 400;
  assert.equal(clearSegment([9, 0, 18], [11, 0, 18], heights, obstacles), false);
});

test('chaque fiche du carnet correspond à un socle et à une illustration locale', () => {
  const { models } = JSON.parse(readFileSync(new URL('../assets/models/museum/manifest.json', import.meta.url)));
  assert.deepEqual(models.map(entry => entry.id).sort(), Object.keys(exhibits).sort());
  const future = models.filter(entry => entry.fiction);
  assert.deepEqual(future.map(entry => entry.reference_year), Array.from({ length: 21 }, (_, index) => 2026 + index));
  assert.equal(new Set(future.map(entry => entry.source_model)).size, future.length);
  for (const { id, path } of models) {
    const thumbnail = readFileSync(new URL(`../assets/ui/museum/collection/${id}.png`, import.meta.url));
    assert.equal(thumbnail.toString('ascii', 1, 4), 'PNG', id);
    assert.ok(thumbnail.readUInt32BE(16) > 0 && thumbnail.readUInt32BE(20) > 0, id);
    assert.equal(readFileSync(new URL('../' + path, import.meta.url)).toString('ascii', 0, 4), 'glTF', id);
  }
});

test('les socles gardent leur dégagement et plusieurs œuvres sont à l’écart du parcours central', () => {
  const horizontal = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const placements = Object.entries(exhibits);
  for (const [index, [id, exhibit]] of placements.entries()) {
    for (const [otherId, other] of placements.slice(index + 1)) {
      assert.ok(horizontal(exhibit.position, other.position) >= 12, id + ' / ' + otherId);
    }
  }
  const awayFromRoute = placements.filter(([, exhibit]) =>
    route.every(point => horizontal(exhibit.position, point) > 18));
  assert.ok(awayFromRoute.length >= 10);
});
